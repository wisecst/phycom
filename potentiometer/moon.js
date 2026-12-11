/* Moon assignment: module data and navigation adapters for the shared setup/Entry UI. */
(()=>{'use strict';
const E=EntryEngine,L=potLesson,q=s=>document.querySelector(s),image=n=>'../assets/images/moon-'+n+'.png',night='../assets/images/weather-night.png';
const state={scene:1,objects:[{name:'날씨_밤',background:true},{name:'달',x:-200,y:-100,size:100,direction:0}],variables:{}};
const anchor=q('#spaceSetup'),guide=document.createElement('section'),examples=document.createElement('aside'),code=document.createElement('section');
guide.id='moonGuide';guide.className='slide pot-moon-guide';code.id='moonCode';code.className='slide entry-slide entry-code-slide pot-moon-code';examples.id='moonExamples';examples.className='pot-moon-examples';examples.setAttribute('role','dialog');examples.setAttribute('aria-labelledby','moonExamplesTitle');examples.hidden=true;anchor.before(guide,code);
examples.innerHTML='<div class="pot-moon-examples-card"><header><h3 id="moonExamplesTitle">학생 코드 예시</h3><button type="button" data-examples-close aria-label="학생 코드 예시 닫기">×</button></header><div class="pot-moon-comparison">'+[['conditions','예시 ① 여러 개의 조건문'],['nested','예시 ② 중첩 조건문']].map(([file,title])=>'<section><h4>'+title+'</h4><div class="pot-moon-student-image" data-example="'+file+'"><img src="../assets/images/moon-student-'+file+'.JPG" alt="'+title+' 학생 코드 원본"></div></section>').join('')+'</div><div class="pot-moon-example-footer"><p class="pot-moon-question" hidden>반복되는 코드를 줄일 방법이 있을까요?</p><button type="button" data-examples-next>다음</button></div></div>';
const coordinates=Array.from({length:8},(_,i)=>({n:i+1,x:-200+20*(i+1),y:-100+20*(i+1)}));
guide.setAttribute('aria-label','가변저항 값에 따라 달 모양 및 위치 변경');
// Display spacing is expanded for observation; lesson coordinates stay in coordinates.
const guidePosition=n=>({x:50+110*n,y:210-55*n});
guide.innerHTML='<div class="pot-moon-task"><section><div class="pot-moon-task-heading"><h3>A0 센서값과 달의 변화</h3><p class="pot-moon-conversion"><span class="pot-moon-a0">A0 <b>0~1023</b></span><span aria-hidden="true">→</span><span class="pot-moon-shape-range"><b>1~8</b>로 변환</span><span aria-hidden="true">→</span><span class="pot-moon-shape-store"><b>모양</b> 변수에 저장</span></p></div><svg class="pot-moon-example" viewBox="0 0 480 270" role="img" aria-label="시작 기준점과 달의 실제 좌표"><defs><clipPath id="moonGuideSkyPatch"><rect x="296" y="54" width="44" height="43"/></clipPath><marker id="moonGuideArrowX" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#7dd3fc"/></marker><marker id="moonGuideArrowY" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#fda4af"/></marker></defs><image href="'+night+'" width="480" height="270"/><g data-moon-guide-demo-sky clip-path="url(#moonGuideSkyPatch)" hidden><image href="'+night+'" x="-43" width="480" height="270"/></g><circle data-guide-start-dot cx="50" cy="210" r="5" fill="#fff"/><text data-guide-start x="14" y="261" fill="#fff" font-size="24" font-weight="900">시작 (-200, -100)</text>'+coordinates.slice(0,3).map(o=>{const position=guidePosition(o.n);return '<image data-guide-moon="'+o.n+'" href="'+image(o.n)+'" x="'+(position.x-20)+'" y="'+(position.y-20)+'" width="40" height="40"/><text data-guide-moon-label="'+o.n+'" x="'+position.x+'" y="'+(position.y-30)+'" text-anchor="middle" fill="#fff" font-size="17" font-weight="900">달_'+o.n+' ('+o.x+', '+o.y+')</text>'}).join('')+'<g data-guide-arrows>'+coordinates.slice(0,3).map(o=>{const from=guidePosition(o.n-1),to=guidePosition(o.n),startX=from.x+(o.n>1?25:0);return '<g data-guide-move="'+o.n+'"><path data-guide-x d="M'+startX+' '+from.y+'H'+to.x+'" fill="none" stroke="#7dd3fc" stroke-width="4" marker-end="url(#moonGuideArrowX)"/><path data-guide-y d="M'+to.x+' '+from.y+'V'+(to.y+25)+'" fill="none" stroke="#fda4af" stroke-width="4" marker-end="url(#moonGuideArrowY)"/><text data-guide-x-label x="'+((startX+to.x)/2)+'" y="'+(from.y+17)+'" fill="#7dd3fc" text-anchor="middle" font-size="21" font-weight="900">X +20</text><text data-guide-y-label x="'+(to.x+18)+'" y="'+((from.y+to.y+25)/2+7)+'" fill="#fda4af" font-size="21" font-weight="900">Y +20</text></g>'}).join('')+'</g><g data-guide-origin style="display:none"><path data-origin-x fill="none" stroke="#7dd3fc" stroke-width="6" marker-end="url(#moonGuideArrowX)"/><path data-origin-y fill="none" stroke="#fda4af" stroke-width="6" marker-end="url(#moonGuideArrowY)"/><text data-origin-x-label x="95" y="194" fill="#7dd3fc" text-anchor="middle" font-size="22" font-weight="900"></text><text data-origin-y-label y="231" fill="#fda4af" font-size="22" font-weight="900"></text></g><g data-moon-demo-body hidden><image data-moon-demo-shape href="'+image(1)+'" x="-17" y="-17" width="34" height="34"/></g></svg><div class="pot-moon-observation"><div class="pot-moon-demo-task" hidden><div class="pot-moon-guide-dial" aria-hidden="true"></div><p>달 모양과 위치가 함께 바뀌도록<br>코드로 만들어 볼까요?</p><div class="pot-moon-demo-actions"><button type="button" data-moon-rule>시연 시작 →</button><button type="button" data-moon-hint>학생 코드 예시</button></div></div><button type="button" class="pot-moon-reveal" aria-expanded="false"><span data-guide-question></span><strong data-guide-answer hidden></strong></button></div></section><section><h3>달 모양과 좌표</h3><div class="pot-moon-coordinate-list">'+coordinates.map(o=>'<figure><img src="'+image(o.n)+'" alt="달_'+o.n+'"><figcaption><b>달_'+o.n+'</b><span>('+o.x+', '+o.y+')</span></figcaption></figure>').join('')+'</div></section></div>';
const demoTask=guide.querySelector('.pot-moon-demo-task'),demoDial=L.makeDial();
const demoNext=demoTask.querySelector('[data-moon-rule]');
const demoActor=guide.querySelector('[data-moon-demo-body]'),demoImage=demoActor.firstElementChild;
const originDot=guide.querySelector('[data-guide-start-dot]');
demoTask.querySelector('.pot-moon-guide-dial').append(demoDial.element);
let guideDemoFrame=0;
function paintGuideDemo(raw,started=true){
 demoDial.set(raw);
 const shape=started?Math.round(1+raw*7/1023):0;
 if(demoActor.dataset.shape===String(shape))return;
 const point=shape?coordinates[shape-1]:{x:-200,y:-100};
 demoActor.dataset.shape=shape;
 demoActor.style.transform='translate('+(240+point.x)+'px,'+(135-point.y)+'px)';
 demoImage.setAttribute('href',image(shape||1));
 guide.querySelectorAll('.pot-moon-coordinate-list figure').forEach((row,i)=>row.classList.toggle('current',i+1===shape));
}
function stopGuideDemo(){cancelAnimationFrame(guideDemoFrame);guideDemoFrame=0}
function startGuideDemo(){
 const startedAt=performance.now(),travel=4800;
 const tick=now=>{
  if(active!=='guide'||guidePhase!=='demo'||!guide.classList.contains('active')){guideDemoFrame=0;return}
  const elapsed=now-startedAt-600;
  if(elapsed>=0){
   const leg=(elapsed/travel)%2;
   paintGuideDemo(Math.round((leg<=1?leg:2-leg)*1023));
  }
  guideDemoFrame=requestAnimationFrame(tick);
 };
 guideDemoFrame=requestAnimationFrame(tick);
}
function nextGuideAction(){if(guidePhase==='coordinates')setGuidePhase('demo');else if(guidePhase==='demo')enterExamples();else if(guidePhase==='afterExamples')beginInquiry();}
demoNext.onclick=nextGuideAction;
demoTask.querySelector('[data-moon-hint]').onclick=()=>enterExamples();
const heading=DeviceConcept.heading(guide,{type:'아날로그 입력 장치',name:'달 모양과 위치 변경',subtitle:'과제 안내'});
heading.querySelector('.device-concept-meta span:last-child').hidden=true;
guide.append(examples);
L.frame(code,'달 모양과 위치 변경','달',1,'',{saveMenu:true});code.objectBar.element.querySelector('img').src=image(1);code.objectBar.element.querySelector('.ec-object-source').textContent='달 모양·위치 과제';new E.Save(code,{guided:true});code.querySelector('.entry-save-item').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({module:'potentiometer-moon',settings:state,scripts:controller.states.at(-1).scripts},null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='potentiometer-moon.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
let active=null,controller,guideStep=0,guideRevealed=false,guidePhase='coordinates';const checked=new Set();
const icon=(src,alt)=>'<img class="entry-led-icon" src="'+src+'" alt="'+alt+'">';
const setup=EntryCodingSetup.mount({kind:'pot-moon',projectState:state,start:{mode:'new',scene:1,addScene:false,removeDefault:true},title:'달 모양·위치 · 코딩 전 설정',search:'달',defaultId:2,variable:'모양',variables:['모양'],slider:false,before:guide,
 options:[{id:1,name:'날씨_밤',icon:icon(night,'날씨_밤')},{id:2,name:'달',icon:icon(image(1),'달')}],
 objectSelection:[{search:'날씨_밤'},{search:'날씨_밤',select:1},{search:'달'},{search:'달',select:2},{search:'달',confirm:true}],
 objectProperties:[{id:1,model:state.objects[0],image:night},{id:2,model:state.objects[1],initial:{x:-200,y:-100,size:100,direction:0},fields:[],image:image(1),width:60}],
 costumePreview(n){const im=new Image();im.src=image(n);im.alt='달_'+n;return im},costumeLabel:n=>'달_'+n,costumeSize:'200 × 201 내외',
 extraSteps:[{caption:'달_1~달_8 모양 확인',tab:'모양',render(ui){ui.listCostumes(ui.content,[1,2,3,4,5,6,7,8])}}],
 onRender({root,step,selected}){const added=step>=5||selected.includes(1);root.dataset.backgroundAdded=String(added);root.dataset.moonAdded=String(step>=5);root.querySelector('.entry-setup-canvas').style.background=added?'url("'+night+'") center/100% 100%':'';},
 onNext:enterGuide,onPrevious:()=>leaveVolume()});setup.root.id='moonSetup';
const originalGameButtons=[...q('#slideSidebarList').children].slice(-2);originalGameButtons.forEach((b,i)=>b.dataset.icon=i?'우주쓰레기게임':'우주쓰레기설정');
const buttons=[];for(const [label,key,action]of [['달 모양·위치 · 코딩 전 설정','달모양변화설정',enterSetup],['달 모양·위치 · 과제 안내','달모양변화과제안내',enterGuide],['달 모양·위치 · 과제 코드','달모양변화코드',()=>enterCode()]]){const b=document.createElement('button');b.className='slide-sidebar-item';b.dataset.icon=key;b.innerHTML='<span class="sidebar-page-no"></span><span>'+label+'</span>';b.onclick=action;originalGameButtons[0].before(b);buttons.push(b)}
function refresh(){lessonPages.refresh();q('#slides').textContent=lessonPages.counter(document.querySelector('main.wrap>.slide.active'));q('#prev').disabled=false;[...q('#slideSidebarList').children].forEach(b=>b.classList.toggle('active',b===buttons[['setup','guide','code'].indexOf(active)]));document.body.classList.toggle('entry-page',active!=='guide');document.body.classList.add('after-intro');}
function stop(){stopGuideDemo();controller?.stop();examples.hidden=true;}
function show(which){if(potGame.active)potGame.leave(3);L.concept.close();L.controllers.forEach(c=>c.stop());stop();active=which;const root={setup:setup.root,guide,code}[which];document.querySelectorAll('main.wrap>.slide').forEach(s=>s.classList.toggle('active',s===root));refresh();requestAnimationFrame(()=>controller.fit());}
function enterSetup(last=false){show('setup');setup.enter(last===true||setup.ready);refresh()}
const inquiry=[
 ['좌표의 규칙을 찾으려면 어디서 출발하면 좋을까요?','시작 기준점: (-200, -100)'],
 ['달_1: 시작점에서 X와 Y는 얼마나 변했나요?','X +20 · Y +20'],
 ['달_2: 각 방향으로 얼마나 더 이동했나요?','X +20 · Y +20'],
 ['달_3: 같은 변화가 반복되나요?','X +20 · Y +20'],
 ['시작점에서 달_1까지 X와 Y는 얼마나 변했나요?','X +20 · Y +20'],
 ['같은 시작점에서 달_2까지는 얼마나 변했나요?','X +40 · Y +40'],
 ['같은 시작점에서 달_3까지는 얼마나 변했나요?','X +60 · Y +60'],
 ['모양값 1·2·3과 변화량은 어떤 관계일까요?','20 × 1 = 20 · 20 × 2 = 40 · 20 × 3 = 60'],
 ['20, 40, 60을 모양값 1, 2, 3으로 나타내면?','변화량 = 20 × 모양값'],
 ['시작 X좌표 -200에 변화량을 더하면?','X = -200 + (20 × 모양값)'],
 ['시작 Y좌표 -100에 변화량을 더하면?','Y = -100 + (20 × 모양값)'],
 ['모양값 8을 대입해 달_8의 좌표를 검증해 볼까요?','X = -40 · Y = 60 ✓']
];
function renderGuide(){
 guide.dataset.guideStep=guideStep;guide.dataset.revealed=String(guideRevealed);
 const current=Math.min(guideStep,3),origin=Math.max(0,Math.min(3,guideStep-3)),focus=origin||current,rows=guide.querySelectorAll('.pot-moon-task .pot-moon-coordinate-list figure');
 rows.forEach((row,i)=>{row.classList.toggle('previous',i+1<focus);row.classList.toggle('current',i+1===(guideStep===inquiry.length-1?8:focus))});
 guide.querySelectorAll('[data-guide-moon-label]').forEach(label=>{const n=Number(label.dataset.guideMoonLabel);label.style.display=n<=current?'':'none'});
 guide.querySelectorAll('[data-guide-moon]').forEach(moon=>{const n=Number(moon.dataset.guideMoon);moon.style.display=n<=current?'':'none';moon.setAttribute('opacity',n===focus?'1':'.25')});
 guide.querySelectorAll('[data-guide-move]').forEach(move=>{move.style.display=Number(move.dataset.guideMove)<=current?'':'none'});
 guide.querySelector('[data-guide-arrows]').setAttribute('opacity',origin?'.14':'1');
 const originView=guide.querySelector('[data-guide-origin]');originView.style.display=origin?'':'none';guide.dataset.guideOrigin=origin;
 if(origin){const from=guidePosition(0),to=guidePosition(origin);originView.querySelector('[data-origin-x]').setAttribute('d','M'+from.x+' '+from.y+'H'+to.x);originView.querySelector('[data-origin-y]').setAttribute('d','M'+to.x+' '+from.y+'V'+(to.y+25));originView.querySelector('[data-origin-x-label]').textContent='X +'+20*origin;const y=originView.querySelector('[data-origin-y-label]');y.textContent='Y +'+20*origin;y.setAttribute('x',to.x+18);}
 const axisText=(element,text,formula=false)=>{element.replaceChildren(...text.split(formula?/(X[^XY·]*|Y[^XY·]*)/g:/([XY])/g).filter(Boolean).map(part=>{if(!/^[XY]/.test(part))return document.createTextNode(part);const span=document.createElement('span');span.className=part[0]==='X'?'pot-moon-axis-x':'pot-moon-axis-y';span.textContent=part;return span}))};
 const button=guide.querySelector('.pot-moon-reveal');button.setAttribute('aria-expanded',String(guideRevealed));axisText(button.querySelector('[data-guide-question]'),inquiry[guideStep][0]);const answer=button.querySelector('[data-guide-answer]');answer.classList.toggle('pot-moon-products',guideStep===7);if(guideStep===7){answer.replaceChildren(...[1,2,3].map(n=>{const cell=document.createElement('span'),label=document.createElement('small'),formula=document.createElement('b');label.textContent='모양값 '+n;formula.textContent='20 × '+n+' = '+(20*n);cell.append(label,formula);return cell}))}else axisText(answer,inquiry[guideStep][1],true);answer.hidden=!guideRevealed;
}
guide.querySelector('.pot-moon-reveal').onclick=()=>{
 guideRevealed=true;renderGuide()
};
function setGuidePhase(phase){
 const wasOpen=!examples.hidden;
 stopGuideDemo();
 guidePhase=phase;guide.dataset.guidePhase=phase;
 const popup=phase==='examples',introductory=phase!=='inquiry';
 guide.querySelector('.pot-moon-task').inert=popup;
 examples.hidden=!popup;examples.querySelector('.pot-moon-question').hidden=!popup;
 examples.querySelector('[data-examples-next]').textContent='닫기';
 demoTask.hidden=!introductory;
 demoActor.toggleAttribute('hidden',!introductory);
 guide.querySelector('[data-moon-guide-demo-sky]').toggleAttribute('hidden',!introductory);
 guide.querySelector('.pot-moon-reveal').hidden=introductory;
 originDot.setAttribute('cx',introductory?40:50);
 originDot.setAttribute('cy',introductory?235:210);
 if(phase==='coordinates'){guideStep=0;guideRevealed=false;renderGuide();demoNext.textContent='시연 시작 →';delete demoActor.dataset.shape;paintGuideDemo(0,false);}
 if(phase==='demo'){demoNext.textContent='학생 코드 예시 →';startGuideDemo();}
 if(phase==='afterExamples')demoNext.textContent='규칙 찾기 →';
 if(!introductory)renderGuide();
 if(popup&&!wasOpen)examples.querySelector('[data-examples-next]').focus({preventScroll:true});
 if(!popup&&wasOpen)(introductory?demoNext:guide.querySelector('.pot-moon-reveal')).focus({preventScroll:true});
}
function enterGuide(last=false){show('guide');guideStep=last===true?inquiry.length-1:0;guideRevealed=last===true;setGuidePhase(last===true?'inquiry':'coordinates')}
function beginInquiry(){guideStep=0;guideRevealed=false;setGuidePhase('inquiry');}
function enterExamples(){if(active!=='guide')enterGuide();setGuidePhase('examples')}
examples.querySelector('[data-examples-close]').onclick=()=>setGuidePhase('afterExamples');
examples.querySelector('[data-examples-next]').onclick=()=>advance();
function enterCode(last=false){show('code');if(last===true)controller.activate(true);refresh()}
function leaveVolume(){stop();active=null;L.show(3)}
const t=text=>({text}),n=(id,value,kind='number')=>({slot:{id,value:{kind,value}}}),b=(id,category,parts,type='command',branches)=>({id,category,parts,type,...(branches?{branches}:{})}),report=(id,category,parts)=>b(id,category,parts,'reporter');
const scripts=[{id:'moon-main',blocks:[]}],states=[];
const find=id=>{let target;E.walk(scripts,node=>{if(node.id===id)target=node});return target};
function save(current){states.push({scripts:E.clone(scripts),current})}
function add(parent,block){(typeof parent==='string'?find(parent).branches[0]:parent).push(block);save(block.id)}
function nest(parent,slot,block){find(parent).parts.find(p=>p.slot?.id===slot).slot.value={kind:'block',block};save(block.id)}
save(null);const first=E.startBlocks();first[0].id='moon-start';first[1].id='moon-pin';first[1].run='pin';add(scripts[0].blocks,first[0]);add(scripts[0].blocks,first[1]);states.at(-1).checkpoint='pin';
add(scripts[0].blocks,b('moon-loop','flow',[t('계속 반복하기')],'c',[[]]));
add('moon-loop',b('moon-set','data',[n('variable','모양','dropdown'),t('을'),n('value',0),t('(으)로 정하기')]));
nest('moon-set','value',report('moon-map','hardware',[t('아날로그'),n('pin','A0','dropdown'),t('번 센서값의 범위를'),n('low',0),t('~'),n('high',1023),t('에서'),n('outLow',1),t('~'),n('outHigh',8),t('로 바꾼 값')]));
add('moon-loop',b('moon-shape','looks',[n('shape','달_1','dropdown'),t('모양으로 바꾸기')]));
const shape=id=>report(id,'data',[n('variable','모양','dropdown'),t('값')]);nest('moon-shape','shape',shape('moon-shape-value'));
add('moon-loop',b('moon-move','motion',[t('x:'),n('x',0),t('y:'),n('y',0),t('위치로 이동하기')]));
nest('moon-move','x',report('moon-x-sum','calculation',[n('left',-200),t('+'),n('right',0)]));nest('moon-x-sum','right',report('moon-x-product','calculation',[n('left',20),t('×'),n('right',0)]));nest('moon-x-product','right',shape('moon-x-value'));
const yCopy=E.CodeReuse.clone(E.CodeReuse.capture(scripts,'moon-x-sum','moon'),null,'moon-y');
Object.assign(states.at(-1),{current:'moon-x-value',progression:'exact',reuse:{demonstrate:true,object:'moon',source:'moon-x-sum',template:yCopy,target:{block:'moon-move',slot:'y'}},guide:'전체 X 수식의 복제 과정을 살펴보세요.'});
scripts.splice(0,scripts.length,...E.CodeReuse.insert(scripts,yCopy,{block:'moon-move',slot:'y'}));save(yCopy[0].blocks[0].id);states.at(-1).progression='exact';
find(yCopy[0].blocks[0].id).parts.find(part=>part.slot?.id==='left').slot.value.value=-100;save(yCopy[0].blocks[0].id+':left');states.at(-1).demonstrateValue=true;
E.walk(states.at(-1).scripts,node=>{if(node.id==='moon-loop')node.run='moon'});
const results={pin:EntryPin13.result(()=>checked.add('pin')),moon:{policy:'continuous',preserveCode:true,submitGuide:true,inside:'.entry-top-actions',view(){const el=document.createElement('div');el.className='pot-run pot-moon-result';el.innerHTML='<section class="pot-moon-input"><div data-dial></div><label><span>가변저항 A0 <b data-raw>0</b></span><input type="range" min="0" max="1023" value="0" aria-label="달 가변저항 A0"><span>모양 <b data-shape>1</b></span></label></section><section class="pot-moon-output"><svg class="pot-moon-scene" viewBox="0 0 480 270" role="img" aria-label="날씨_밤 배경과 달"><image href="'+night+'" width="480" height="270"/><image data-moon href="'+image(1)+'" width="60" height="60"/></svg><div class="pot-moon-readouts"><span>모양 <b data-shape>1</b></span><span>달_<b data-costume>1</b></span><span>X <b data-x>-180</b></span><span>Y <b data-y>-80</b></span></div></section>';el.dial=L.makeDial();el.querySelector('[data-dial]').append(el.dial.element);return el},run({host,interval,cleanup}){checked.add('moon');lessonUI.completeResult(code);const el=host.firstElementChild,range=el.querySelector('input'),moon=el.querySelector('[data-moon]');let raw=0,direction=1,last=performance.now(),manualUntil=0;const paint=()=>{const shape=Math.round(1+raw*7/1023),costume=shape,x=-200+20*shape,y=-100+20*shape;state.variables.모양=shape;Object.assign(el.dataset,{raw,shape,costume,x,y});range.value=raw;el.querySelector('[data-raw]').textContent=Math.round(raw);el.querySelectorAll('[data-shape]').forEach(value=>value.textContent=shape);el.querySelector('[data-costume]').textContent=costume;el.querySelector('[data-x]').textContent=Number(x.toFixed(1));el.querySelector('[data-y]').textContent=Number(y.toFixed(1));moon.setAttribute('href',image(costume));moon.setAttribute('aria-label','달_'+costume);moon.setAttribute('x',240+x-30);moon.setAttribute('y',135-y-30);el.dial.set(raw)};const input=()=>{raw=+range.value;manualUntil=performance.now()+1600;paint()};range.addEventListener('input',input);cleanup(()=>range.removeEventListener('input',input));el.dial.bind(delta=>{raw=Math.max(0,Math.min(1023,raw+delta));manualUntil=performance.now()+1600;paint()},cleanup);interval(()=>{const now=performance.now(),dt=now-last;last=now;if(now<manualUntil)return;raw+=direction*dt*1023/5000;if(raw>=1023){raw=1023;direction=-1}else if(raw<=0){raw=0;direction=1}paint()},40);paint()}}};
controller=new E.Controller({root:code,program:code.querySelector('.entry-program'),states,results,assetBase:'../assets/images/',writing:'direct'});

function updateBar(){const pin=controller.renderer.blocks.get('moon-pin'),loop=controller.renderer.blocks.get('moon-loop');if(pin&&loop&&code.offsetWidth){const bounds=code.getBoundingClientRect(),scale=bounds.width/code.offsetWidth,left=(pin.getBoundingClientRect().right-bounds.left)/scale+12;results.moon.placement={below:'.ec-script',gap:18,left,right:18,width:'calc(100% - '+(left+18)+'px)'};}let key;E.walk(controller.states[controller.index].scripts,node=>{if(node.run)key=node.run});code.objectBar.update('달',new Set(['달']),key);code.objectBar.run.onclick=()=>{if(key)controller.execution.toggleResult(key)}}
code.querySelector('.entry-program').addEventListener('entry:state',updateBar);updateBar();
function advance(){if(active==='setup'){setup.next();refresh();return}if(active==='guide'){
 if(guidePhase==='examples'){setGuidePhase('afterExamples');return}
 if(guidePhase!=='inquiry'){nextGuideAction();return}
 if(!guideRevealed)guideRevealed=true;
 else if(guideStep<inquiry.length-1){guideStep++;guideRevealed=false}
 else{enterCode();return}
 renderGuide();refresh();return;
}if(controller.busy)return;if(!controller.execution.overlay.hidden){controller.stop();refresh();return}const current=controller.states[controller.index];if(current.checkpoint&&!checked.has(current.checkpoint)){controller.execution.open(current.checkpoint);return}if(controller.index===controller.states.length-1){if(!checked.has('moon'))controller.execution.open('moon');else{stop();active=null;potGame.enterSetup()}return}controller.next();refresh()}
function previous(){if(active==='setup'){setup.prev();refresh();return}if(active==='guide'){
 if(guidePhase==='coordinates'){enterSetup(true);return}
 if(guidePhase==='demo'){setGuidePhase('coordinates');return}
 if(guidePhase==='examples'){setGuidePhase('demo');return}
 if(guidePhase==='afterExamples'){setGuidePhase('examples');return}
 if(guideRevealed)guideRevealed=false;
 else if(guideStep>0){guideStep--;guideRevealed=true}
 else{setGuidePhase('afterExamples');return}
 renderGuide();refresh();return;
}if(!controller.execution.overlay.hidden){controller.stop();return}if(!controller.prev())enterGuide(true);if(controller.index<2)checked.delete('pin');if(controller.index<controller.states.length-1)checked.delete('moon');refresh()}
code.querySelector('.entry-complete-btn').onclick=()=>{stop();active=null;potGame.enterSetup()};
q('#next').addEventListener('click',e=>{if(active){e.stopImmediatePropagation();advance()}},true);q('#prev').addEventListener('click',e=>{if(active){e.stopImmediatePropagation();previous()}},true);document.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'&&active==='guide'&&!examples.hidden){e.preventDefault();e.stopImmediatePropagation();setGuidePhase('afterExamples');return}const d=lessonUI.direction(e);if(d){e.preventDefault();e.stopImmediatePropagation();d>0?advance():previous()}},true);
q('#slideSidebarList').addEventListener('click',e=>{if(!buttons.includes(e.target.closest('button'))){active=null;stop()}},true);window.addEventListener('pagehide',stop);window.addEventListener('resize',()=>{if(active==='code')controller.fit()});
window.potMoon={setup,state,controller,enterSetup,enterGuide,enterExamples,enterCode,get active(){return active}};lessonPages.refresh();
})();
