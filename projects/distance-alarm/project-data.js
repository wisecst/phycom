(()=>{const P=ProjectBlockData;window.projectLessonData={id:'distance-alarm',title:'거리 감지 경보기',session:7,pageNames:['프로젝트 안내','회로 연결','연결 확인','코딩 전 설정','코드 작성'],variables:['측정거리'],kind:'alarm',variable:'측정거리',object:'엔트리봇',source:'../../ultrasonic/',secondSource:'../../buzzer/',observations:{"caption": "먼저 예상하고 실행 결과와 비교해 보세요.", "columns": ["예상 경고음", "실행 결과", "점검·재시험"], "rows": ["기준보다 가까움", "기준과 같음", "기준보다 멂"]},discovery:'가까워지면 경고하고 멀어지면 멈추려면 이전의 어떤 기능이 필요할까요? 교과서에서 먼저 찾아보세요.',discovered:'찾아낸 5차시 거리 측정·조건 판단 코드와 6차시 수동버저 코드에서 유지할 부분과 바꿀 부분을 표시하세요.',goal:'물체가 가까워지면 경보음이 울리고 멀어지면 멈추는 작품을 만들어 봅시다.',extension:'기준보다 가까울 때·같을 때·멀 때를 각각 확인하고, 경보 기준은 직접 정해 보세요.',
 devices:[{name:'초음파 센서',image:'HC-SR04.png',circuitScale:1.25,pins:[['VCC',.4301,.9493,'5V'],['Trig',.4729,.9493,'D3'],['Echo',.5147,.9493,'D2'],['GND',.5581,.9493,'GND']]},{name:'수동버저',image:'buzzer.png',circuitScale:1.5,pins:[['IN',.947,.294,'D11'],['VCC',.950,.402,'5V'],['GND',.953,.511,'GND2']]}],
 breadboard:{
 sharedPowerLabels:true,labelInsets:{top:44/426.667},
 moduleLabelInsets:{right:.34},
 parts:{board:{x:880,y:190,width:550,height:550*1082/1454,source:'OrangeBoard.png',rotation:0},breadboard:{x:430-20*650/600,y:640-44*650/600,width:640*650/600,height:(1024/1536)*640*650/600,source:'breadboard.png',rotation:0}},
 pins:[['plus-in',.602,.1875],['minus-in',.91,.147],['plus-1',.126,.1875],['minus-1',.154,.147],['plus-2',.49,.1875],['minus-2',.546,.147]].map(([name,x,y])=>({name,x,y})),
 powerConnections:[
 {group:1,fromRole:'board',from:'5V',toRole:'breadboard',to:'plus-in',text:'5V → +',label:{placement:'outside'},color:'#e34848',route:{via:[{x:'start',y:610},{x:'end',y:610}]}},
 {group:1,fromRole:'board',from:'GND',toRole:'breadboard',to:'minus-in',text:'GND → −',label:{placement:'outside'},color:'#39475a',route:{via:[{x:'start',y:610},{x:1400,y:610},{x:1400,y:710},{x:1100,y:710},{x:1100,y:'end'}]}}
 ],connections:[
 {group:2,from:'① VCC',toRole:'breadboard',to:'plus-1',text:'① VCC → +',color:'#e34848',route:{via:[{x:'start',y:330},{x:5,y:330},{x:5,y:660},{x:'end',y:660}]}},
 {group:2,from:'① GND',toRole:'breadboard',to:'minus-1',text:'① GND → −',color:'#39475a',route:{via:[{x:'start',y:370},{x:25,y:370},{x:25,y:640},{x:'end',y:640}]}},
 {group:2,from:'② VCC',toRole:'breadboard',to:'plus-2',text:'② VCC → +',color:'#e34848',route:{via:[{x:'end',y:'start'}]}},
 {group:2,from:'② GND',toRole:'breadboard',to:'minus-2',text:'② GND → −',color:'#39475a',route:{via:[{x:'end',y:'start'}]}},
 {group:3,from:'① Trig',to:'D3',color:'#1976d2',route:{via:[{x:'start',y:305},{x:470,y:305},{x:470,y:95},{x:'end',y:95}]}},
 {group:3,from:'① Echo',to:'D2',color:'#43a047',route:{via:[{x:'start',y:290},{x:440,y:290},{x:440,y:30},{x:'end',y:30}]}},
 {group:3,from:'② IN',to:'D11',color:'#8e24aa',route:{via:[{x:590,y:'start'},{x:590,y:160},{x:'end',y:160}]}}
 ]},
 questions:[],
 evaluate(distance,threshold){return{alarm:distance<(threshold??20)}},
 checkModules:[{mode:'inputCheck',title:'초음파 센서 거리 확인'},{mode:'outputCheck',title:'수동버저 소리 확인'}],
 checks(){return P.moduleChecks([{blocks:[P.b('input-loop','flow',[P.t('계속 반복하기')],'c',[[P.b('input-check','looks',[P.v('message',P.distance('check-distance')),P.t('을(를) 말하기')]),P.b('check-wait','flow',[P.s('seconds',.1),P.t('초 기다리기')])]])]},{blocks:['도','미','솔'].map((note,i)=>P.tone('check-tone-'+i,11,note,.5))}],'두 모듈의 연결 확인 코드와 실행 결과를 함께 비교합니다.')},
 solution(){const q=P.builder();q.loop();const set=q.add(P.b('set-distance','data',[P.s('variable','측정거리'),P.t('를'),P.s('value',0),P.t('(으)로 정하기')]));set.parts.find(p=>p.slot?.id==='value').slot.value={kind:'block',block:P.distance('source-distance')};q.save('source-distance');const conditional=q.add(P.b('near','flow',[P.t('만일'),P.v('condition',P.b('near-condition','judge',[P.v('left',P.variable('measured','측정거리')),P.t('<'),P.s('right',10)],'boolean')),P.t('(이)라면')],'c',[[]]));conditional.parts.find(p=>p.slot?.id==='condition').slot.value.block.parts.find(p=>p.slot?.id==='right').slot.value.value=20;q.save('near-condition:right',{demonstrateValue:true,progression:'exact'});conditional.group='distance-reference';conditional.groupNote={text:'교과서 p.39~41',anchor:'near',centerBlock:'near',anchorPart:'row',center:'row',color:'#176ba0',background:'#d7efff',ink:'#083a59',inside:true};q.save('distance-reference');const tone=P.tone('alarm-tone',3,'도',.5);conditional.branches[0].push(tone);q.save('alarm-tone');tone.parts.find(p=>p.slot?.id==='pin').slot.value.value='11';q.save('alarm-tone:pin',{demonstrateValue:true,progression:'exact'});tone.parts.find(p=>p.slot?.id==='seconds').slot.value.value=.1;q.save('alarm-tone:seconds',{demonstrateValue:true,progression:'exact'});tone.group='buzzer-reference';tone.groupNote={text:'6차시 수동버저',anchor:'alarm-tone',centerBlock:'alarm-tone',anchorPart:'row',center:'row',color:'#b97800',background:'#fff0bb',ink:'#3f2800',inside:true};q.save('buzzer-reference');return q.finish('alarm-tone')}
};})();
