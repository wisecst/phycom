(()=>{'use strict';
const $=id=>document.getElementById(id), ORIGIN=location.origin, OFFICIAL='https://playentry.org';
const isChild=window.parent!==window&&['goal','test'].includes(new URLSearchParams(location.search).get('view'));
const view=isChild?new URLSearchParams(location.search).get('view'):'learn';
const editorMode = !isChild && !$('teacher-tools') && !new URLSearchParams(location.search).has('demo');
if (editorMode) {
 const official = 'https://playentry.org';
 const key = 'entry-editor-local-project-v1';
 document.body.classList.add('editor-mode');
 $('activity').textContent='작품 만들기';
 $('study').hidden=true;
 $('editorTools').hidden=false;
 const status=message=>{ $('status').textContent=message; };
 const initial=()=>Entry.getStartProject(official+'/lib/entry-js/images/');
 const stop=()=>{if(!Entry.engine.isState('stop'))return Entry.engine.toggleStop();};
 try {
   if (!globalThis.Entry?.init) throw Error('공식 EntryJS 자산을 불러올 수 없습니다.');
   Entry.init($('workspace'),{
     type:'workspace', libDir:official+'/lib', entryDir:'/entry-js', baseUrl:official,
     modalContainer:document.body, fonts:[], objectaddable:true, objectEditable:true,
     objectdeletable:true, sceneEditable:true, pictureeditable:true, soundeditable:true,
     variableEnable:true, listEnable:true, functionEnable:true, messageEnable:true,
     hardwareEnable:false, projectsaveable:false
   });
   const saved=localStorage.getItem(key);
   const starter=initial();
   if(!saved){
     starter.variables ??= [];
     starter.variables.push({id:'localCount',name:'클릭 횟수',variableType:'variable',value:0,visible:true,x:30,y:24,object:null});
     starter.variables.push({id:'localResponse',name:'입력한 색',variableType:'variable',value:'',visible:true,x:30,y:60,object:null});
     starter.objects[0].script=JSON.stringify([[
       {id:'clickStart',type:'when_object_click',params:[null],x:64,y:64},
       {id:'clickMove',type:'move_x',params:[{id:'clickAmount',type:'number',params:['30']},null]},
       {id:'increment',type:'change_variable',params:['localCount',{id:'one',type:'number',params:['1']},null]},
       {id:'question',type:'ask_and_wait',params:[{id:'prompt',type:'text',params:['어떤 색을 좋아하나요?']},null]},
       {id:'useAnswer',type:'set_variable',params:['localResponse',{id:'answerState',type:'get_canvas_input_value',params:[null]},null]}
     ]]);
   }
   Entry.loadProject(saved?JSON.parse(saved):starter);
   const dialog=$('editorLibrary');
   let libraryType='object';
   const titles={object:'오브젝트 추가하기',picture:'모양 추가하기',sound:'소리 추가하기'};
   function openLibrary(type){
     libraryType=type;
     $('libraryText').hidden=type!=='object';
     $('libraryTitle').textContent=titles[type];
     $('libraryItem').textContent=type==='sound'?'테스트 신호음':'엔트리봇';
     if(!dialog.open)dialog.showModal();
   }
   Entry.addEventListener('openSpriteManager',()=>openLibrary('object'));
   Entry.addEventListener('openPictureManager',()=>openLibrary('picture'));
   Entry.addEventListener('openSoundManager',()=>openLibrary('sound'));
   $('libraryText').onclick=()=>{
     dialog.close();
     try{
       const popup=new EntryTool.Popup({container:document.body,isShow:false,theme:'entry',data:{data:{data:[]}}});
       popup.on('close',()=>popup.remove());
       popup.on('write',item=>{
         const format=item.effects || {};
         Entry.container.addObject({
           id:Entry.generateHash(),name:item.text.slice(0,20),objectType:'textBox',text:item.text,
           sprite:{pictures:[],sounds:[]},options:{...format,font:item.font,colour:format.color,
           background:format.backgroundColor,strike:!!format.through,lineBreak:item.writeType!=='one'}
         },0);
         popup.remove();
       });
       popup.show({type:'write'});
     }catch(err){status('글상자 편집기를 열지 못했습니다 · '+err.message);}
   };
   $('libraryClose').onclick=()=>dialog.close();
   $('libraryItem').onclick=()=>{
     try{
       const model=initial().objects[0];
       if(libraryType==='object'){
         model.id=Entry.generateHash();model.name='엔트리봇 '+(Entry.exportProject().objects.length+1);
         model.script='[]';delete model.scene;
         Entry.container.addObject(model,0);
       } else if(libraryType==='picture'){
         const picture=structuredClone(model.sprite.pictures[0]);
         picture.id=Entry.generateHash();Entry.playground.addPicture(picture);
       } else {
         const rate=8000,count=1600,bytes=new Uint8Array(44+count),dv=new DataView(bytes.buffer);
         const tag=(pos,value)=>{for(let i=0;i<value.length;i++)bytes[pos+i]=value.charCodeAt(i);};
         tag(0,'RIFF');dv.setUint32(4,count+36,true);tag(8,'WAVE');tag(12,'fmt ');dv.setUint32(16,16,true);
         dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,rate,true);dv.setUint32(28,rate,true);
         dv.setUint16(32,1,true);dv.setUint16(34,8,true);tag(36,'data');dv.setUint32(40,count,true);
         for(let i=0;i<count;i++)bytes[44+i]=128+Math.round(42*Math.sin(2*Math.PI*440*i/rate));
         Entry.playground.addSound({id:Entry.generateHash(),name:'테스트 신호음',duration:count/rate,fileurl:'data:audio/wav;base64,'+btoa(String.fromCharCode(...bytes))});
       }
       dialog.close();
     }catch(err){status('추가 실패 · '+err.message);dialog.close();}
   };
   $('editorGoal').onclick=async()=>{
     $('goalHeading').textContent='목표 작품';
     $('closeGoal').textContent='학습 시작';
     $('goalMount').replaceChildren();$('goal').showModal();
     const frame=makeChild('goal',$('goalMount'));
     try{await childRequest(frame,{type:'entrylab:goal',record:buildGoal({cases:[{expect:{dx:80}}]})},15000);}
     catch(err){if($('goal').open)$('goalMount').textContent=err.message;}
   };
   $('closeGoal').onclick=()=>$('goal').close();
   $('goal').addEventListener('close',()=>$('goalMount').replaceChildren());
   $('run').onclick=()=>{if(Entry.engine.isState('stop'))Entry.engine.toggleRun();};
   $('stop').onclick=stop;
   $('editorSave').onclick=async()=>{
     try{await stop();localStorage.setItem(key,JSON.stringify(Entry.exportProject()));status('이 브라우저에 저장했습니다. 같은 주소에서 다시 열 수 있습니다.');}
     catch(err){status('저장 실패 · '+err.message);}
   };
   $('run').disabled=$('stop').disabled=$('editorSave').disabled=false;
   status(saved?'이 브라우저에 저장된 작품을 열었습니다.':'시작하기를 누른 뒤 무대의 엔트리봇을 클릭해 보세요.');
 }catch(err){status('편집기를 열지 못했습니다 · '+err.message);}
 return;
}

const clone=x=>structuredClone(x);
const tasks=[
 {id:'move-study',mode:'study',type:'entry',title:'움직이는 오브젝트',desc:'시작했을 때 오브젝트를 오른쪽으로 80만큼 이동시켜 봅시다.',steps:['목표작품에서 시작 전과 시작 후 위치 비교','블록으로 동작 만들기','내 작품 동작 확인'],cases:[{label:'시작 버튼을 눌렀을 때 오른쪽 이동',expect:{dx:80},wait:500}],demo:true},
 {id:'move-task',mode:'assignment',type:'entry',title:'오브젝트 이동 확인',desc:'시작했을 때 오른쪽으로 100, 위로 40만큼 이동하는 작품을 만드세요.',steps:['목표 동작 확인','작품 만들기','제출하기'],cases:[{label:'가로 이동',expect:{dx:100},wait:500},{label:'세로 이동',expect:{dy:40},wait:500}],demo:true},
 {id:'physical-preview',mode:'study',type:'physical',title:'피지컬 컴퓨팅 연결 준비',desc:'피지컬 컴퓨팅 과제에는 실습 전에 회로 연결 단계가 추가됩니다. 아직 회로 실습은 연결되지 않았습니다.',steps:['회로 연결','프로그램 작성','회로와 프로그램 동작 검증'],cases:[],inputContract:{pins:{},sensorValues:{},outputs:{}}}
];
let task=tasks[0], enabled=false, currentRecord=null,currentMaterial=null, busy=false;
const opened=[], teacherControls=!!$('teacher-tools');
const deadlineKey='entry-lab-local-deadlines-v1';
function loadWindows(){try{return JSON.parse(localStorage.getItem(deadlineKey)||'{}');}catch{return {};}}
const windows=loadWindows();
function closed(t=task){if(t.mode!=='assignment'||isChild)return false;const w=windows[t.id];return !!w&&((w.start&&Date.now()<w.start)||(w.end&&Date.now()>=w.end));}
function access(){
 if(isChild)return;
 const denied=closed();
 $('workspace').hidden=denied;
 $('accessError').hidden=!denied;
 $('run').disabled=!enabled||denied;$('stop').disabled=!enabled||denied;
 $('check').disabled=!enabled||denied||busy||task.type==='physical';
 $('showGoal').disabled=!enabled||denied||(!task.demo&&!task.goal);
 if(denied){if($('goal').open)$('goal').close();stop();}
 const w=windows[task.id];$('windowInfo').textContent=w?'이 브라우저의 시험용 시간 설정: '+(w.start?new Date(w.start).toLocaleString('ko-KR'):'즉시')+' ~ '+(w.end?new Date(w.end).toLocaleString('ko-KR'):'종료 없음'):'';
}
function draftKey(t){return 'entry-lab-local-draft-v1:'+t.id;}
function saveDraft(t=task){if(teacherControls||isChild||closed(t)||!enabled||!Entry.engine.isState('stop'))return;try{localStorage.setItem(draftKey(t),JSON.stringify(Entry.exportProject()));}catch{}}
function restoreDraft(t){if(teacherControls||isChild||closed(t))return;try{const p=JSON.parse(localStorage.getItem(draftKey(t))||'null');load(p?{project:p,entries:new Map()}:null);}catch{load(null);}}
const runOptions={type:view==='learn'?'workspace':'minimize',modalContainer:document.body,libDir:OFFICIAL+'/lib',entryDir:'/entry-js',baseUrl:OFFICIAL,fonts:[],projectsavable:false,projectsaveable:false,objectaddable:teacherControls,objectAddable:teacherControls,objectdeletable:view==='learn',objectEditable:view==='learn',exportObjectEnable:false,sceneEditable:view==='learn',soundeditable:teacherControls,pictureeditable:teacherControls,backpackDisable:true,aiLearningEnable:false,hardwareEnable:false};
const tell=(str,error=false)=>{$('status').textContent=str;$('status').classList.toggle('error',error);};
function startProject(){const p=Entry.getStartProject(OFFICIAL+'/lib/entry-js/images/');p.objects[0].script='[]';return p;}
function buildGoal(t){
 const p=startProject(), m=[];
 for(const [part,type] of [['dx','move_x'],['dy','move_y']]){
  const value=t.cases.find(c=>typeof c.expect[part]==='number')?.expect[part];
  if(value!==undefined)m.push({id:'goal'+part,type,params:[{id:'num'+part,type:'number',params:[String(value)]},null]});
 }
 p.objects[0].script=JSON.stringify([[{type:'when_run_button_click',id:'goalstart',x:70,y:70,params:[null]},...m]]);
 return {project:p,entries:new Map()};
}
function load(rec){
 const source=rec?LabEnt.materialize(rec):null;
 const p=source?.project||startProject();const oldMaterial=currentMaterial,oldRecord=currentRecord;
 const previous=oldMaterial?Entry.exportProject():null;
 try{Entry.clearProject();Entry.loadProject(p);}
 catch(e){source?.revoke();try{Entry.clearProject();Entry.loadProject(previous||startProject());}catch{}currentMaterial=oldMaterial;currentRecord=oldRecord;throw e;}
 oldMaterial?.revoke();currentMaterial=source;currentRecord=rec;
}
function start(){if(closed())return;if(!Entry.engine.isState('run'))Entry.engine.toggleRun();}
function stop(){if(!Entry.engine.isState('stop'))return Entry.engine.toggleStop();}
function pose(){
 const obj=Entry.container.getObject(currentMaterial?.project?.objects[0]?.id||'7y0y');
 const e=obj?.entity||obj;
 const x=e?.getX?.()??e?.x,y=e?.getY?.()??e?.y;
 if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('실행 오브젝트의 위치를 확인할 수 없습니다.');
 return {x,y};
}
const delay=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
const maxWait=10000;
function makeChild(mode,mount){
 const f=document.createElement('iframe');
 f.title=mode==='goal'?'목표작품 실행 화면':'자동 검사 실행 환경';
 f.className='goalFrame';
 f.sandbox='allow-scripts allow-same-origin';
 f.src=new URL('./index.html?view='+mode,location.href).href;
 mount.append(f);return f;
}
function childRequest(f,message,ms=maxWait){return new Promise((res,rej)=>{
 const key=crypto.randomUUID();let ready=false;
 const deliver=()=>{if(ready)return;ready=true;f.contentWindow.postMessage({...message,token:key},ORIGIN);};
 const cleanup=()=>{removeEventListener('message',handler);clearTimeout(expire);};
 function handler(e){
  if(e.origin!==ORIGIN||e.source!==f.contentWindow)return;
  if(e.data?.type==='entrylab:ready'){deliver();return;}
  if(e.data?.token!==key)return;
  cleanup();e.data.error?rej(Error(e.data.error)):res(e.data.result);
 }
 addEventListener('message',handler);const expire=setTimeout(()=>{cleanup();rej(Error('엔트리 실행 응답 시간이 초과되었습니다.'));},ms);
 });}
function show(list,el){el.replaceChildren(...list.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));}
function hideTeacherControls(){for(const id of ['teacher-tools','teacherGoal','teacher-dashboard','teacher-config','teacher-custom','open','save','files'])if($(id))$(id).hidden=true;}
function assignmentChanged(){
 const next=tasks.find(x=>x.id===$('assignment').value)||tasks[0];if(next.id!==task.id){saveDraft(task);task=next;stop();restoreDraft(task);}
 $('activity').textContent=task.title;$('taskTitle').textContent=task.title;
 $('taskDesc').textContent=task.desc;show(task.steps,$('steps'));
 $('modeLabel').textContent=task.mode==='assignment'?'과제':'스터디';
 $('check').textContent=task.mode==='assignment'?'제출하기':'동작 확인';
 $('check').disabled=task.type==='physical'||!enabled;
 $('showGoal').disabled=!enabled||(!task.demo&&!task.goal);
 $('goalInfo').textContent=task.demo||task.goal?'내 코드와 분리된 화면에서 목표 동작을 확인하세요.':'목표작품이 아직 등록되지 않았습니다.';
 $('review').textContent='';access();if(teacherControls)teacherDashboard();
}
function addAssignments(){
 $('assignment').replaceChildren(...tasks.map(t=>new Option((t.mode==='assignment'?'과제 · ':'스터디 · ')+t.title,t.id)));
 $('assignment').value=task.id;assignmentChanged();
}
function resultRows(){try{return JSON.parse(localStorage.getItem('entry-lab-demo-subs')||'{}');}catch{return {};}}
function teacherDashboard(){
 if(!$('teacher-dashboard'))return;
 const group=$('teacher-class').value||'5', learners=group==='5'?['예시 학생 01','예시 학생 02','예시 학생 03','예시 학생 04']:['예시 학생 11','예시 학생 12','예시 학생 13'];
 const k=group==='5'?resultRows()[task.id]:null;
 const rows=learners.map((n,i)=>[n,i===0&&k?'제출 완료':'미제출',i===0&&k?(k.grade??'미채점'):'—']);
 $('teacher-counts').textContent='대상 '+rows.length+'명 · 제출 '+(k?1:0)+'명 · 미제출 '+(rows.length-(k?1:0))+'명 · 채점 '+(k&&Number.isFinite(k.grade)?1:0)+'명';
 $('teacher-rows').replaceChildren(...rows.map(values=>{const tr=document.createElement('tr');for(const v of values){const td=document.createElement('td');td.textContent=v;tr.append(td);}return tr;}));
}
function saveResult(result){
 const rows=resultRows();rows[task.id]={grade:result,time:new Date().toISOString()};
 try{localStorage.setItem('entry-lab-demo-subs',JSON.stringify(rows));return true;}catch{return false;}
}
async function openGoal(){
 if(closed())return;
 const rec=task.goal||buildGoal(task);$('goalMount').replaceChildren();
 $('goalHeading').textContent=task.title+' · 목표작품';
 $('goal').showModal();
 const f=makeChild('goal',$('goalMount'));
 try{await childRequest(f,{type:'entrylab:goal',record:rec});}
 catch(e){if($('goal').open){$('goalMount').textContent=e.message;}}
}
async function evaluateCurrent(){
 if(busy||closed())return;
 const t=task;const detail=$('review');
 if(t.mode==='assignment'&&!t.cases.length){const stored=saveResult(null);detail.textContent=stored?'이 브라우저에 제출을 기록했어요. 등록된 검사 항목이 없어 미채점입니다.':'등록된 검사 항목이 없어 미채점입니다. 이 브라우저에 제출을 저장하지 못했어요.';return;}
 if(!t.cases.length){detail.textContent='이 스터디에는 동작 검사 항목이 아직 없어요.';return;}
 busy=true;$('check').disabled=true;detail.textContent='입력 조건에 따라 작품을 실행해 확인하는 중이에요.';
 try{
   await stop();
   const project=Entry.exportProject(),record={project,entries:currentRecord?.entries||new Map()};
   LabEnt.walkForTransfer?.(project,currentMaterial);
   const mount=$('tester');mount.replaceChildren();const testFrame=makeChild('test',mount);
   const ended=await childRequest(testFrame,{type:'entrylab:test',record,cases:t.cases},5000+1800*t.cases.length);
   if(task.id!==t.id||closed(t))return;
   const correct=ended.filter(x=>x.ok).length;
   if(t.mode==='assignment'){
     const score=Math.round(100*correct/t.cases.length);
     detail.textContent=(saveResult(score)?'이 브라우저에 제출 기록 완료':'제출 기록 저장 실패')+' · '+score+'점';
     if(teacherControls)teacherDashboard();
   }else if(correct===t.cases.length)detail.textContent='확인 완료. 테스트한 조건에서 목표작품과 동작이 같아요.';
   else detail.textContent='힌트: '+t.cases.find((_,i)=>!ended[i].ok).label+'의 위치 변화를 목표작품과 비교해 보세요.';
 }catch(e){detail.textContent='자동 검사 미완료: '+e.message+' 점수를 기록하지 않았습니다.';}
 finally{busy=false;$('tester').replaceChildren();access();}
}
async function inside(e){
 if(e.source!==parent||e.origin!==ORIGIN||typeof e.data?.token!=='string')return;
 const {type,token,record,cases}=e.data;
 if(type==='entrylab:goal'&&view==='goal'){try{load(record);start();parent.postMessage({token,result:true},ORIGIN);}catch(x){parent.postMessage({token,error:x.message},ORIGIN);}return;}
 if(type!=='entrylab:test'||view!=='test')return;
 try{
  if(!cases?.length||cases.length>20)throw Error('검사 항목 설정을 확인하세요.');
  const result=[];
  for(const c of cases){
   load(record);
   const before=pose();start();await delay(Math.min(1500,Math.max(80,Number(c.wait)||500)));const after=pose();await stop();
   const seen={dx:after.x-before.x,dy:after.y-before.y};
   const keys=Object.keys(c.expect||{});
   const ok=keys.length>0&&keys.every(k=>Object.hasOwn(seen,k)&&Number.isFinite(c.expect[k])&&Math.abs(seen[k]-c.expect[k])<0.1);
   result.push({ok});
  }
  parent.postMessage({token,result},ORIGIN);
 }catch(x){stop();parent.postMessage({token,error:x.message||String(x)},ORIGIN);}
}
function registerTeacher(){
 const open=$('open'),save=$('save'),files=$('files'),goal=$('goalFile');
 open.disabled=save.disabled=goal.disabled=false;
 $('deadline-form').onsubmit=e=>{
   e.preventDefault();if(task.mode!=='assignment'){tell('시간 제한은 과제에서만 설정할 수 있어요.',true);return;}
   const toNum=v=>v?new Date(v).getTime():null;
   const start=toNum($('opens').value),end=toNum($('closes').value);
   if(start&&end&&end<=start){tell('마감이 시작보다 늦어야 합니다.',true);return;}
   if(start||end)windows[task.id]={start,end};else delete windows[task.id];
   try{localStorage.setItem(deadlineKey,JSON.stringify(windows));access();tell('이 브라우저에 시험용 과제 시간을 저장했어요.');}catch{tell('이 브라우저에 시간 설정을 저장할 수 없어요.',true);}
 };$('teacher-class').addEventListener('change',teacherDashboard);
 open.onclick=()=>files.click();
 files.onchange=async()=>{
  const selected=[...files.files];files.value='';if(!selected.length)return;
  const failed=[];let first=-1;
  for(const file of selected){try{const record=await LabEnt.open(file);if(first<0)first=opened.length;opened.push({label:file.name,record});}catch(e){failed.push(file.name+': '+e.message);}}
  const seq=$('projectList');seq.replaceChildren(...opened.map((a,i)=>new Option(a.label,i)));
  seq.disabled=$('showFile').disabled=!opened.length;
  if(first>=0){seq.value=String(first);await openSelected();}
  if(failed.length)tell(failed.join('\n'),true);
 };
 async function openSelected(){
  const item=opened[Number($('projectList').value)];if(!item)return;
  try{load(item.record);const warnings=[...currentMaterial.missing];tell(item.label+' 열었어요.'+(warnings.length?' · 일부 미디어 경로 미확인 ('+warnings.length+'개)':'')+' · 이 브라우저에서만 열었습니다.');}
  catch(e){tell('작품을 열지 못했어요: '+e.message,true);}
 }
 $('showFile').onclick=openSelected;
 save.onclick=async()=>{try{await stop();const b=await LabEnt.close(Entry.exportProject(),currentRecord,currentMaterial),u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='entry-lab-'+task.id+'.ent';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);tell('엔트리 작품을 내 컴퓨터에 저장했어요.');}catch(e){tell('파일 저장 실패: '+e.message,true);}};
 goal.onchange=async()=>{const file=goal.files[0];goal.value='';if(!file)return;try{task.goal=await LabEnt.open(file);assignmentChanged();tell('현재 과제의 목표작품으로 선택했어요. 다른 사람에게 게시되지 않습니다.');}catch(e){tell('목표작품을 열지 못했어요: '+e.message,true);}};
}
function preventStudentTransfer(){
 document.addEventListener('dragover',e=>{if([...e.dataTransfer?.types||[]].includes('Files'))e.preventDefault();},true);
 document.addEventListener('drop',e=>{if(e.dataTransfer?.files?.length||[...e.dataTransfer?.types||[]].includes('Files')){e.preventDefault();e.stopImmediatePropagation();}},true);
 document.addEventListener('click',e=>{if(e.target instanceof HTMLInputElement&&e.target.type==='file'){e.preventDefault();e.stopImmediatePropagation();}},true);
 document.addEventListener('change',e=>{if(e.target instanceof HTMLInputElement&&e.target.type==='file'){e.target.value='';e.stopImmediatePropagation();}},true);
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['o','s'].includes(e.key.toLowerCase())){e.preventDefault();e.stopImmediatePropagation();}},true);
}
try{
 if(!globalThis.Entry?.init)throw Error('엔트리 엔진을 내려받지 못했어요. 인터넷 연결 또는 학교 방화벽을 확인해 주세요.');
 if(isChild)document.body.classList.add('player');
 Entry.init($('workspace'),runOptions);load(null);
 $('run').disabled=$('stop').disabled=false;$('run').onclick=start;$('stop').onclick=stop;
 tell(isChild?'엔트리 실행 환경':'엔트리 블록을 조립하고 실제 엔진에서 실행하세요. 이 화면은 검토용입니다.');
 if(isChild){addEventListener('message',inside);parent.postMessage({type:'entrylab:ready'},ORIGIN);}
 else{
   enabled=true;
   if(!teacherControls){hideTeacherControls();preventStudentTransfer();restoreDraft(task);setInterval(()=>saveDraft(),2500);addEventListener('pagehide',()=>saveDraft());}else registerTeacher();
   setInterval(access,1000);addEventListener('storage',e=>{if(e.key===deadlineKey){for(const k in windows)delete windows[k];Object.assign(windows,loadWindows());access();}});
   $('assignment').onchange=assignmentChanged;addAssignments();
   $('showGoal').onclick=openGoal;$('check').onclick=evaluateCurrent;
   $('closeGoal').onclick=()=>$('goal').close();$('goal').addEventListener('close',()=>$('goalMount').replaceChildren());
 }
}catch(e){tell('편집기를 열지 못했어요: '+(e.message||e),true);console.error(e);}
})();