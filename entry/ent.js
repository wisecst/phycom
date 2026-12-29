/* Browser-local Entry archive loading. No upload or telemetry. */
(function(root){
'use strict';
const MAX_BYTES=128*1024*1024, MAX_ENTRIES=10000;
const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true});
const fileTypes={png:"image/png",svg:"image/svg+xml",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",m4a:"audio/mp4",bmp:"image/bmp",webm:"video/webm",mp4:"video/mp4"};
const ext=p=>String(p||'').split('.').pop().toLowerCase();
function safe(p){
  p=String(p).replace(/^\.\//,'').replace(/\/$/,'');
  if(!p||p.startsWith('/')||p.includes(String.fromCharCode(92))||p.split('/').some(t=>!t||t==='.'||t==='..'))throw Error('안전하지 않은 압축 파일 경로입니다.');
  return p;
}
async function limited(stream){
  const reader=stream.getReader();const chunks=[];let total=0;
  try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>MAX_BYTES){await reader.cancel();throw Error('작품 압축 해제 용량이 128MB를 넘습니다.');}chunks.push(value);}}
  finally{reader.releaseLock();}
  const out=new Uint8Array(total);let i=0;
  for(const chunk of chunks){out.set(chunk,i);i+=chunk.length;}
  return out;
}
function bytesString(a){try{return dec.decode(a.subarray(0,a.indexOf(0)<0?a.length:a.indexOf(0)));}catch{throw Error('압축 파일의 경로 인코딩을 읽을 수 없습니다.');}}
function num(a){if(a[0]&128)throw Error('지원하지 않는 TAR 크기 표기입니다.');const t=bytesString(a).trim();if(t&&!/^[0-7]+$/.test(t))throw Error('손상된 TAR 크기 값입니다.');return t?parseInt(t,8):0;}
function unpack(data){
 const entries=new Map();let at=0, nextName=null, count=0;
 while(at+512<=data.length){
  const h=data.subarray(at,at+512);if(h.every(x=>!x))break;
  if(++count>MAX_ENTRIES)throw Error('작품 파일에 항목이 너무 많습니다.');
  const check=h.reduce((sum,b,i)=>sum+(i>=148&&i<156?32:b),0);
  if(check!==num(h.subarray(148,156)))throw Error('작품 압축 헤더가 손상됐습니다.');
  const prefix=bytesString(h.subarray(345,500));
  const name=(prefix?prefix+'/':'')+bytesString(h.subarray(0,100));
  const size=num(h.subarray(124,136)), body=data.subarray(at+512,at+512+size);
  if(body.length!==size)throw Error('작품 압축 파일이 중간에서 끊겼습니다.');
  at+=512+Math.ceil(size/512)*512;
  if(h[156]===76){nextName=bytesString(body);continue;}
  if(h[156]===120){for(const line of bytesString(body).split('\n')){const hit=line.match(/^\d+ path=(.+)$/);if(hit)nextName=hit[1];}continue;}
  if(h[156]===103)continue;
  const path=nextName||name;nextName=null;
  if(h[156]===53)continue;
  if(h[156]!==0&&h[156]!==48)throw Error('지원하지 않는 TAR 링크 또는 특수 파일입니다.');
  const key=safe(path);if(entries.has(key))throw Error('중복 파일 경로가 있어 열 수 없습니다.');
  entries.set(key,body);
 }
 return entries;
}
function parseJson(bytes){try{return JSON.parse(dec.decode(bytes));}catch{throw Error('작품의 JSON 구조를 읽을 수 없습니다.');}}
function plausible(doc){return doc&&Array.isArray(doc.objects)&&Array.isArray(doc.scenes)&&doc.scenes.length>0;}
function projectOf(doc){
 if(plausible(doc))return doc;
 for(const k of ['project','projectData','data','content'])if(plausible(doc?.[k]))return doc[k];
 throw Error('엔트리 작품에 필요한 장면·오브젝트 정보가 없습니다.');
}
async function open(file){
 if(file.size>MAX_BYTES)throw Error('128MB보다 큰 작품은 열 수 없습니다.');
 if(/\.json$/i.test(file.name||''))return {project:projectOf(parseJson(new Uint8Array(await file.arrayBuffer()))),entries:new Map()};
 const stream=file.stream().pipeThrough(new DecompressionStream('gzip'));
 const entries=unpack(await limited(stream));const candidates=[...entries.keys()].filter(x=>/(^|\/)project\.json$/i.test(x)).sort((a,b)=>a.split('/').length-b.split('/').length);
 if(candidates.length!==1)throw Error('압축 안에서 작품 프로젝트 파일 하나를 찾지 못했습니다.');
 return {project:projectOf(parseJson(entries.get(candidates[0]))),entries,projectPath:candidates[0]};
}
function walkMedia(project,visit){
 const list=[...(project.objects||[])];
 for(const o of list)for(const item of [...(o.sprite?.pictures||[]),...(o.sprite?.sounds||[])])visit(item);
}
function materialize(record){
 const project=structuredClone(record.project), assets=new Map(), reverse=new Map(), missing=new Set();
 const knownOrigin='https://playentry.org';
 const entries=record.entries||new Map();
 for(const [path,bytes] of entries){
  const name=path.split('/').pop();if(!fileTypes[ext(name)])continue;
  for(const key of [name,name.slice(0,name.lastIndexOf('.'))]){
    if(assets.has(key)){const old=assets.get(key);if(old?.path!==path)assets.set(key,null);}
    else assets.set(key,{path,bytes});
  }
 }
 function blobAsset(rec){for(const [url,p] of reverse)if(rec.path===p)return url;const url=URL.createObjectURL(new Blob([rec.bytes],{type:fileTypes[ext(rec.path)]}));reverse.set(url,rec.path);return url;}
 function ref(asset,k){
  const raw=asset[k];
  const clean=String(raw||'').replace(/[?#].*$/,'').split('/').pop();
  const mediaExt=String(asset.ext||asset.imageType||'').replace(/^\./,'');
  const filename=String(asset.filename||'').split('/').pop();
  const requested=(clean||filename);
  if(!requested)return;
  const normalized=String(raw||'').replace(/^\.\//,'').replace(/[?#].*$/,'');
  const bucket=k==='thumbUrl'?'thumb':fileTypes[mediaExt]==='audio/mpeg'||String(fileTypes[mediaExt]||'').startsWith('audio/')?'sound':'image';
  const extFromPath=mediaExt||ext(clean);
  const directPaths=[normalized];
  if(normalized.startsWith('/'))directPaths.push(normalized.replace(/^\/(?:uploads\/)?/,'temp/'));
  if(filename&&filename.length>=4)directPaths.push('temp/'+filename.slice(0,2)+'/'+filename.slice(2,4)+'/'+bucket+'/'+filename+'.'+(bucket==='thumb'?'png':extFromPath));
  const direct=directPaths.find(path=>entries.has(path)&&fileTypes[ext(path)]);
  const match=direct?{path:direct,bytes:entries.get(direct)}:(clean&&assets.get(clean))||(filename&&mediaExt&&assets.get(filename+'.'+mediaExt))||(filename&&assets.get(filename));
  if(match){asset[k]=blobAsset(match);return;}
  if(typeof raw==='string'&&/^(?:\.{0,2}\/)?(?:bower_components\/|lib\/)?entry-js\/images\/media\//.test(raw)){asset[k]=knownOrigin+'/lib/entry-js/images/media/'+clean;return;}
  if(raw){try{const u=new URL(raw,knownOrigin);if((u.origin===knownOrigin||u.origin==='https://cdn.playentry.org')&&/^\/(?:lib\/entry-js\/images\/media\/|uploads\/)/.test(u.pathname)){asset[k]=u.href;return;}}catch{}}
  if(!raw&&filename){return;} // EntryJS derives official /uploads/... paths from stock filenames.
  if(raw){delete asset[k];missing.add(requested);}
 }
 walkMedia(project,a=>{ref(a,'fileurl');if(a.thumbUrl)ref(a,'thumbUrl');else if(a.fileurl?.startsWith('blob:'))a.thumbUrl=a.fileurl;});
 return {project,reverse,missing,revoke(){for(const u of reverse.keys())URL.revokeObjectURL(u);}};
}
function header(name,size){
 const h=new Uint8Array(512),oct=(n,k)=>n.toString(8).padStart(k-1,'0')+'\0';
 const write=(off,s,max)=>{const b=enc.encode(s);if(b.length>max)throw Error('저장할 파일 경로가 너무 깁니다.');h.set(b,off);};
 if(enc.encode(name).length>100){const pieces=name.split('/');let a=pieces.shift(),b=pieces.join('/');while(enc.encode(b).length>100&&pieces.length>1){a+='/'+pieces.shift();b=pieces.join('/');}write(345,a,155);write(0,b,100);}else write(0,name,100);
 write(100,oct(420,8),8);write(108,oct(0,8),8);write(116,oct(0,8),8);write(124,oct(size,12),12);write(136,oct(Math.floor(Date.now()/1000),12),12);h.fill(32,148,156);write(156,'0',1);write(257,'ustar\0',6);write(263,'00',2);write(148,h.reduce((s,x)=>s+x,0).toString(8).padStart(6,'0')+'\0 ',8);return h;
}
async function close(project,record,material){
 const out=structuredClone(project);
 walkMedia(out,item=>{for(const k of ['fileurl','thumbUrl']){
   const u=item[k];const path=material?.reverse.get(u);
   if(path){item[k]=path;continue;}
   if(u?.startsWith('blob:'))throw Error('새로 추가한 미디어를 파일로 변환하지 못했습니다.');
 }});
 const parts=[];
 function insert(name,arr){parts.push(header(safe(name),arr.length),arr,new Uint8Array((512-arr.length%512)%512));}
 const entries=record?.entries||new Map(), path=record?.projectPath||'temp/project.json';
 for(const [p,a] of entries)if(p!==path)insert(p,a);
 insert(path,enc.encode(JSON.stringify(out)));parts.push(new Uint8Array(1024));
 return new Response(new Blob(parts).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
function walkForTransfer(project,material){
 walkMedia(project,item=>{for(const k of ['fileurl','thumbUrl']){const path=material?.reverse.get(item[k]);if(path)item[k]=path;}});
 return project;
}
root.LabEnt={open,close,materialize,unpack,walkForTransfer};
})(globalThis);