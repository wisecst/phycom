/* Printed textbook 102–108; model PDF 23–26. No new renderer or block engine. */
(()=>{'use strict';const P=ProjectBlockData,E=EntryEngine,{b,t,s,v,variable,servo}=P;
const val=(id,name)=>variable(id,name),wait=(id,n)=>b(id,'flow',[s('seconds',n),t('초 기다리기')]),set=(id,name,value)=>b(id,'data',[s('name',name),t('를'),...(typeof value==='object'?[v('value',value)]:[s('value',value)]),t('(으)로 정하기')]);
const compare=(id,left,op,right)=>b(id,'judge',[v('left',left),t(op),...(typeof right==='object'?[v('right',right)]:[s('right',right)])],'boolean');
const times=(id,left,right)=>b(id,'calculation',[v('left',left),t('×'),s('right',right)],'reporter');
const distance=id=>{const n=P.distance(id);n.parts.find(p=>p.slot?.id==='trig').slot.value.value='7';n.parts.find(p=>p.slot?.id==='echo').slot.value.value='6';return n};
const mapping=id=>{const n=P.map(id,100);n.parts.find(p=>p.slot?.id==='outMin').slot.value.value=40;return n};
const call=(id,name)=>b(id,'function',[t(name)]),tone=(id,note,octave,seconds)=>{const n=P.tone(id,11,note,seconds);n.parts.find(p=>p.slot?.id==='octave').slot.value.value=String(octave);return n};
const definition=(id,name,count,angles,note,octave,seconds)=>b(id,'function',[t('함수 정의하기 '+name)],'definition',[[b(id+'-repeat','flow',[s('count',count),t('번 반복하기')],'c',[[servo(id+'-a',angles[0]),tone(id+'-tone-a',note,octave,seconds),servo(id+'-b',angles[1]),tone(id+'-tone-b',note,octave,seconds)]])]]);
const pot={name:'가변저항',image:'RotationSensor.png',pins:[['OUT',.89844,.4297,'A0'],['VCC',.89844,.5194,'5V'],['GND',.89844,.6086,'GND']]},motor={name:'서보모터',image:'servo_motor.png',pins:[['IN(S)',.902,.490,'D3'],['V',.902,.548,'5V'],['G',.902,.606,'GND2']]},sensor={name:'초음파 센서',image:'HC-SR04.png',pins:[['VCC',.4301,.9493,'5V'],['Trig',.4729,.9493,'D7'],['Echo',.5147,.9493,'D6'],['GND',.5581,.9493,'GND']]},buzzer={name:'수동버저',image:'buzzer.png',pins:[['IN',.947,.294,'D11'],['VCC',.950,.402,'5V'],['GND',.953,.511,'GND2']]};
const horizontal=MultiModuleCircuit.horizontal, rails=horizontal.pins;
// Additional module taps use measured hole centers on the same horizontal power rails.
const extraRails=[[3,720.7,677.5],[4,1069.5,1026.5]].flatMap(([id,plusX,minusX])=>
 [['plus',plusX],['minus',minusX]].map(([rail,sourceX])=>({
  ...rails.find(pin=>pin.name===rail+'-2'),name:rail+'-'+id,x:(sourceX/1536*640-20)/600
 })));
const power=(from,rail,id,via=[{x:'end',y:'start'}])=>({group:2,from,toRole:'breadboard',to:rail+'-'+id,color:rail==='plus'?'#e34848':'#39475a',label:{placement:'beside-horizontal'},route:{via}});
const signal=(from,to,text,color,via)=>({group:3,from,to,text,color,label:{placement:'beside-horizontal'},route:{via}});
const breadboard={...horizontal,pins:[...rails,...extraRails],connections:[
 power('① VCC','plus',1),power('① GND','minus',1),
 power('② V','plus',2),power('② G','minus',2),
 power('③ VCC','plus',3,[{x:'start',y:520},{x:'end',y:520}]),
 power('③ GND','minus',3,[{x:'start',y:543},{x:'end',y:543}]),
 power('④ VCC','plus',4),power('④ GND','minus',4),
 signal('① OUT','A0','OUT → A0','#2570db',[{x:805,y:'start'},{x:805,y:618},{x:'end',y:618}]),
 signal('② IN(S)','D3','IN(S) → D3','#b45d00',[{x:720,y:'start'},{x:720,y:126},{x:'end',y:126}]),
 signal('③ Trig','D7','Trig → D7','#197357',[{x:'start',y:483},{x:620,y:483},{x:620,y:70},{x:'end',y:70}]),
 signal('③ Echo','D6','Echo → D6','#6b42a6',[{x:'start',y:501},{x:663,y:501},{x:663,y:98},{x:'end',y:98}]),
 signal('④ IN','D11','IN → D11','#9d3c77',[{x:765,y:'start'},{x:765,y:153},{x:'end',y:153}])
]};
window.projectLessonData={id:'scarecrow',title:'빙글빙글 허수아비',session:'8~11',book:'교과서 102~108쪽 · 8~11차시',kind:'scarecrow',needsServo:true,object:'엔트리봇',variable:'새감지',variables:['새감지','감지거리기준','경보상태'],devices:[pot,motor,sensor,buzzer].map((device,i)=>({...device,circuitScale:[.78,.93,.85,.83][i]})),breadboard,circuitStart:'complete',
 pageNames:['문제 이해·설계','회로 연결','개별 동작 확인','통합 코드 설계','시스템 구현','동작 검증','코드 분석·개선 계획','수정 전후 검증·공유'],
 goal:'새의 접근을 감지하고 거리 기준에 따라 허수아비와 경보음이 함께 작동하도록 만들어 봅시다.',extension:'새 감지·기준 설정·새 쫓기로 문제를 나누고, 앞서 만든 두 과제에서 재사용·변형할 코드를 찾아보세요.',source:'../dial-direction-sign/',secondSource:'../distance-alarm/',
 discovery:'농작물 피해를 줄이려면 어떤 입력·판단·출력이 필요할까요? 기존 과제에서 필요한 기능을 먼저 찾아보세요.',discovered:'다이얼 방향 표지판의 입력값을 거리 기준으로 바꾸고, 거리 감지 경보기의 비교 결과를 주의·위험 함수와 연결합니다.',
 questions:[['두 과제에서 입력·판단·출력 코드를 어떻게 가져올까요?','가변저항은 감지거리기준(40~100), 초음파는 새감지, 서보·버저는 주의·위험 함수로 연결합니다.'],['중간과제와 다른 초음파 핀을 찾아보세요.','최종 회로는 Trig D7 / Echo D6입니다. 서보 D3, 버저 D11, 가변저항 A0는 그대로 사용합니다.'],['같은 거리에서도 다이얼을 돌리면 어떤 일이 일어날까요?','새감지 < 기준: 위험 / 그 밖에서 새감지 < 기준×2: 주의 / 나머지: 정상입니다. 경보상태 1은 함수 실행 중, 0은 대기 상태입니다.']],
 evaluate(raw,distance){const threshold=40+raw*60/1023;return{raw,distance,threshold,state:distance<threshold?'위험':distance<threshold*2?'주의':'정상'}},
 checks(){const states=E.startStates(),base=E.startBlocks(),scripts=[{id:'main',blocks:E.clone(base)}];for(const [id,reporter]of [['a0',P.analog('read-a0')],['range',distance('read-range')]]){const loop=b('check-'+id,'flow',[t('계속 반복하기')],'c',[[b('say-'+id,'looks',[v('message',reporter),t('을(를) 말하기')]),wait('wait-'+id,.1)]]);loop.run='inputCheck';scripts[0].blocks=[...E.clone(base),loop];states.push({scripts:E.clone(scripts),current:loop.id,result:'inputCheck'})}const out=[...[90,180,90,0].flatMap((angle,i)=>[servo('check-servo-'+i,angle),...(i<3?[wait('check-servo-wait-'+i,.5)]:[])]),tone('check-do','도',4,.5),tone('check-mi','미',4,.5),tone('check-sol','솔',4,.5)];out.at(-1).run='outputCheck';scripts[0].blocks=[...E.clone(base),...out];states.push({scripts:E.clone(scripts),current:'check-sol',result:'outputCheck'});return states},
 solution(){const states=E.startStates(),scripts=E.clone(states.at(-1).scripts),save=(current,extra={})=>states.push({scripts:E.clone(scripts),current,...extra});
 scripts[0].blocks.push(b('scan','flow',[t('계속 반복하기')],'c',[[b('idle','flow',[t('만일'),v('condition',compare('idle-test',val('idle-busy','경보상태'),'=',0)),t('(이)라면')],'c',[[servo('scan-left',0),wait('scan-left-wait',2),servo('scan-right',180),wait('scan-right-wait',2)]])]]));save('scan');
 const warning=b('warning-if','flow',[t('만일'),v('condition',compare('warning-test',val('warning-range','새감지'),'<',times('twice',val('warning-threshold','감지거리기준'),2))),t('(이)라면')],'c',[[set('warning-busy','경보상태',1),call('warning-call','주의')]]);
 const condition=b('risk-if','flow',[t('만일'),v('condition',compare('risk-test',val('risk-range','새감지'),'<',val('risk-threshold','감지거리기준'))),t('(이)라면')],'e',[[set('risk-busy','경보상태',1),call('risk-call','위험')],[warning]]);
 scripts.push({id:'control',blocks:[b('control-start','start',[t('시작하기 버튼을 클릭했을 때')],'event'),b('control-loop','flow',[t('계속 반복하기')],'c',[[set('read-distance','새감지',distance('distance-input')),set('read-threshold','감지거리기준',mapping('threshold-input')),condition,set('clear-busy','경보상태',0),wait('sense-wait',.1)]])]});save('control-loop');
 scripts.push({id:'risk',blocks:[definition('risk-definition','위험',5,[45,135],'도',5,.2)]});save('risk-definition');scripts.push({id:'warning',blocks:[definition('warning-definition','주의',3,[0,180],'솔',4,.5)]});save('warning-definition');scripts[1].blocks[1].run='project';save('control-loop',{progression:'exact',result:'project'});return states},
 view:ScarecrowSimulation.view,run:ScarecrowSimulation.run,boot:ScarecrowActivities.mount,
 resultPlacement:{left:86,below:'.ec-script:nth-child(2)',gap:12,width:'calc(100% - 104px)'}
};})();
