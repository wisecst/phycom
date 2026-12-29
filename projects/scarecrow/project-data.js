/* Printed textbook 102–108; model PDF 23–26. No new renderer or block engine. */
(()=>{'use strict';const P=ProjectBlockData,E=EntryEngine,{b,t,s,v,variable,servo}=P;
const val=(id,name)=>variable(id,name),wait=(id,n)=>b(id,'flow',[s('seconds',n),t('초 기다리기')]),set=(id,name,value)=>b(id,'data',[s('name',name),t('를'),...(typeof value==='object'?[v('value',value)]:[s('value',value)]),t('(으)로 정하기')]);
const compare=(id,left,op,right)=>b(id,'judge',[v('left',left),t(op),...(typeof right==='object'?[v('right',right)]:[s('right',right)])],'boolean');
const times=(id,left,right)=>b(id,'calculation',[v('left',left),t('×'),s('right',right)],'reporter');
const distance=id=>{const n=P.distance(id);n.parts.find(p=>p.slot?.id==='trig').slot.value.value='7';n.parts.find(p=>p.slot?.id==='echo').slot.value.value='6';return n};
const mapping=id=>{const n=P.map(id,100);n.parts.find(p=>p.slot?.id==='outMin').slot.value.value=40;return n};
const call=(id,name)=>b(id,'function',[t(name)]),tone=(id,note,octave,seconds)=>{const n=P.tone(id,11,note,seconds);n.parts.find(p=>p.slot?.id==='octave').slot.value.value=String(octave);return n};
function originalDecision(){
 const warning=b('warning-if','flow',[t('만일'),v('condition',compare('warning-test',val('warning-range','새감지'),'<',times('twice',val('warning-threshold','감지거리기준'),2))),t('(이)라면')],'c',[[set('warning-busy','경보상태',1),call('warning-call','주의')]]);
 return b('risk-if','flow',[t('만일'),v('condition',compare('risk-test',val('risk-range','새감지'),'<',val('risk-threshold','감지거리기준'))),t('(이)라면')],'e',[[set('risk-busy','경보상태',1),call('risk-call','위험')],[warning]]);
}
function improvedDecision(){
 const severity=b('after-severity','flow',[t('만일'),v('condition',compare('after-risk-test',val('after-risk-range','새감지'),'<',val('after-risk-threshold','감지거리기준'))),t('(이)라면')],'e',[[call('after-risk','위험')],[call('after-warning','주의')]]);
 return b('after-warning-if','flow',[t('만일'),v('condition',compare('after-warning-test',val('after-warning-range','새감지'),'<',times('after-twice',val('after-warning-threshold','감지거리기준'),2))),t('(이)라면')],'c',[[set('after-busy','경보상태',1),severity]]);
}
// A separate extension: the flag now follows the distance zone, not the end of a function call.
function explicitSafetyDecision(){
 const control=E.clone(improvedDecision());
 control.type='e';control.branches.push([set('extra-safe','경보상태',0)]);
 return control;
}
// Walk just the decision blocks shown on the screen; this is a logic simulation, not a hardware test.
function simulateDecision(tree,raw,distance,initialBusy=0){
 const threshold=40+raw*60/1023,variables={새감지:distance,감지거리기준:threshold,경보상태:initialBusy},calls=[];
 const parts=node=>Object.fromEntries(node.parts.filter(p=>p.slot).map(p=>[p.slot.id,p.slot.value]));
 const expression=value=>{
  if(value.kind!=='block')return value.value;
  const n=value.block,p=parts(n),operator=n.parts.find(part=>part.text)?.text;
  if(n.category==='data')return variables[expression(p.name)];
  if(operator==='<')return Number(expression(p.left))<Number(expression(p.right));
  if(operator==='×')return Number(expression(p.left))*Number(expression(p.right));
  throw Error('지원하지 않는 비교 블록: '+n.id);
 };
 const run=node=>{
  const p=parts(node);
  if(p.condition){for(const child of node.branches[expression(p.condition)?0:1]||[])run(child);return;}
  if(node.category==='data'){variables[expression(p.name)]=expression(p.value);return;}
  if(node.category==='function'){calls.push(node.parts[0].text);return;}
  throw Error('지원하지 않는 실행 블록: '+node.id);
 };
 run(tree);
 return {threshold,distance,busy: variables.경보상태,calls,state:calls[0]||'정상'};
}
const definition=(id,name,count,angles,note,octave,seconds)=>b(id,'function',[t('함수 정의하기 '+name)],'definition',[[b(id+'-repeat','flow',[s('count',count),t('번 반복하기')],'c',[[servo(id+'-a',angles[0]),tone(id+'-tone-a',note,octave,seconds),servo(id+'-b',angles[1]),tone(id+'-tone-b',note,octave,seconds)]])]]);
const pot={name:'가변저항',image:'RotationSensor.png',pins:[['OUT',.89844,.4297,'A0'],['VCC',.89844,.5194,'5V'],['GND',.89844,.6086,'GND']]},motor={name:'서보모터',image:'servo_motor.png',pins:[['IN(S)',.902,.490,'D3'],['V',.902,.548,'5V'],['G',.902,.606,'GND2']]},sensor={name:'초음파 센서',image:'HC-SR04.png',pins:[['VCC',.4301,.9493,'5V'],['Trig',.4729,.9493,'D7'],['Echo',.5147,.9493,'D6'],['GND',.5581,.9493,'GND']]},buzzer={name:'수동버저',image:'buzzer.png',pins:[['IN',.947,.294,'D11'],['VCC',.950,.402,'5V'],['GND',.953,.511,'GND2']]};
const horizontal=MultiModuleCircuit.horizontal, rails=horizontal.pins;
// Additional module taps use measured hole centers on the same horizontal power rails.
const extraRails=[[3,720.7,677.5],[4,1069.5,1026.5]].flatMap(([id,plusX,minusX])=>
 [['plus',plusX],['minus',minusX]].map(([rail,sourceX])=>({
  ...rails.find(pin=>pin.name===rail+'-2'),name:rail+'-'+id,x:(sourceX/1536*640-20)/600
 })));
const power=(from,rail,id,via=[{x:'end',y:'start'}])=>({group:rail==='plus'?2:3,from,toRole:'breadboard',to:rail+'-'+id,color:rail==='plus'?'#e34848':'#39475a',route:{via}});
const signal=(group,from,to,text,color,via)=>({group,from,to,text,color,label:{placement:'beside-horizontal'},route:{via}});
const breadboard={...horizontal,pins:[...rails,...extraRails],sharedPowerLabels:'hide-module',
 powerConnections:horizontal.powerConnections.map(wire=>({...wire,text:MultiModuleCircuit.powerLabels.board[wire.to.startsWith('plus')?'plus':'minus']})),
 connections:[
 power('① VCC','plus',1),power('② V','plus',2),
 power('③ VCC','plus',3,[{x:'start',y:520},{x:'end',y:520}]),power('④ VCC','plus',4),
 power('① GND','minus',1),power('② G','minus',2),
 power('③ GND','minus',3,[{x:'start',y:543},{x:'end',y:543}]),power('④ GND','minus',4),
 signal(4,'① OUT','A0','OUT → A0','#2570db',[{x:805,y:'start'},{x:805,y:618},{x:'end',y:618}]),
 signal(4,'② IN(S)','D3','IN(S) → D3','#b45d00',[{x:720,y:'start'},{x:720,y:126},{x:'end',y:126}]),
 signal(5,'③ Trig','D7','Trig → D7','#197357',[{x:'start',y:483},{x:620,y:483},{x:620,y:70},{x:'end',y:70}]),
 signal(5,'③ Echo','D6','Echo → D6','#6b42a6',[{x:'start',y:501},{x:663,y:501},{x:663,y:98},{x:'end',y:98}]),
 signal(5,'④ IN','D11','IN → D11','#9d3c77',[{x:765,y:'start'},{x:765,y:153},{x:'end',y:153}])
]};
window.projectLessonData={id:'scarecrow',title:'빙글빙글 허수아비',session:'8~11',book:'교과서 102~108쪽 · 8~11차시',kind:'scarecrow',needsServo:true,object:'엔트리봇',variable:'새감지',variables:['새감지','감지거리기준','경보상태'],devices:[pot,motor,sensor,buzzer].map((device,i)=>({...device,circuitScale:[.78,.93,.85,.83][i]})),breadboard,circuitStart:'staged',
 pageNames:['문제 이해·설계','회로 연결','개별 동작 확인','코딩 전 설정','통합 코드 설계','시스템 구현','검증 · 거리 바꾸기','검증 · 기준 바꾸기','개선','추가 개선','공유'],
 goal:'새의 접근을 감지하고 거리 기준에 따라 허수아비와 경보음이 함께 작동하도록 만들어 봅시다.',extension:'새 감지·기준 설정·새 쫓기로 문제를 나누고, 앞서 만든 두 과제에서 재사용·변형할 코드를 찾아보세요.',source:'../dial-direction-sign/',secondSource:'../distance-alarm/',
 introPhaseCount:ScarecrowSimulation.introPhaseCount,
 verificationSteps:ScarecrowSimulation.verificationSteps,
 improvement:{originalDecision,improvedDecision,explicitSafetyDecision,simulateDecision},
 questions:[['두 과제에서 입력·판단·출력 코드를 어떻게 가져올까요?','가변저항은 감지거리기준(40~100), 초음파는 새감지, 서보·버저는 주의·위험 함수로 연결합니다.'],['중간과제와 다른 초음파 핀을 찾아보세요.','최종 회로는 Trig D7 / Echo D6입니다. 서보 D3, 버저 D11, 가변저항 A0는 그대로 사용합니다.'],['같은 거리에서도 다이얼을 돌리면 어떤 일이 일어날까요?','새감지 < 기준: 위험 / 그 밖에서 새감지 < 기준×2: 주의 / 나머지: 정상입니다. 경보상태 1은 함수 실행 중, 0은 대기 상태입니다.']],
 evaluate(raw,distance){const threshold=40+raw*60/1023;return{raw,distance,threshold,state:distance<threshold?'위험':distance<threshold*2?'주의':'정상'}},
 checkModules:['dial-input','servo-output','sonar-input','buzzer-output'].map(P.basicCheckMeta),
 checks(){
  const options={'sonar-input':{prefix:'sonar-',trig:7,echo:6}};
  return P.moduleChecks(this.checkModules.map(({mode})=>({blocks:P.basicCheckBlocks(mode,options[mode])})),
   '각 모듈의 기본 코드와 실행 결과를 차례로 비교합니다.');
 },
 solution(){
  // The main control stays in the first column; later scripts append to its right.
  const states=E.startStates().map(state=>({...state,scripts:[{...state.scripts[0],id:'control'}]}));
  const scripts=E.clone(states.at(-1).scripts),[control]=scripts;
  const save=(current,extra={})=>states.push({scripts:E.clone(scripts),current,...extra});
  const controlLoop=b('control-loop','flow',[t('계속 반복하기')],'c',[[set('read-distance','새감지',distance('distance-input')),set('read-threshold','감지거리기준',mapping('threshold-input')),originalDecision(),set('clear-busy','경보상태',0),wait('sense-wait',.1)]]);
  control.blocks.push(controlLoop);save('sense-wait');
  save('sense-wait',{controlBranchNotes:true});
  const scan={id:'scan',blocks:[]};scripts.push(scan);
  scan.blocks.push(b('scan-start','start',[t('시작하기 버튼을 클릭했을 때')],'event'),b('scan','flow',[t('계속 반복하기')],'c',[[b('idle','flow',[t('만일'),v('condition',compare('idle-test',val('idle-busy','경보상태'),'=',0)),t('(이)라면')],'c',[[servo('scan-left',0),wait('scan-left-wait',2),servo('scan-right',180),wait('scan-right-wait',2)]])]]));
  save('scan-right-wait');
  scripts.push({id:'warning',blocks:[definition('warning-definition','주의',3,[0,180],'도',4,.5)]});save('warning-definition');
  const exact=(current,extra={})=>save(current,{progression:'exact',...extra});
  const source='warning-definition-repeat';
  const payload=E.CodeReuse.capture(scripts,source,'project');
  const completedRisk=definition('risk-definition','위험',5,[45,135],'도',5,.2);
  const [clipboard]=E.CodeReuse.clone(payload,[{id:'risk-clipboard',blocks:completedRisk.branches[0]}]);
  exact(source,{functionStep:'copy'});
  const risk={id:'risk',blocks:[{...completedRisk,branches:[[]]}]};scripts.push(risk);
  exact('risk-definition',{functionStep:'define'});
  scripts.push(clipboard);exact('risk-definition-repeat',{functionStep:'paste'});
  scripts.pop();risk.blocks[0].branches[0].push(...clipboard.blocks);
  exact('risk-definition-repeat',{functionStep:'attach'});
  const destination=new Map();
  E.walk([{id:'risk-final',blocks:[completedRisk]}],node=>destination.set(node.id,node));
  for(const [id,slot] of [
   ['risk-definition-repeat','count'],['risk-definition-a','angle'],
   ['risk-definition-tone-a','octave'],['risk-definition-tone-a','seconds'],
   ['risk-definition-b','angle'],['risk-definition-tone-b','note'],
   ['risk-definition-tone-b','octave'],['risk-definition-tone-b','seconds']
  ]){
   const value=node=>node.parts.find(p=>p.slot?.id===slot)?.slot;
   const target=destination.get(id);
   let changed=false;
   E.walk([risk],node=>{if(node.id===id&&value(node)&&value(target)){value(node).value=E.clone(value(target).value);changed=true;}});
   if(!changed)throw Error('Missing risk function slot: '+id+':'+slot);
   exact(id+':'+slot,{demonstrateValue:true});
  }
  exact(null,{overview:true});
  for(const mode of ['completion-distance','completion-dial']){
    controlLoop.run=mode;exact(null,{result:mode,complete:true});
   }
   return states;
 },
 view:ScarecrowSimulation.view,run:ScarecrowSimulation.run,boot:ScarecrowActivities.mount,
 resultPlacement:{left:86,below:'.ec-script[data-script="control"]',gap:12,width:'calc(100% - 104px)'}
};})();

