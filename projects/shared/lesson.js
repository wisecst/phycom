/* Data-configured project lesson adapter. Common engines own routing, setup, blocks, reuse, execution and saving. */
(()=>{'use strict';const E=EntryEngine,D=projectLessonData,A='../../assets/images/',q=s=>document.querySelector(s),pages=[...document.querySelectorAll('main.wrap>.slide')],names=D.pageNames||['프로젝트 안내','회로 연결','연결 확인','코드 작성 안내','과제 해결'],controllers=new Map(),model={threshold:D.kind==='alarm'?20:null,plan:'',discovery:false};const simpleIntro=Array.isArray(D.guideSteps),solveIndex=pages.findIndex(p=>p.id==='solve'),codeGuideIndex=pages.findIndex(p=>p.id==='codeGuide');
let page=0,introScope=null,introDemo=null,introStep=0,servoTemplate=null,arrowImage=null,codeComparison;
const image=name=>A+name;
const pins={D7:[.65335,.0655],D6:[.68868,.0655],A0:[.71532,.915],D3:[.79468,.0655],D2:[.830,.0655],D11:[709/1454,72/1082],'5V':[.55263,.915],GND:[.62169,.915],GND2:[.586,.915]};
const config=window.lessonCircuitConfig={layout:{mode:'separated',labelPlacement:'on-wire',labelDirection:'auto',labelGap:6},board:{rotation:0,heightRatio:.46,pins:Object.entries(pins).map(([name,[x,y]])=>({name,x,y}))},module:{widthRatio:.36,maxWidth:510,pins:[]},connections:[]};
if(D.breadboard){const common=MultiModuleCircuit;if(D.breadboard.moduleLabelInsets)config.module.labelInsets=D.breadboard.moduleLabelInsets;config.breadboard={...D.breadboard,pins:D.breadboard.pins??common.rails};if(D.breadboard.parts?.board?.rotation!==0)config.board.pins=common.rotatePins(config.board.pins);const el=document.createElement('div');el.id='breadboard';el.className='circuit-component project-breadboard';el.innerHTML='<div class="pin-layer"></div>';el.prepend(common.localImage('breadboard',D.breadboard.parts));const board=q('#board');board.classList.remove('board-component');board.querySelector('.component-image').replaceWith(common.localImage('board',D.breadboard.parts));board.before(el);}
function visibleDeviceBounds(canvas,x,y,w,h){
 const left=Math.floor(x),top=Math.floor(y),width=Math.ceil(x+w)-left,height=Math.ceil(y+h)-top;
 const {data}=canvas.getContext('2d').getImageData(left,top,width,height);
 let minX=width,minY=height,maxX=0,maxY=0;
 for(let row=0;row<height;row++)for(let col=0;col<width;col++){
  if(!data[(row*width+col)*4+3])continue;
  minX=Math.min(minX,col);minY=Math.min(minY,row);
  maxX=Math.max(maxX,col+1);maxY=Math.max(maxY,row+1);
 }
 return{x:(left+minX)/canvas.width,y:(top+minY)/canvas.height,w:(maxX-minX)/canvas.width,h:(maxY-minY)/canvas.height};
}
// Combine the original module images without repainting them; pin coordinates follow the same image transforms.
async function circuitImage(devices=D.devices){config.module.pins.splice(0);config.connections.splice(0);const canvas=document.createElement('canvas');const fixed=D.breadboard&&devices.some(device=>device.circuitScale);canvas.width=fixed?640:600;canvas.height=700;if(fixed)config.module.frame={x:0,y:20,width:canvas.width,height:canvas.height};const ctx=canvas.getContext('2d');const images=await Promise.all(devices.map(async device=>{const img=new Image();img.src=image(device.image);await img.decode();const scale=Math.min(540/img.naturalWidth,320/img.naturalHeight)*(fixed?740*.56/700*(device.circuitScale??1):1);return{img,w:img.naturalWidth*scale,h:img.naturalHeight*scale};}));const gap=fixed?(canvas.height-images.reduce((sum,p)=>sum+p.h,0))/(images.length+1):0;if(D.breadboard?.connections.some(wire=>wire.label?.placement==='beside-horizontal'))config.module.deviceBounds=[];let cursor=gap;for(const [i,device]of devices.entries()){const {img,w,h}=images[i],x=0,y=fixed?cursor:i*350+(350-h)/2;cursor+=h+gap;ctx.drawImage(img,x,y,w,h);config.module.deviceBounds?.push(visibleDeviceBounds(canvas,x,y,w,h));for(const [name,px,py,to]of device.pins){const from=['① ','② ','③ ','④ '][i]+name;config.module.pins.push({name:from,x:(x+px*w)/canvas.width,y:(y+py*h)/canvas.height});if(D.breadboard)continue;let via;
 if(to==='5V')via=i===0?[{x:.26,y:'start'},{x:.26,y:.80},{x:'end',y:.80}]:[{x:.35,y:'start'},{x:.35,y:'end'}];
 else if(/^GND/.test(to))via=[{x:.29+i*.04,y:'start'},{x:.29+i*.04,y:.88+i*.08},{x:'end',y:.88+i*.08}];
 else if(to==='A0')via=[{x:.39,y:'start'},{x:.39,y:.05},{x:.98,y:.05},{x:.98,y:'end'}];
 else{const lane=['D3','D7'].includes(to)?.14:['D2','D6'].includes(to)?.05:.23;via=[{x:.37+(['D2','D6'].includes(to)?.035:to==='D11'?.08:0),y:'start'},{x:.37+(['D2','D6'].includes(to)?.035:to==='D11'?.08:0),y:lane},{x:'end',y:lane}];}
 if(devices[0].image==='HC-SR04.png'&&i===0){const exitY=.49-device.pins.findIndex(pin=>pin[0]===name)*.02;via=[{x:'start',y:exitY},...via.map(point=>({...point,y:point.y==='start'?exitY:point.y}))];}
 config.connections.push({from,to,color:to==='5V'?'#e53935':/^GND/.test(to)?'#222222':['D3','D7'].includes(to)?'#43a047':'#1976d2',route:{via},label:{position:to==='A0'?.3:.6}});}}
 if(D.breadboard)config.connections.push(...(D.breadboard.powerConnections??MultiModuleCircuit.powerConnections),...D.breadboard.connections);
 const target=q('#module .component-image');target.src=canvas.toDataURL('image/png');await target.decode();window.lessonCircuit?.refresh();}
let svgId=0;
async function loadServo(){if(D.kind!=='angle'&&!D.needsServo)return;const original=new Image();original.src=image('setup-roulette-reference.png');await original.decode();const crop=document.createElement('canvas');crop.width=119;crop.height=108;const ctx=crop.getContext('2d');ctx.drawImage(original,145,174,119,108,0,0,119,108);const pixels=ctx.getImageData(0,0,119,108),data=pixels.data,bg=[data[0],data[1],data[2]];const seen=new Uint8Array(119*108),queue=[];const visit=(x,y)=>{if(x<0||x>=119||y<0||y>=108)return;const i=y*119+x;if(seen[i])return;seen[i]=1;const p=i*4;if(Math.max(...bg.map((v,k)=>Math.abs(v-data[p+k])))>32)return;data[p+3]=0;queue.push(i);};for(let x=0;x<119;x++){visit(x,0);visit(x,107)}for(let y=0;y<108;y++){visit(0,y);visit(118,y)}for(let n=0;n<queue.length;n++){const i=queue[n],x=i%119,y=Math.floor(i/119);visit(x-1,y);visit(x+1,y);visit(x,y-1);visit(x,y+1)}ctx.putImageData(pixels,0,0);arrowImage=crop.toDataURL('image/png');const response=await fetch('../../servo-motor/index.html');if(!response.ok)throw Error('서보모터 원본 화면을 불러올 수 없습니다.');const doc=new DOMParser().parseFromString(await response.text(),'text/html'),source=(doc.querySelector('#servo5Result .servo-actual-horn')||doc.querySelector('.servo-actual-horn'))?.closest('svg');if(!source)throw Error('서보모터 원본 모양을 찾을 수 없습니다.');source.querySelectorAll('image').forEach(el=>el.setAttribute('href',new URL(el.getAttribute('href'),response.url).href));source.querySelectorAll('.servo-horn-outline,.servo-horn-axis').forEach(el=>el.remove());servoTemplate=source;}
function servoPhoto(){const svg=servoTemplate.cloneNode(true),prefix='project-servo-'+(++svgId)+'-';for(const el of svg.querySelectorAll('[id]')){const old=el.id;for(const node of svg.querySelectorAll('*'))for(const attr of [...node.attributes])if(attr.value.includes('url(#'+old+')'))node.setAttribute(attr.name,attr.value.replaceAll('url(#'+old+')','url(#'+prefix+old+')'));el.id=prefix+old;}return svg;}
function view(mode='project',popup=false){const checkName=mode,basic=ProjectBlockData.basicCheckView?.(mode);if(D.view&&!basic)return D.view({image,servoPhoto,popup},mode);const kind=basic?.kind??D.kind;if(basic)mode=basic.mode;const root=document.createElement('div');root.className='project-live';root.dataset.mode=mode;root.dataset.kind=kind;if(basic)root.dataset.standardBasicCheck='true';root.innerHTML='<section class="project-input"><figure></figure><label>'+ (kind==='angle'?'A0 센서값':'측정 거리(cm)')+' <output class="project-value"></output><input class="project-range" type="range" min="'+(kind==='angle'?0:2)+'" max="'+(kind==='angle'?1023:400)+'" value="'+(kind==='angle'?0:40)+'" step="1" aria-label="'+(kind==='angle'?'가변저항 입력값':'물체 거리')+'"></label><button class="project-auto">자동 시연</button></section><section class="project-output"></section>';
 const input=root.querySelector('figure'),out=root.querySelector('.project-output');if(kind==='angle'){input.innerHTML='<svg class="project-pot" viewBox="0 0 1536 1024" role="img" aria-label="가변저항 손잡이"><image href="'+image('RotationSensor.png')+'" width="1536" height="1024"/><path d="M644 330V530" stroke="#191919" stroke-width="48" stroke-linecap="round"/><g transform="translate(644 220) scale(1 .7356)"><g class="project-knob"><circle r="174" fill="#252525" stroke="#151515" stroke-width="7"/><path d="M0 -135V-55" stroke="white" stroke-width="25" stroke-linecap="round"/></g></g></svg>';out.innerHTML='<div class="project-direction"><svg class="project-sign" viewBox="0 0 119 108" aria-label="방향 표지판"><g class="project-sign-arrow"><image href="'+arrowImage+'" width="119" height="108"/></g></svg><div>왼쪽　앞쪽　오른쪽</div></div><div class="project-servo-panel"><div class="project-servo"></div><p>'+(mode==='project'?'<span class="entry-stage-variable entry-variable-inline"><span>'+D.variable+'</span><b class="project-angle">0</b></span>':'회전 각도 <output class="project-angle"></output>°')+'</p></div>';out.querySelector('.project-servo').append(servoPhoto());}else{input.innerHTML='<div class="project-range-stage"><img src="'+image('HC-SR04.png')+'" alt="초음파 센서"><div class="project-distance-line"></div><div class="project-target" aria-label="움직이는 물체"></div></div>';out.innerHTML='<figure><img src="'+image('buzzer.png')+'" alt="수동버저 D11"></figure><output class="project-status"></output><span class="project-threshold-label">'+(mode==='outputCheck'?'D11 · 4옥타브 도 → 미 → 솔':'경보 기준: '+(model.threshold??'직접 설정')+' cm')+'</span>';if(mode==='project'&&model.threshold===null){const label=document.createElement('label');label.className='project-threshold-label';label.innerHTML='미리 보기 기준(cm) <input type="number" class="project-threshold" min="2" max="400" value="20">';out.append(label);}}

 if(checkName==='sonar-input'||checkName==='dial-input'){
  const isDial=checkName==='dial-input';
  const source=root.querySelector('.project-input'),readout=source.querySelector('.project-value');
  const line=document.createElement('div');line.className='ec-speech '+(isDial?'ec-speech-analog':'ec-speech-distance');
  const speaker=document.createElement('img');speaker.src=image('entrybot.png');speaker.alt='엔트리봇';
  const bubble=document.createElement('span');bubble.className='ec-speech-bubble';if(isDial){
   // Keep the original readout's layout box so the automatic popup never moves or resizes.
   const spacer=readout.cloneNode();spacer.classList.add('project-value-spacer');spacer.setAttribute('aria-hidden','true');readout.replaceWith(spacer);bubble.append(readout);input.append(line);root.dataset.dialSpeech='true';
  }else{bubble.append(readout,' cm');source.append(line);root.dataset.sonarSpeech='true';}
  line.append(speaker,bubble);
 }
 return root;}
function run(scope,popup=false,automaticIntro=false){const root=scope.host.querySelector('.project-live');if(D.run&&!root?.dataset.standardBasicCheck)return D.run(scope);const kind=root.dataset.kind,range=root.querySelector('.project-range'),mode=root.dataset.mode;let auto=false,tick=0,osc=null,gain=null,ctx=null;let introValue=kind==='angle'?0:40;
 if(kind==='alarm'&&mode!=='inputCheck'){const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){ctx=new Audio();osc=ctx.createOscillator();gain=ctx.createGain();gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);osc.start();ctx.resume();scope.cleanup(()=>{osc.stop();osc.disconnect();gain.disconnect();ctx.close()});}}
 const paint=()=>{const raw=automaticIntro?introValue:Number(range.value),threshold=model.threshold??Number(root.querySelector('.project-threshold')?.value||20),result=D.evaluate(raw,threshold);root.querySelectorAll('.project-value').forEach(value=>{value.textContent=raw;});if(kind==='angle'){const angle=mode==='outputCheck'?[90,180,90,0][Math.floor(tick/5)%4]:(result.angle??raw*180/1023);root.querySelector('.project-knob').setAttribute('transform','rotate('+(raw/1023*240-120)+')');root.querySelector('.project-sign-arrow').setAttribute('transform','rotate('+(angle-90)+' 59.5 88)');root.querySelector('.servo-actual-horn').setAttribute('transform','rotate('+(angle-90)+' 230 536)');root.querySelector('.project-angle').textContent=Number(angle.toFixed(1));}else{const position=35+raw/(automaticIntro?50:400)*60;root.querySelector('.project-target').style.left=position+'%';root.querySelector('.project-distance-line').style.width=(position-30)+'%';const alarm=mode==='outputCheck'||mode!=='inputCheck'&&result.alarm;root.dataset.alarm=String(alarm);root.querySelector('.project-status').textContent=mode==='inputCheck'?'거리 측정 중':mode==='outputCheck'?['도','미','솔'][Math.floor(tick/5)%3]+' · D11':alarm?(automaticIntro?'경보음 켜짐':'경보음 켜짐 · D11'):(automaticIntro?'경보음 꺼짐':'경보음 꺼짐 · D11');if(gain){gain.gain.setValueAtTime(alarm?.07:0,ctx.currentTime);osc.frequency.setValueAtTime(mode==='outputCheck'?[261.6256,329.6276,391.9954][Math.floor(tick/5)%3]:261.6256,ctx.currentTime);}}};
 const button=root.querySelector('.project-auto'),setAuto=value=>{auto=value;button.textContent=auto?'자동 시연 정지':'자동 시연';button.setAttribute('aria-pressed',String(auto));};
 if(automaticIntro){
  root.dataset.autoIntro='true';
  const label=range.closest('label'),readout=document.createElement('p');
  readout.className='project-intro-value';range.remove();readout.append(...label.childNodes);label.replaceWith(readout);button.remove();
  setAuto(true);paint();
  scope.interval(()=>{tick++;const wave=(1-Math.cos(tick/15))/2;introValue=kind==='angle'?Math.round(wave*1023):Math.round(45-wave*37);paint();},100);
  return;
 }
 button.hidden=popup;setAuto(popup);range.oninput=()=>{if(!popup)setAuto(false);paint()};button.onclick=()=>setAuto(!auto);root.querySelector('.project-threshold')?.addEventListener('input',paint);scope.interval(()=>{tick++;if(auto)range.value=kind==='angle'?Math.round((Math.sin(tick/15)+1)*511.5):Math.round(2+(Math.sin(tick/15)+1)*199);paint()},100);paint();scope.cleanup(()=>{setAuto(false);range.oninput=null;button.onclick=null});return {setAuto};}
function result(root,mode,final=false){return{fitBelow:D.kind==='angle'&&!!root.querySelector('.entry-program'),preserveCode:true,policy:'continuous',submitGuide:final,get placement(){if(D.resultPlacement?.below){const longest=[...root.querySelectorAll('.ec-script')].sort((a,b)=>b.offsetHeight-a.offsetHeight)[0];return{...D.resultPlacement,...(longest?{below:'.ec-script[data-script="'+longest.dataset.script+'"]'}:{})};}return D.resultPlacement||{left:86,below:'.ec-script',gap:12,width:'calc(100% - 104px)'};},view:()=>view(mode,true),run(scope){run(scope,true);if(final&&!scope.preview)lessonUI.completeResult(root)}}}
function layoutScarecrowChecks(root, host, stage, scripts, programScale, screenScale, previewId) {
 const dimensions=scripts.map(script=>({w:Math.max(1,script.scrollWidth,script.offsetWidth),h:Math.max(1,script.scrollHeight,script.offsetHeight)}));
 const widths=completeCheckWidths(root,host,4)||dimensions.map(size=>size.w);
 const ratio=programScale/screenScale,gap=16;
 const area=Math.max(1,(stage.clientWidth-host.offsetLeft-12)/ratio-gap);
 const leftWidth=Math.max(1,widths[0]||0,widths[2]||0),rightWidth=Math.max(1,widths[1]||0,widths[3]||0);
 // Let the wider output code use more of the horizontal space. Measure both final columns
 // before the first block so neither height nor the arrival of a longer script changes scale.
 const proportion=Math.max(.40,Math.min(.56,leftWidth/(leftWidth+rightWidth)));
 const columns=[area*proportion,area*(1-proportion)];
 const scale=Math.min(.92,columns[0]/leftWidth,columns[1]/rightWidth),split=columns[0]+gap;
 const topHeight=Math.max(dimensions[0]?.h||0,dimensions[1]?.h||0)*scale;
 const hasLower=scripts.length>=3;
 const popupHeight=180;
 const bottomY=topHeight+14/ratio;
 scripts.forEach((script,i)=>{
  script.style.setProperty('--project-check-x',(i%2?split:0)+'px');
  script.style.setProperty('--project-check-y',(i<2?0:bottomY)+'px');
  script.style.setProperty('--project-check-script-scale',String(scale));
 });
 const lowerHeight=Math.max(dimensions[2]?.h||0,dimensions[3]?.h||0)*scale;
 const contentEnd=Math.max(topHeight,hasLower?bottomY+lowerHeight:0)+16/ratio;
 // Once the lower pair appears, give it its own room to scroll into view, even for its first block.
 // This reserves space after the code, never a permanent gap between the sets.
 const writingScroll=hasLower?Math.max(36,host.offsetTop+bottomY*ratio-stage.clientHeight*.67):0;
 const minHeight=(stage.clientHeight+writingScroll-host.offsetTop)/ratio;
 root.style.setProperty('--project-check-content-height',Math.ceil(Math.max(contentEnd,minHeight))+'px');
 return root.scarecrowCheckLayout={
  columns:columns.map(width=>width*ratio),split:split*ratio,popupHeight,
  focusWriting(){stage.scrollLeft=0;stage.scrollTop=hasLower&&!previewId?stage.scrollHeight:0;},
  bounds(){
   const origin=host.getBoundingClientRect(),rootRect=root.getBoundingClientRect();
   const left=(origin.left-rootRect.left)/screenScale,top=(origin.top-rootRect.top)/screenScale;
   return {left,topPreview:top+topHeight*ratio+7};
  }
 };
}
function completeCheckWidths(root,host,count=2){
 if(root.projectCheckWidths)return root.projectCheckWidths;
 const final=controllers.get(2)?.states.at(-1);
 if(!final||!root.offsetWidth)return null;
 const probe=document.createElement('div');
 probe.className='project-check-measure';
 probe.setAttribute('aria-hidden','true');
 probe.style.cssText='position:absolute;left:0;top:0;visibility:hidden;pointer-events:none';
 host.after(probe);
 const renderer=new E.Renderer(probe,()=>{});
 try{
  renderer.render(final.scripts,final.current);
  const widths=[...probe.children].map(script=>Math.max(script.offsetWidth,script.scrollWidth));
  if(widths.length===count&&widths.every(Boolean))root.projectCheckWidths=widths;
  return root.projectCheckWidths;
 }finally{renderer.observer?.disconnect();probe.remove();}
}
function layoutSideBySideChecks(root,host,stage,rects,scripts){
 const {rootRect,hostRect,stageRect,screenScale,programScale}=rects;
 const widths=completeCheckWidths(root,host);
 if(!widths)return null;
 const gap=26,area=host.clientWidth;
 const scale=Math.min(1,(area-gap-11)/(widths[0]+widths[1]));
 const split=widths[0]*scale+gap;
 scripts.forEach((script,i)=>{
  script.style.setProperty('--project-check-x',(i===0?0:split)+'px');
  script.style.setProperty('--project-check-y','0px');
  script.style.setProperty('--project-check-script-scale',String(scale));
 });
 // The renderer's scroll-to-current runs before this layout; both columns already fit.
 host.scrollLeft=host.scrollTop=stage.scrollLeft=stage.scrollTop=0;
 return {split:(split*programScale)/screenScale,
  left:(hostRect.left-rootRect.left)/screenScale,
  right:(stageRect.right-rootRect.left)/screenScale,
  bottom:(Math.min(stageRect.bottom,rootRect.bottom-10*screenScale)-rootRect.top)/screenScale};
}
function layoutCheckRows(root,previewId=0){
 const host=root.querySelector('.entry-program'),stage=host.closest('.entry-stage');
 const rootRect=root.getBoundingClientRect(),hostRect=host.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
 const screenScale=rootRect.height/Math.max(1,root.offsetHeight),programScale=hostRect.width/Math.max(1,host.offsetWidth);
 if(!screenScale||!programScale)return null;
 const stageBottom=Math.min(stageRect.bottom,rootRect.bottom-16*screenScale);
 const height=(stageBottom-hostRect.top)/screenScale,columnCount=Math.ceil(D.checkModules.length/2);
 const rowHeight=Math.max(100,Math.floor(height/2)),space=12,x=(hostRect.left-rootRect.left)/screenScale;
 const top=(hostRect.top-rootRect.top)/screenScale;
 const scripts=[...host.querySelectorAll(':scope>.ec-script')];
 if(D.id==='scarecrow')return layoutScarecrowChecks(root,host,stage,scripts,programScale,screenScale,previewId);
 if(root.hasAttribute('data-side-by-side-checks'))return layoutSideBySideChecks(root,host,stage,{rootRect,hostRect,stageRect,screenScale,programScale},scripts);
 const area=(hostRect.width/programScale)/columnCount;
 for(const [i,script] of scripts.entries()){
  const isInput=D.checkModules[i]?.mode.endsWith('-input');
  const position=D.checkModules.slice(0,i).filter(({mode})=>mode.endsWith('-input')===isInput).length;
  const naturalHeight=Math.max(1,script.scrollHeight,script.offsetHeight),naturalWidth=Math.max(1,script.scrollWidth,script.offsetWidth);
  const codeScale=Math.min(1,(rowHeight-space)*screenScale/programScale/naturalHeight,(area-20)/naturalWidth);
  script.style.setProperty('--project-check-x',(area*position)+'px');
  script.style.setProperty('--project-check-y',((isInput?0:rowHeight+3)*screenScale/programScale)+'px');
  script.style.setProperty('--project-check-script-scale',Math.max(.4,codeScale));
 }
 return{rowHeight,top,x,width:Math.max(260,Math.min(627,Math.floor((stageRect.right-rootRect.left)/screenScale-x-16)))};
}
function checkAnchorBox(root,check){
 const index=D.checkModules.findIndex(item=>item.mode===check.mode);
 const script=root.querySelector('.entry-program')?.querySelectorAll(':scope>.ec-script')[index];
 const stage=root.querySelector('.entry-stage');
 if(!script||!stage)return null;
 const bounds=root.getBoundingClientRect(),anchor=script.getBoundingClientRect(),area=stage.getBoundingClientRect();
 const scale=bounds.width/Math.max(1,root.offsetWidth);
 if(!scale)return null;
 return {bounds,anchor,area,scale};
}
function sideBySideCheckPlacement(root,check){
 const columns=layoutCheckRows(root),metrics=checkAnchorBox(root,check);
 if(!columns||!metrics)return {left:86,width:280};
 const rightSide=D.checkModules.indexOf(check)===1;
 const left=columns.left+(rightSide?columns.split:0);
 const right=rightSide?columns.right-12:columns.left+columns.split-13;
 const pair=root.querySelector('.ec-popup[data-result="moduleChecks-pair-2"]:not([hidden])');
 const bottom=pair?Math.max(metrics.anchor.bottom,...D.checkModules.map(data=>checkAnchorBox(root,data)?.anchor.bottom||0)):metrics.anchor.bottom;
 const top=(bottom-metrics.bounds.top)/metrics.scale+10;
 const maxHeight=Math.max(64,columns.bottom-top);
 const width=pair?Math.min(570,columns.split-13,columns.right-columns.left-columns.split-12):Math.min(540,right-left);
 root.style.setProperty('--project-check-popup-top',top+'px');
 root.style.setProperty('--project-check-popup-height',(pair?Math.min(288,maxHeight):maxHeight)+'px');
 return {left,right:'auto',top,width,maxHeight};
}
function scarecrowCheckPlacement(root,check){
 const checkIndex=D.checkModules.indexOf(check),checkId=checkIndex+1,above=checkIndex>=2;
 const positioned=root.querySelectorAll('.entry-program > .ec-script')[2]?.style.getPropertyValue('--project-check-y');
 const grid=(above&&positioned&&root.scarecrowCheckLayout)||layoutCheckRows(root,checkId);
 if(!grid)return {left:86,width:260};
 if(!above)grid.focusWriting();
 const pos=grid.bounds(),column=grid.columns[checkIndex%2],width=Math.min(500,...grid.columns);
 let left=pos.left+(checkIndex%2?grid.split:0)+(column-width)/2;
 let top=pos.topPreview,maxHeight=grid.popupHeight;
 if(above){
  const script=root.querySelectorAll('.entry-program > .ec-script')[checkIndex];
  const event=script?.querySelector('.ec-block[data-category="start"] > .ec-row')||script?.querySelector('.ec-row');
  const metrics=checkAnchorBox(root,check);
  if(event&&metrics){
   const start=event.getBoundingClientRect();
   top=(start.top-metrics.bounds.top)/metrics.scale-6;
   const stageTop=(metrics.area.top-metrics.bounds.top)/metrics.scale+6;
   maxHeight=Math.min(grid.popupHeight,Math.max(0,top-stageTop));
   left=Math.max(pos.left+(checkIndex%2?grid.split:0),(start.left-metrics.bounds.left)/metrics.scale);
  }
 }
 for(const overlay of root.querySelectorAll('.ec-popup:not([hidden])')){
  if(!['moduleChecks-'+checkId,'moduleChecks-pair-'+checkId].includes(overlay.dataset.result))continue;
  const card=overlay.firstElementChild;
  card.style.setProperty('--scarecrow-check-top',top+'px');
  card.style.setProperty('--scarecrow-check-limit',maxHeight+'px');
  card.toggleAttribute('data-check-above',above);
 }
 return {left,right:'auto',top,width,maxHeight};
}
function singleCheck(root,check){
 const scarecrow=D.id==='scarecrow',input=check.mode.endsWith('-input');
 if((scarecrow||simpleIntro)&&check.mode==='sonar-input'&&window.SonarDistancePreview){
  return {preserveCode:true,controls:false,policy:'continuous',
   get placement(){return scarecrow?scarecrowCheckPlacement(root,check):sideBySideCheckPlacement(root,check);},
   view:()=>SonarDistancePreview.view({compact:true}),
   run:scope=>SonarDistancePreview.run(scope)
  };
 }
 if(scarecrow&&check.mode==='buzzer-output'&&window.EntryTriadScore){
  return {preserveCode:true,policy:'continuous',
   get placement(){return scarecrowCheckPlacement(root,check);},
   view(){const panel=document.createElement('div');panel.className='project-check-panel';panel.innerHTML=EntryTriadScore.svg();return panel;},
   run({host,interval,cleanup}){
    const frequencies=[261.6256,329.6276,391.9954],Audio=window.AudioContext||window.webkitAudioContext;
    let ctx,osc,gain,active=0;
    if(Audio){
     ctx=new Audio();osc=ctx.createOscillator();gain=ctx.createGain();gain.gain.value=.065;
     osc.connect(gain);gain.connect(ctx.destination);osc.start();ctx.resume().catch(()=>{});
     cleanup(()=>{osc.stop();osc.disconnect();gain.disconnect();ctx.close().catch(()=>{});});
    }
    const paint=()=>{EntryTriadScore.highlight(host,active);if(osc)osc.frequency.setValueAtTime(frequencies[active],ctx.currentTime);};
    paint();interval(()=>{active=(active+1)%3;paint();},500);
    cleanup(()=>EntryTriadScore.highlight(host,-1));
   }
  };
 }
 return{preserveCode:true,policy:'continuous',get placement(){
  if(scarecrow)return scarecrowCheckPlacement(root,check);
  if(root.hasAttribute('data-side-by-side-checks'))return sideBySideCheckPlacement(root,check);
  const row=layoutCheckRows(root);
  if(!row)return{left:86,width:627};
  root.style.setProperty('--project-check-popup-top',(row.top+(input?row.rowHeight+4:0))+'px');
  root.style.setProperty('--project-check-popup-height',(row.rowHeight-8)+'px');
  return{left:row.x,width:row.width};
 },view(){
  const panel=document.createElement('div');panel.className='project-check-panel';panel.dataset.previewSize='compact';
  const heading=document.createElement('h3');heading.textContent=check.title;
  panel.append(heading,view(check.mode,true));return panel;
 },run(scope){run(scope,true)}};
}
function pairedCheck(root, right, left, leftKey){
 return {preserveCode:true,controls:right.controls,policy:'continuous',
  get placement(){return right.placement;},
  view:()=>right.view(),
  run(scope){
   right.run(scope);
   const companion=new E.Execution(root,{[leftKey]:left});
   companion.open(leftKey);
   root.projectCheckCompanion=companion;
   scope.cleanup(()=>{ if(root.projectCheckCompanion===companion) delete root.projectCheckCompanion; companion.destroy(); });
  }};
}
function frame(root,title){root.innerHTML='<div class="entry-workspace"><div class="entry-scene-tabs entry-code-toolbar"><button class="entry-scene-tab active">장면 1</button><span class="entry-brand">entry</span><b class="entry-lesson-title">'+title+'</b><div class="entry-top-actions"><button class="entry-goal-btn">목표 작품</button><button class="entry-complete-btn" disabled>학습 완료</button><div class="entry-save-wrap"><button class="entry-save-btn" aria-label="저장 메뉴" aria-expanded="false"><span class="entry-save-icon"></span>저장하기 <span class="entry-save-caret">▾</span></button><div class="entry-save-menu" aria-hidden="true"><button class="entry-save-item" disabled>저장하기</button></div></div></div></div><aside class="entry-tabs"></aside><div class="entry-stage"><div class="entry-program"></div></div></div>';root.objectBar=new E.ObjectBar({root,objects:[{id:'project',name:D.object,image:D.kind==='angle'?arrowImage:image('entrybot.png')}],book:D.book||D.session+'차시 중간과제'});new E.Save(root,{guided:true});}
function code(index,states){const root=pages[index];frame(root,names[index]);const definitions={'common-pin13':EntryPin13.result(),inputCheck:result(root,'inputCheck'),outputCheck:result(root,'outputCheck'),project:result(root,'project',index===solveIndex)};const basicChecks=index===2&&D.checkModules?.length>=2;if(basicChecks){root.dataset.projectModuleChecks='true';if(simpleIntro)root.dataset.sideBySideChecks='true';D.checkModules.forEach((check,i)=>{definitions['moduleChecks-'+(i+1)]=singleCheck(root,check);});
 if(D.id==='scarecrow'){
  root.dataset.pairedChecks='true';
  for(const [left,right] of [[1,2],[3,4]]){const key='moduleChecks-'+right,leftKey='moduleChecks-'+left;
   definitions['moduleChecks-pair-'+right]=pairedCheck(root,definitions[key],definitions[leftKey],leftKey);
  }
  states=states.map(state=>state.result==='moduleChecks-2'||state.result==='moduleChecks-4'?{...state,result:state.result.replace('moduleChecks-','moduleChecks-pair-')}:state);
 }else if(root.hasAttribute('data-side-by-side-checks')){
  definitions['moduleChecks-pair-2']=pairedCheck(root,definitions['moduleChecks-2'],definitions['moduleChecks-1'],'moduleChecks-1');
  states=states.map(state=>state.result==='moduleChecks-2'?{...state,result:'moduleChecks-pair-2'}:state);
 }
 }const c=new E.Controller({root,program:root.querySelector('.entry-program'),states,results:definitions,assetBase:A,writing:'direct'});c.fit();controllers.set(index,c);
 if(index===solveIndex&&window.ProjectCodeComparison&&['distance-alarm','dial-roulette'].includes(D.id)){
  codeComparison=ProjectCodeComparison.install({root,controller:c,kind:D.id==='distance-alarm'?'alarm':'dial'});
 }
 root.querySelector('.entry-goal-btn').onclick=()=>c.execution.open('project',{preview:true});root.querySelector('.entry-complete-btn').onclick=()=>index===solveIndex?c.stop():show(index+1);root.querySelector('.entry-save-item').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({project:D.id,plan:model.plan,observations:ProjectActivities.values(pages[0]),scripts:c.states.at(-1).scripts},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=D.id+'.json';a.click();URL.revokeObjectURL(url)};
 const update=()=>{let key;E.walk(c.states[c.index].scripts,n=>{if(n.run)key=n.run});root.objectBar.update('project',new Set(['project']),key);root.objectBar.run.onclick=()=>key&&c.execution.toggleResult(key)};root.addEventListener('entry:state',update);update();if(basicChecks){const execution=c.execution,baseOpen=execution.open.bind(execution),baseClose=execution.close.bind(execution),stage=root.querySelector('.entry-stage');let trigger=null,lowerScroll=null;
if(D.id==='scarecrow')c.program.addEventListener('entry:before-state',()=>{const key=c.states[c.index].result;lowerScroll=/^moduleChecks-(?:pair-)?[34]$/.test(key||'')?{key,left:stage.scrollLeft,top:stage.scrollTop}:null;});
execution.close=()=>{const restore=execution.key?.startsWith('moduleChecks-')&&execution.overlay.contains(document.activeElement),target=trigger;baseClose();trigger=null;if(restore&&target?.isConnected)target.focus({preventScroll:true});};execution.open=(id,options)=>{const source=document.activeElement;
// The Entry renderer can transiently clamp its scroll while adding the run button.
if(lowerScroll?.key===id){stage.scrollLeft=lowerScroll.left;stage.scrollTop=lowerScroll.top;lowerScroll=null;}
if(D.id==='scarecrow'&&!id.startsWith('moduleChecks-'))execution.overlay.firstElementChild.removeAttribute('data-check-above');baseOpen(id,options);
if((D.id==='scarecrow'||simpleIntro)&&id.startsWith('moduleChecks-'))requestAnimationFrame(()=>{if(!execution.overlay.hidden&&execution.key===id){execution.place();root.projectCheckCompanion?.place();}});
if(id.startsWith('moduleChecks-'))trigger=source!==document.body&&root.contains(source)&&!execution.overlay.contains(source)?source:root.querySelector('.ec-run[data-run="'+id+'"]');};root.addEventListener('entry:state',()=>{if(D.id==='scarecrow'&&!c.execution.overlay.hidden&&execution.key?.startsWith('moduleChecks-'))return;const layout=layoutCheckRows(root);if(layout?.focusWriting&&c.execution.overlay.hidden){layout.focusWriting();requestAnimationFrame(()=>{if(c.execution.overlay.hidden)layout.focusWriting();});}});root.addEventListener('keydown',event=>{if(event.key==='Escape'&&execution.key?.startsWith('moduleChecks-')){event.preventDefault();event.stopPropagation();const target=trigger;execution.close();target?.focus({preventScroll:true});}});layoutCheckRows(root);}return c;}
let setup,setupPreview,projectGuide;
function configureSetup(){const object={name:D.object,x:0,y:0,size:100,direction:90},state={scene:1,objects:[object],variables:{}};const options=D.kind==='angle'?[{id:1,name:D.object,icon:'<img class="entry-led-icon" src="'+arrowImage+'" alt="룰렛 화살표">'}]:[{id:1,name:D.object,icon:'<img class="entry-led-icon" src="'+image('entrybot.png')+'" alt="엔트리봇">'}];const extraSteps=D.questions.flatMap(([question,answer],i)=>[{caption:'기존 코드에서 재사용할 부분 찾기',render(ui){ui.content.innerHTML='<div class="project-inquiry"><p>'+question+'</p><a href="'+D.source+'" target="_blank" rel="noopener">입력장치 코드 살펴보기 ↗</a><a href="'+D.secondSource+'" target="_blank" rel="noopener">출력장치 코드 살펴보기 ↗</a>'+(D.kind==='alarm'&&i===2?'<label>내 경보 기준(cm) <input class="project-threshold" type="number" required min="2" max="400" value="'+(model.threshold??'')+'"></label>':'')+'</div>';const input=ui.content.querySelector('input');if(input)input.oninput=()=>{if(input.checkValidity())model.threshold=Number(input.value)};}},{caption:'규칙 확인',render(ui){ui.content.innerHTML='<div class="project-inquiry"><p>'+question+'</p><strong>'+answer+'</strong></div>'}}]);
 if(D.kind==='angle'&&D.questions.length)extraSteps.unshift({caption:'배경과 화살표 준비',render(ui){ui.content.innerHTML='<div class="project-inquiry"><p>기본 흰 배경에서 룰렛 화살표를 중앙에 배치합니다.</p><p>화살표와 서보모터가 같은 회전각도를 사용하도록 준비하세요.</p></div>'}});
 setup=EntryCodingSetup.mount({root:pages[3],kind:D.id,title:names[3],projectState:state,start:D.id==='scarecrow'?{mode:'new',scene:2,addScene:true,split:false,removeDefault:false,sceneFirst:true}:D.id==='distance-alarm'?{mode:'new',scene:2,addScene:true,split:false,removeDefault:true}:{mode:'new',scene:1,addScene:false,removeDefault:true},search:D.kind==='angle'?'룰렛':'엔트리봇',defaultId:1,options,variable:D.variable,variables:D.variables||(D.kind==='angle'?[D.variable]:[D.variable,'기준거리']),objectProperties:[{id:1,model:object,...(['scarecrow','dial-roulette','distance-alarm'].includes(D.id)?{propertySteps:[],fields:[]}:{}),...(D.kind==='angle'?{image:arrowImage,width:119,height:108}:{image:image('entrybot.png')})}],extraSteps:D.id==='scarecrow'?[]:extraSteps,onNext:()=>show(codeGuideIndex<0?solveIndex:codeGuideIndex),onPrevious:()=>show(2,true)});setupPreview=new E.Execution(pages[3],{project:result(pages[3],'project')});pages[3].querySelector('.entry-goal-btn').onclick=()=>setupPreview.open('project',{preview:true});}
function paintCodeGuide(){
 const root=pages[codeGuideIndex],body=root.querySelector('.device-explanation-body');
 const header=root.querySelector('.device-concept-header');
 if(D.id==='dial-roulette')root.dataset.dialGuide='true';
 const summary=document.createElement('p');summary.className='project-code-guide-summary';
 const object=document.createElement('span');object.textContent='오브젝트: '+D.object;
 const variable=document.createElement('span');variable.textContent='변수: '+D.variable;
 summary.append(object,variable);
 const timeline=document.createElement('ol');timeline.className='project-guide-timeline';
 const rows=D.guideSteps.map(([title,description],i)=>{
  const row=document.createElement('li'),card=document.createElement('article'),heading=document.createElement('h3'),text=document.createElement('p');
  row.className='project-guide-row';card.className='project-guide-step';heading.textContent=(i+1)+'. '+title;text.textContent=description;
  const example=document.createElement('section');example.className='dial-code-card project-guide-reference';example.hidden=true;
  const head=document.createElement('div');head.className='dial-code-card-head';
  const label=document.createElement('h4');label.id='projectGuideSource'+i;head.append(label);
  const blocks=document.createElement('div');blocks.className='project-guide-blocks';
  const status=document.createElement('p');status.className='project-guide-status';status.setAttribute('role','status');blocks.append(status);
  example.setAttribute('aria-labelledby',label.id);example.append(head,blocks);card.append(heading,text);row.append(card,example);timeline.append(row);
  return {card,example,label,blocks,status};
 });
 header.append(summary);body.append(timeline);
 if(window.ProjectCodeComparison)projectGuide=mountProjectGuide(root,rows);
}

function mountProjectGuide(root,rows){
 const api=window.ProjectCodeComparison,isDial=D.id==='dial-roulette';
 const [input,output]=api.comparisons[isDial?'dial':'alarm'].sources;
 const isAlarm=D.id==='distance-alarm',stagedBorrow=isDial||isAlarm;
 const basicDistance=isAlarm?{...input,label:'교과서 39쪽 · 초음파 센서',title:'기본 코드 작성',expect:'[data-block="distance-sensor"]',view(win){const lesson=win?.ultraLesson,task=lesson?.controllers?.get(2);if(!task)return;lesson.show(2);task.activate(true);task.execution.close();return task.renderer.host;}}:null;
 const firstTone=isAlarm?{...output,label:'교과서 75쪽 · 수동버저',title:'도·미·솔 연주하기 · 도까지',view(win,doc){if(!win?.buzzerLesson?.showCompleteExample)return;win.buzzerLesson.showCompleteExample({throughFirstTone:true});return doc?.querySelector('#triadPage .ec-block[data-entry-step="5"]')?.closest('.ec-program');}}:output;
 const sourceTitle=source=>source.label+' · '+source.title;
 const sourceCache=new Map();
 const source=declaration=>{
  if(!sourceCache.has(declaration)){
   const expected=declaration.module==='potentiometer'?'[data-block="volume-shape"]':declaration.expect;
   sourceCache.set(declaration,api.loadSource(root,new URL('../../',location.href),declaration.module,declaration.view,expected).catch(error=>{sourceCache.delete(declaration);throw error;}));
  }
  return sourceCache.get(declaration);
 };
 function solution(){
  const final=controllers.get(solveIndex)?.states.at(-1);
  if(!final)throw new Error('과제 완성 코드가 아직 없습니다.');
  const probe=document.createElement('div');
  probe.style.cssText='position:absolute;left:0;top:0;visibility:hidden;pointer-events:none';
  root.append(probe);
  const renderer=new E.Renderer(probe,()=>{});
  try{renderer.render(final.scripts,final.current);return api.snapshotDialCode(probe);}
  finally{renderer.observer?.disconnect();probe.remove();}
 }
 function snippet(origin,selector,highlight,group='a',changes=[]){
  const original=typeof selector==='function'?selector(origin):origin.querySelector(selector);
  if(!original)throw new Error('교과서 원본 코드 블록이 없습니다.');
  const sourceCopy=original.cloneNode(true);
  const stack=document.createElement('div');stack.className='dial-code-stack';
  if(sourceCopy.matches('.ec-script'))stack.append(sourceCopy);
  else{const script=document.createElement('div');script.className='ec-script';script.append(sourceCopy);stack.append(script);}
  if(highlight)api.identifyDialBlocks(stack,highlight,group);
  changes.forEach(change=>stack.querySelectorAll(change).forEach(slot=>slot.classList.add('project-guide-changed-slot')));
  return stack;
 }
 function mountBlock(blocks,stack,caption,annotations=[],borrowSelector=null){
  const frame=document.createElement('div');frame.className='project-guide-code-row';
  if(caption){const label=document.createElement('span');label.className='project-guide-code-label';label.textContent=caption;frame.append(label);}
  const port=document.createElement('div');port.className='project-guide-code-port';port.append(stack);frame.append(port);blocks.append(frame);
  const borrowed=borrowSelector&&stack.querySelector(borrowSelector);
  const borrowTag=borrowed?document.createElement('span'):null;
  if(borrowTag){borrowTag.className='project-guide-borrow-tag';borrowTag.textContent='사용';borrowTag.hidden=true;port.append(borrowTag);}

  const callouts=annotations.map(([selector,text])=>{
   const slot=stack.querySelector(selector),note=document.createElement('span');
   note.className='project-guide-slot-note';note.textContent=text;port.append(note);
   return {slot,note};
  });
  const fit=()=>{
   if(!port.clientWidth||!port.clientHeight||!stack.offsetWidth||!stack.offsetHeight)return;
   const noteHeight=callouts.length?43:0;
   const scale=Math.min(1,(port.clientWidth-11-(borrowTag?69:0))/stack.offsetWidth,(port.clientHeight-4-noteHeight)/stack.offsetHeight);
   if(!(scale>0))return;
   stack.style.transform='scale('+scale+')';
   const top=noteHeight+Math.max(2,(port.clientHeight-noteHeight-stack.offsetHeight*scale)/2);
   stack.style.top=top+'px';
   const bounds=port.getBoundingClientRect(),stageScale=bounds.width/port.clientWidth;
   if(borrowTag&&!borrowTag.hidden){
    const box=borrowed.getBoundingClientRect();
    borrowTag.style.left=Math.max(6,Math.min((box.right-bounds.left)/stageScale+11,port.clientWidth-borrowTag.offsetWidth-5))+'px';
    borrowTag.style.top=Math.max(2,((box.top+box.bottom)/2-bounds.top)/stageScale-borrowTag.offsetHeight/2)+'px';
   }

   for(const {slot,note} of callouts){
    if(!slot)continue;
    const target=slot.getBoundingClientRect();
    const center=((target.left+target.right)/2-bounds.left)/stageScale;
    const left=Math.max(6,Math.min(center-note.offsetWidth/2,port.clientWidth-note.offsetWidth-6));
    note.style.left=left+'px';note.style.top=(top-note.offsetHeight-12)+'px';
    note.style.setProperty('--guide-slot-leader-x',Math.max(4,Math.min(note.offsetWidth-4,center-left))+'px');
   }
  };
  new ResizeObserver(fit).observe(port);requestAnimationFrame(fit);
  return kind=>{
   if(!borrowed||!borrowTag)return;
   if(kind)borrowed.dataset.dialOrigin=kind;else delete borrowed.dataset.dialOrigin;
   borrowTag.hidden=!kind;if(kind)requestAnimationFrame(fit);
  };
 }
 const volume='[data-block="volume-set"]',sensor='[data-block="lamp-sensor"]',test='[data-block="near-condition"]',angle='[data-block="set-angle"]';
 const heading=[sourceTitle(basicDistance||input),isDial?'예제의 볼륨 범위를 과제의 각도 범위로 바꾸기':isAlarm?'교과서 40쪽 · 전등 예제와 거리 감지 경보기의 비교 기준':'전등 예제와 거리 감지 경보기의 비교 기준',sourceTitle(firstTone)];
 rows.forEach((r,i)=>r.label.textContent=heading[i]);
 async function draw(index){
  const row=rows[index];if(row.ready||row.loading)return;
  row.loading=true;row.status.textContent='교과서 원본 코드를 불러오는 중입니다.';
  try{
   switch(index){
    case 0:{
     const key=isDial?volume:isAlarm?basicDistance.expect:sensor;
     const inputCode=await source(basicDistance||input);
     const stack=snippet(inputCode,isDial?input.excerpt:isAlarm?'.ec-script':key,stagedBorrow?null:key);
     row.blocks.replaceChildren();row.markBorrowed=mountBlock(row.blocks,stack,null,[],stagedBorrow?key:null);
     break;
    }
    case 1:{
     const after=solution();
     if(isDial){
      const variable=angle+' > .ec-row [data-slot="variable"]',range='[data-block="angle-map"] [data-slot="outMax"]';
      const converted=snippet(after,angle,null,'a',[variable,range]);
      row.blocks.replaceChildren();
      mountBlock(row.blocks,converted,null,[[variable,'볼륨 → 각도'],[range,'0~5 → 0~180°']]);
     }else{
      const before=await source(input),threshold=test+' [data-slot="right"]';
      const original=snippet(before,test,test,'a',[threshold]),converted=snippet(after,test,test,'b',[threshold]);
      row.blocks.replaceChildren();
      mountBlock(row.blocks,original,'전등 · 10cm 미만');
      mountBlock(row.blocks,converted,'경보기 · 20cm 미만');
     }
     break;
    }
    case 2:{
     const original=await source(firstTone);
     const key=isDial?output.excerpt:isAlarm?'.ec-script':output.expect;
     const stack=snippet(original,key,stagedBorrow?null:output.marks[0][0],isAlarm?'b':'a');
     row.blocks.replaceChildren();row.markBorrowed=mountBlock(row.blocks,stack,null,[],stagedBorrow?output.marks[0][0]:null);
     break;
    }
   }
   row.ready=true;syncBorrowed();
  }catch{row.status.textContent='교과서 원본 코드를 불러오지 못했습니다.';}
  finally{row.loading=false;}
 }
 let step=0;
 const last=stagedBorrow?5:rows.length;
 function syncBorrowed(){
  if(!stagedBorrow)return;
  rows[0].markBorrowed?.(step>=2?'a':null);
  rows[2].markBorrowed?.(step>=5?'b':null);
 }
 function show(index){
  step=index;root.dataset.projectGuideStep=step;
  const visible=stagedBorrow?[0,1,1,2,3,3][step]:step;
  rows.forEach((row,i)=>{
   row.example.hidden=i>=visible;
   row.card.classList.toggle('is-guide-revealed',i<visible);
   if(i===visible-1)row.card.setAttribute('aria-current','step');else row.card.removeAttribute('aria-current');
   if(i<visible)draw(i);
  });
  syncBorrowed();
 }
 return {show,last,move(direction){
  const next=step+direction;if(next<0||next>last)return false;
  show(next);return true;
 }};
}

function paintDiscovery(){if(!D.discovery)return;const el=q('#intro .project-discovery');el.replaceChildren();const question=document.createElement('strong');question.textContent=D.discovery;el.append(question);if(model.discovery){const note=document.createElement('p');note.textContent=D.discovered;el.append(note);const a=document.createElement('a');a.href=D.source;a.target='_blank';a.rel='noopener';a.textContent='찾아낸 입력 코드 확인 ↗';el.append(a);}}
function stop(){codeComparison?.close();D.stop?.();setupPreview?.close();introScope?.close();introScope=null;introDemo=null;controllers.forEach(c=>c.stop())}
function show(index,last=false){stop();if(window.hardwareConnect?.before(page,index,show))return;page=Math.max(0,Math.min(pages.length-1,index));pages.forEach((p,i)=>p.classList.toggle('active',i===page));document.body.classList.toggle('after-intro',page>0);document.body.classList.toggle('entry-page',pages[page].classList.contains('entry-slide'));[...q('#slideSidebarList').querySelectorAll('.slide-sidebar-item')].forEach((button,i)=>button.classList.toggle('active',i===page));q('#slides').textContent=lessonPages.counter(pages[page]);lessonPages.refresh();q('#prev').disabled=page===0;q('#next').disabled=page===pages.length-1&&!controllers.has(page);
 D.onShow?.(page,last);if(page===codeGuideIndex)projectGuide?.show(last?projectGuide.last:0);if(page===0){if(!simpleIntro)paintDiscovery();const host=q('.project-intro-demo');host.replaceChildren(view(D.introPhaseCount?'intro':'project'));introScope=new E.Resources();introStep=last?D.introPhaseCount||2:0;introDemo=run({host,interval:(fn,ms)=>introScope.interval(fn,ms),cleanup:fn=>introScope.cleanup(fn)},false,simpleIntro);if(introStep&&introDemo?.setIntroPhase)introDemo.setIntroPhase(introStep);}if(page===1)requestAnimationFrame(()=>{lessonCircuit.refresh();if(D.circuitStart==='complete')lessonCircuit.setStep(config.connections.length);});if(page===3)setup.enter(last||setup.ready);if(page===solveIndex&&!controllers.has(solveIndex)&&model.threshold!==null&&q('#solve .project-threshold'))q('#solve .project-threshold').value=model.threshold;if(controllers.has(page)){const c=controllers.get(page);if(last)c.activate(true);else c.render();}requestAnimationFrame(()=>{controllers.get(page)?.fit();if(page===2&&simpleIntro){const root=pages[2],c=controllers.get(2);layoutCheckRows(root);if(c?.execution.key?.startsWith('moduleChecks-'))c.execution.place();}});}
function move(direction){if(page===0&&introDemo?.setIntroPhase){const next=introStep+direction;if(next>=0&&next<=D.introPhaseCount){introStep=next;introDemo.setIntroPhase(next);return;}}else if(page===0&&introDemo?.setAuto){const next=introStep+direction;if(next>=0&&next<=2){introStep=next;model.discovery=next>0;paintDiscovery();introDemo.setAuto(next===1);return}}else if(page===0&&direction>0&&!simpleIntro&&D.discovery&&!model.discovery){model.discovery=true;paintDiscovery();return}if(page===1&&D.circuitStart!=='complete'){if(D.circuitNext?.(direction))return;const step=lessonCircuit.getStep();if(direction>0&&step<config.connections.length){lessonCircuit.next();return}if(direction<0&&step>0){lessonCircuit.prev();return}}
 if(D.stepAction?.(pages[page].id,direction))return;
 if(page===codeGuideIndex&&projectGuide?.move(direction))return;
 if(page===3){if(!setupPreview.overlay.hidden){setupPreview.close();return}const input=pages[3].querySelector('.project-inquiry input');if(direction>0&&input&&!input.checkValidity()){input.reportValidity();return}direction>0?setup.next():setup.prev();return}
 const c=controllers.get(page);if(c){if(c.busy)return;if(page===solveIndex&&codeComparison?.move(direction))return;if(!c.execution.overlay.hidden&&(c.execution.preview||c.execution.key!==c.states[c.index].result)){c.stop();return}if(direction>0?c.next():c.prev())return;}if(page+direction>=0&&page+direction<pages.length)show(page+direction,direction<0);}
async function init(){for(const index of [0,1,...pages.slice(4).map((_,i)=>i+4)]){const heading=DeviceConcept.heading(pages[index],{type:D.session+'차시 · 입력 + 출력',name:D.title,subtitle:names[index]});heading.querySelector('.device-concept-meta span:last-child').hidden=true;}const circuitNote=document.createElement('p');circuitNote.className='explanation-context';circuitNote.textContent=D.devices.map((d,i)=>['①','②','③','④'][i]+' '+d.name).join('　·　')+'　전원과 GND는 공통으로 연결합니다.';pages[1].querySelector('.device-explanation-body').prepend(circuitNote);if(!simpleIntro&&D.discovery){const el=document.createElement('div');el.className='project-discovery pot-moon-question';q('#intro .project-extension').before(el);}if(!simpleIntro&&D.observations)q('#intro .project-extension').before(ProjectActivities.table(D.observations));q('.project-goal').textContent=D.goal;if(simpleIntro){pages[0].classList.add('project-intro-simple');q('#intro .project-extension').remove();paintCodeGuide();}if(D.introPhaseCount)q('#intro .project-extension')?.remove();document.querySelectorAll('.project-extension').forEach(el=>el.textContent=D.extension);names[2]='개별 동작 확인';await Promise.all([circuitImage(),loadServo()]);code(2,D.checks());configureSetup();names.forEach((name,i)=>{const button=document.createElement('button');button.className='slide-sidebar-item';button.innerHTML='<span class="pot-sidebar-icon" aria-hidden="true">'+DeviceConcept.sidebarIcons[['개념설명','회로 연결','기본 코드','코딩 전 설정','기본 코드','기본 코드','기본 코드','기본 코드'][i]||'기본 코드']+'</span><span class="sidebar-page-no"></span><span>'+name+'</span>';button.onclick=()=>show(i);q('#slideSidebarList').append(button)});
 await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='../../common/js/hardware-connect.js';script.onload=resolve;script.onerror=reject;document.head.append(script)});window.hardwareConnect.open=()=>{stop();window.hardwareConnect.before(1,2,show)};lessonPages.refresh();
 const threshold=q('#solve .project-threshold');if(D.kind==='alarm'&&threshold){threshold.parentElement.hidden=false;threshold.oninput=()=>{model.threshold=threshold.value===''?null:Number(threshold.value)}}
 const solutionButton=q('#showSolution');if(!solutionButton){code(solveIndex,D.solution(model));}else solutionButton.onclick=()=>{const plan=q('#solve textarea');if(!plan.value.trim()){q('.project-gate-message').textContent='해결 계획을 먼저 적고 코드를 비교해 보세요.';plan.focus();return}if(D.kind==='alarm'&&!(model.threshold>=2&&model.threshold<=400)){q('.project-gate-message').textContent='경보 기준 거리를 2~400cm에서 직접 정해 주세요.';threshold.focus();return}model.plan=plan.value;pages[solveIndex].classList.add('entry-slide','entry-code-slide');code(solveIndex,D.solution(model));show(solveIndex)};
 q('#next').onclick=()=>move(1);q('#prev').onclick=()=>move(-1);q('#fullscreenBtn').onclick=()=>lessonStage.toggleFullscreen();document.addEventListener('keydown',event=>{const direction=lessonUI.direction(event);if(direction){event.preventDefault();move(direction)}});window.addEventListener('pagehide',stop);D.boot?.({E,pages,show,model,result,controllers,code,frame,image,servoPhoto,config,circuitImage});window.projectLesson={show,next:()=>move(1),prev:()=>move(-1),controllers,setup,model,config,previewCompletion(done){if(!codeComparison)return false;show(solveIndex,true);codeComparison.preview(done);return true;},get page(){return page}};const requested=Number(new URLSearchParams(location.search).get('page'));if(requested===3){show(1);window.hardwareConnect.open()}else show(Number.isInteger(requested)&&requested>=1&&requested<=pages.length+1?requested-(requested>3?2:1):0);}
init().catch(error=>{q('.project-goal').textContent='원본 자산을 불러오지 못했습니다. '+error.message;console.error(error)});
})();

