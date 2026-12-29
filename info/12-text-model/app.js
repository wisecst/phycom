const $=id=>document.getElementById(id);
document.querySelectorAll('[data-asset]').forEach(e=>{e.src=ASSETS[e.dataset.asset]});
const slides=[...document.querySelectorAll('.slide')],nav=$('navlist');let page=0;let overlayTrigger=null;let frameQueued=false;let guidedReady=false;
slides.forEach((s,i)=>{const b=document.createElement('button');b.innerHTML='<span class="num">'+(i+1)+'</span>';b.append(document.createTextNode(s.dataset.title));b.onclick=()=>go(i);nav.append(b);const shortcut=b.cloneNode(true);shortcut.onclick=()=>go(i);shortcut.dataset.shortcut=String(i);$('shortcutList').append(shortcut)});
function fitFrame(){const width=window.innerWidth,height=window.innerHeight;const scale=Math.min(width/1600,height/900);document.documentElement.style.setProperty('--frame-scale',scale);document.documentElement.style.setProperty('--frame-height',900*scale+'px');fitSlide()}
function fitSlide(){const slide=slides[page];if(!slide||slide.hidden)return;const available=$('stage').clientHeight-40;const natural=slide.offsetHeight;const scale=Math.min(1,available/Math.max(1,natural));slide.style.setProperty('--slide-scale',scale);}
function queueFit(){if(frameQueued)return;frameQueued=true;requestAnimationFrame(()=>{frameQueued=false;fitFrame()})}
function setShortcut(on){$('shortcutPanel').hidden=!on;$('shortcut').setAttribute('aria-expanded',String(on));if(on)($('shortcutList').querySelector('[aria-current]')||$('shortcutList').querySelector('button'))?.focus({preventScroll:true})}
function go(i){setShortcut(false);if(!$("videoOverlay").hidden)closeVideo();page=Math.min(slides.length-1,Math.max(0,i));slides.forEach((s,j)=>s.hidden=j!==page);[...nav.children].forEach((b,j)=>{if(j===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});[...$('shortcutList').children].forEach((b,j)=>{if(j===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});$('count').textContent=(page+1)+' / '+slides.length;$('prev').disabled=page===0;$('next').disabled=page===slides.length-1;$('progress').style.width=100*(page+1)/slides.length+'%';$('menu').classList.remove('open');$('menuBtn').setAttribute('aria-expanded','false');history.replaceState(null,'','#'+(page+1));fitFrame();queueFit();if(guidedReady)renderGuided()}
$('home').onclick=()=>location.assign($('home').dataset.home);$('prev').onclick=()=>retreat();$('next').onclick=()=>advance();$('shortcut').onclick=()=>setShortcut($('shortcutPanel').hidden);$('menuBtn').onclick=()=>{$('menu').classList.toggle('open');$('menuBtn').setAttribute('aria-expanded',$('menu').classList.contains('open'))};
function setPresentation(on){document.querySelector('.shell').classList.toggle('presentation',on);$('fs').setAttribute('aria-pressed',String(on));$('fs').setAttribute('aria-label',on?'전체화면 종료':'전체화면 / 프리젠터');$('fs').title=on?'전체화면 종료':'전체화면 / 프리젠터';setShortcut(false);queueFit()}
$('fs').onclick=async()=>{if(document.fullscreenElement){try{await document.exitFullscreen()}catch{setPresentation(false)}}else if(document.querySelector('.shell').classList.contains('presentation'))setPresentation(false);else{try{if(!document.documentElement.requestFullscreen)throw Error('fullscreen not supported');await document.documentElement.requestFullscreen();setPresentation(true)}catch{setPresentation(true)}}};document.addEventListener('fullscreenchange',()=>setPresentation(Boolean(document.fullscreenElement)));
document.addEventListener('click',e=>{if(!$('shortcutPanel').hidden&&!e.target.closest('#shortcutPanel,#shortcut'))setShortcut(false)},true);
document.addEventListener('keydown',e=>{if(!$('videoOverlay').hidden){if(e.key==='Escape')closeVideo();return}if(!$('imageOverlay').hidden){if(e.key==='Escape')closeOverlay();return}if(e.key==='Escape'&&!$('shortcutPanel').hidden){e.preventDefault();setShortcut(false);$('shortcut').focus();return}if(e.key==='Escape'&&!document.fullscreenElement&&document.querySelector('.shell').classList.contains('presentation')){setPresentation(false);return}if(e.target.closest('input,textarea,select,[contenteditable]')||e.altKey||e.ctrlKey||e.metaKey)return;const direction=['ArrowRight','ArrowLeft','PageDown','PageUp','Home','End'];if(direction.includes(e.key)){e.preventDefault();if(e.key==='Home')go(0);else if(e.key==='End')go(slides.length-1);else if(['ArrowRight','PageDown'].includes(e.key))advance();else retreat();return}if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();advance()}});
go((Number(location.hash.slice(1))||1)-1);window.addEventListener('hashchange',()=>{const requested=(Number(location.hash.slice(1))||1)-1;if(requested!==page)go(requested)});
function face(target,state){
 let happy=state==='선플',sad=state==='악플';
 target.innerHTML='<svg viewBox="0 0 240 220" role="img" aria-label="'+(happy?'웃는 얼굴':sad?'속상한 얼굴':'기본 얼굴')+'"><circle cx="46" cy="113" r="16" fill="#f2cf91"/><circle cx="194" cy="113" r="16" fill="#f2cf91"/><ellipse cx="120" cy="119" rx="77" ry="87" fill="#ffe1ad"/><path fill="#24303a" d="'+(happy?'M45 107L40 63 62 70 68 32 89 52 115 18 132 49 167 28 170 65 197 49 196 108 171 78 146 93 120 69 86 91Z':sad?'M44 104L42 55 64 43 70 25 96 39 111 17 128 38 148 20 161 44 185 31 198 60 195 105 162 76 124 65 85 92Z':'M43 108Q39 36 115 29Q196 29 198 108L166 75 137 85 106 65 79 94 62 117Z')+'"/><g fill="none" stroke="#273d49" stroke-width="5" stroke-linecap="round">'+(happy?'<path d="M79 116q14-17 28 0M133 116q14-17 28 0"/>':sad?'<path d="M76 105l29 9M135 114l29-9M80 129l16-13M160 129l-16-13"/>':'<circle cx="93" cy="116" r="9" fill="#273d49"/><circle cx="147" cy="116" r="9" fill="#273d49"/>')+'<path d="M120 125l-5 20 11 1"/>'+(happy?'<path d="M91 161q29 35 58 0" fill="#fff"/>':sad?'<path d="M94 177q26-22 52 0"/>':'<path d="M96 168q24 8 48 0"/>')+'</g></svg>';
}
document.querySelectorAll('[data-face]').forEach(e=>face(e,'neutral'));
const demoModel=train(initial);
function demo(){let v=$('demoInput').value.trim();if(!v){$('demoLabel').textContent='댓글을 입력해 주세요.';return}let p=classify(demoModel,v);face($('demoFace'),p.label);$('demoLabel').textContent=p.label;$('demoSpeech').textContent=p.label==='선플'?'힘이 나는 한마디 감사합니다.':p.label==='악플'?'좋은 말로 매너를 지켜주세요!':'의미를 정확히 판단하기 어려워요.';$('demoTrace').textContent=p.label==='판단 보류'?'댓글감별 → 판단 보류 (사람의 검토 필요)':'댓글감별 → '+p.label+' 신호 → 표정 및 안내 문장'}
$('demoRun').onclick=demo;$('demoInput').addEventListener('keydown',e=>{if(e.key==='Enter')demo()});document.querySelectorAll('.exampleDemo').forEach(b=>b.onclick=()=>{$('demoInput').value=b.dataset.val;demo()});$('again').onclick=()=>{$('demoInput').value='';face($('demoFace'),'neutral');$('demoSpeech').textContent='블로그를 둘러본 소감을 남겨 주세요!';$('demoLabel').textContent='분류 결과가 여기에 표시됩니다.';$('demoTrace').textContent='댓글감별 → 분류 결과에 따른 신호 → 표정·음성';$('demoInput').focus()};$('ttsDemo').onclick=()=>{if(!('speechSynthesis'in window)){$('demoTrace').textContent='이 브라우저에서는 음성 읽기를 지원하지 않습니다.';return}const u=new SpeechSynthesisUtterance($('demoSpeech').textContent);u.lang='ko-KR';speechSynthesis.cancel();speechSynthesis.speak(u)};
let model=null;let extraClassId=0;function classCards(){return [...$('extraClasses').querySelectorAll('.class-card')]}function classNames(){return [$('class0').value.trim(),$('class1').value.trim(),...classCards().map(c=>c.querySelector('input').value.trim())]}function rows(){return [splitRows($('data0').value),splitRows($('data1').value),...classCards().map(c=>splitRows(c.querySelector('textarea').value))]}function status(s,error=false){$('trainStatus').textContent=s;$('trainStatus').classList.toggle('error',error)}function clearTest(){$('modelScorePanel').hidden=true;$('testSamples').hidden=!model;$('testLabel').textContent=model?'학습 후 테스트 결과 확인':'모델을 먼저 학습해 주세요.';['pos','neg'].forEach(k=>{$(k+'Score').textContent='0%';$(k+'Bar').style.width='0%'});$('extraScores').replaceChildren();$('matched').textContent='유사도는 학습 예시와의 비교 점수로, 정답일 확률이 아닙니다.'}function dirty(){const r=rows();r.forEach((v,i)=>{if(i<2)$('cnt'+i).textContent='('+v.length+'개)';else classCards()[i-2].querySelector('strong').textContent='('+v.length+'개)'});model=null;$('test').disabled=true;$('testInput').disabled=true;$('applyModel').disabled=true;$('train').disabled=r.some(v=>v.length<5)||!$('modelName').value.trim()||classNames().some(n=>!n);clearTest();for(let i=0;i<2;i++){const btn=$('editData'+i);btn.classList.toggle('has-data',r[i].length>0);btn.textContent=r[i].length? r[i].join(', ').slice(0,45)+'… ('+r[i].length+'개) · 수정하기':'클릭해서 데이터를 입력해 주세요.';$('copy'+i).hidden=!r[i].length}status($('train').disabled?'데이터를 먼저 입력해 주세요.':'데이터를 확인하고 학습하기를 누르세요.')}
function reset(){$('extraClasses').replaceChildren();$('modelName').value='댓글감별';$('class0').value='선플';$('class1').value='악플';$('posLabel').textContent='선플 유사도';$('negLabel').textContent='악플 유사도';initial.forEach((r,i)=>$('data'+i).value=r.join(', '));dirty()}
function emptyModel(){$('modelName').value='';$('class0').value='클래스 1';$('class1').value='클래스 2';$('data0').value='';$('data1').value='';$('extraClasses').replaceChildren();$('testInput').value='';dirty()}
let dataDialogIndex=0;
function openDataDialog(i){dataDialogIndex=i;$('modelDataTitle').textContent=$('class'+i).value+' 데이터 입력';$('modelDataInput').value=$('data'+i).value;$('modelDataDialog').hidden=false;queueFit()}
$('modelDataClose').onclick=()=>{$('modelDataDialog').hidden=true};
$('modelDataExample').onclick=()=>{$('modelDataInput').value=initial[dataDialogIndex].join(', ')};
$('modelDataConfirm').onclick=()=>{$('data'+dataDialogIndex).value=$('modelDataInput').value;$('modelDataDialog').hidden=true;dirty()};
for(let i=0;i<2;i++)$('editData'+i).onclick=()=>openDataDialog(i);
emptyModel();['class0','class1','modelName'].forEach(id=>$(id).addEventListener('input',()=>{$('posLabel').textContent=$('class0').value+' 유사도';$('negLabel').textContent=$('class1').value+' 유사도';dirty()}));$('emptyData').onclick=()=>{$('data0').value='';$('data1').value='';classCards().forEach(c=>c.querySelector('textarea').value='');dirty()};for(let n=0;n<2;n++)$('clear'+n).onclick=()=>{$('data'+n).value='';dirty()};['data0','data1'].forEach(id=>$(id).addEventListener('input',dirty));$('resetData').onclick=reset;
$('train').onclick=()=>{try{if(!$('modelName').value.trim()||classNames().some(n=>!n)||new Set(classNames()).size!==classNames().length)throw Error('모델 이름과 서로 다른 클래스 이름을 입력하세요.');model=train(rows());$('test').disabled=false;$('testInput').disabled=false;$('applyModel').disabled=false;clearTest();status('학습 완료! 새로운 댓글을 입력하고 분류를 테스트하세요.')}catch(e){status(e.message,true)}};
function test(){if(!model)return;const t=$('testInput').value.trim();if(!t){status('테스트할 댓글을 입력해 주세요.',true);return}let r=classify(model,t);$('modelScorePanel').hidden=false;$('testLabel').textContent='예측 결과: '+(r.label==='판단 보류'?r.label:classNames()[r.winner]);['pos','neg'].forEach((k,i)=>{let v=Math.round(r.scores[i]*100);$(k+'Score').textContent=v+'%';$(k+'Bar').style.width=v+'%'});$('extraScores').replaceChildren();r.scores.slice(2).forEach((score,i)=>{const row=document.createElement('div');row.className='score-label';const n=document.createElement('span');n.textContent=classNames()[i+2]+' 유사도';const pct=document.createElement('span');pct.textContent=Math.round(score*100)+'%';row.append(n,pct);const bar=document.createElement('div');bar.className='bar';const fill=document.createElement('span');fill.style.width=Math.round(score*100)+'%';bar.append(fill);$('extraScores').append(row,bar)});$('matched').textContent='가장 비슷한 예시: '+r.matches.map((v,i)=>classNames()[i]+' “'+v.text+'”').join(' / ');status('테스트 완료. 결과가 예상과 다르면 학습 데이터를 보완하세요.')}
$('test').onclick=test;$('testInput').addEventListener('keydown',e=>{if(e.key==='Enter')test()});
document.querySelectorAll('.sample').forEach(b=>b.onclick=()=>{$('testInput').value=b.dataset.val;if(model)test()});for(let i=0;i<2;i++)$('copy'+i).onclick=async()=>{const text=rows()[i].join(', ');try{await navigator.clipboard.writeText(text);status(classNames()[i]+' 데이터를 복사했습니다. 엔트리에 붙여 넣으세요.')}catch{$('data'+i).focus();$('data'+i).select();status('선택한 내용을 Ctrl+C 또는 Command+C로 복사하세요.')}};
document.querySelectorAll('.check input').forEach(x=>x.onchange=()=>{$('checkCount').textContent=document.querySelectorAll('.check input:checked').length+' / 4 확인'});
const answers=[0,1],feedback=['클래스가 정해진 데이터로 모델을 학습하는 방법이 지도학습입니다.','예측 오류를 확인하고 학습 자료와 분류 기준을 개선해야 합니다.'];document.querySelectorAll('.quiz').forEach(q=>{let index=Number(q.dataset.quiz);q.querySelectorAll('button').forEach(b=>b.onclick=()=>{q.querySelectorAll('button').forEach(x=>x.classList.remove('correct','wrong'));let ok=Number(b.dataset.choice)===answers[index];b.classList.add(ok?'correct':'wrong');$('q'+index).textContent=ok?'정답! '+feedback[index]:'다시 생각해 보세요. '+feedback[index]})});

let videoTrigger=null;const videos={intro:{src:'videos/jangyeongsil-ai.mp4',title:'드라마 《스타트업》 속 장영실 AI',source:'출처: 원본 수업 PPT 수록 영상 (디글) · 3분 18초'},demo:{src:'videos/entry-demo.mp4',title:'실제 엔트리 완성 작품 시연',source:'출처: 원본 수업 PPT 수록 화면 녹화 · 28초'}};
function openVideo(key,trigger){const v=videos[key];if(!v)return;videoTrigger=trigger;$('videoTitle').textContent=v.title;$('videoOverlay').hidden=false;const p=$('lessonVideo'),frame=$('lessonEmbed');const embed=trigger?.dataset.embed;if(embed==='17dedlE87WU'){p.hidden=true;frame.hidden=false;frame.src='https://www.youtube.com/embed/'+embed+'?autoplay=1&rel=0&playsinline=1';$('videoSource').textContent='출처: 디글(Diggle) 공식 YouTube 공개 영상';}else{frame.hidden=true;frame.removeAttribute('src');p.hidden=false;p.src=v.src;p.load();p.play().catch(()=>{});$('videoSource').textContent=v.source;}$('videoClose').focus();}
function closeVideo(){const p=$('lessonVideo'),frame=$('lessonEmbed');p.pause();p.removeAttribute('src');p.load();frame.removeAttribute('src');frame.hidden=true;p.hidden=false;$('videoOverlay').hidden=true;if(videoTrigger)videoTrigger.focus();}
document.querySelectorAll('[data-video]').forEach(b=>b.onclick=()=>openVideo(b.dataset.video,b));$('videoClose').onclick=closeVideo;$('videoOverlay').addEventListener('click',e=>{if(e.target===$('videoOverlay'))closeVideo()});
function openOverlay(src,alt,trigger){overlayTrigger=trigger;$('overlayImg').src=src;$('overlayImg').alt=alt;$('overlayTitle').textContent=alt||'이미지 확대';$('imageOverlay').hidden=false;$('overlayClose').focus()}
function closeOverlay(){$('imageOverlay').hidden=true;if(overlayTrigger)overlayTrigger.focus()}
$('modelHelpBtn').onclick=()=>openOverlay(ASSETS.modelUI,'원본 엔트리 모델 학습 화면',$('modelHelpBtn'));
$('overlayClose').onclick=closeOverlay;$('imageOverlay').addEventListener('click',e=>{if(e.target===$('imageOverlay'))closeOverlay()});
document.querySelectorAll('.code img,.objectcard img,.art[data-asset]').forEach(img=>{img.classList.add('enlarge');img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label',img.alt+' 확대');img.addEventListener('click',()=>openOverlay(img.src,img.alt,img));img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openOverlay(img.src,img.alt,img)}})});
window.addEventListener('resize',queueFit);document.fonts.ready.then(queueFit);document.querySelectorAll('img').forEach(img=>img.addEventListener('load',queueFit));const observer=new ResizeObserver(queueFit);slides.forEach(s=>observer.observe(s));observer.observe($('stage'));queueFit();

/* Entry-style guided practice; local model and rendering, not an official Entry runtime. */
const originalParts={
 head:{name:'얼굴모양',w:220,h:185,options:[['얼굴모양_01','part_head']]},
 hair:{name:'머리(남)',w:188,h:154,options:[['머리(남)_01','part_hair0'],['짧은머리_04','hairBad'],['짧은머리_10','hairGood']]},
 nose:{name:'코',w:20,h:35,options:[['코_01','part_nose0'],['코_03','noseGood'],['코_10','noseBad']]},
 mouth:{name:'입',w:46,h:19,options:[['입_01','part_mouth0'],['입_03','mouthGood'],['입_05','mouthBad']]},
 eyes:{name:'눈',w:94,h:22,options:[['눈_01','part_eyes0'],['눈_03','eyesGood'],['눈_12','eyesBad']]},
 again:{name:'다시하기 버튼',w:109,h:42,options:[['다시하기','again']]}
};
const shapes={
 hairGood:'<path fill="#272322" d="M8 91 4 42 19 49 22 12 39 37 55 1 67 35 88 5 101 37 118 15 130 46 146 33 145 90 126 69 110 64 88 77 65 66 49 75 32 66z"/>',
 hairBad:'<path fill="#272322" d="M5 92Q-1 17 64 9L67 25 77 3 90 24 99 7 106 29Q150 39 145 96L127 74 115 64 102 78 95 62 82 77 65 61 50 77 40 61 26 72z"/>',
 noseGood:'<ellipse cx="75" cy="53" rx="33" ry="27" fill="#e52938"/><ellipse cx="63" cy="43" rx="9" ry="6" fill="#ff9d9e"/>',
 noseBad:'<path fill="none" stroke="#242424" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M85 7Q53 37 52 56L92 74"/>',
 mouthGood:'<path fill="#fff" stroke="#242424" stroke-width="7" d="M15 25Q75 98 135 25Q75 42 15 25z"/><path d="M40 64Q75 41 110 64" fill="none" stroke="#e14b48" stroke-width="11"/>',
 mouthBad:'<path fill="none" stroke="#242424" stroke-width="10" stroke-linecap="round" d="M19 72Q75 19 131 72"/>',
 eyesGood:'<g fill="none" stroke="#242424" stroke-width="8" stroke-linecap="round"><path d="M10 63Q32 18 55 63M95 63Q117 18 140 63"/></g>',
 eyesBad:'<g fill="none" stroke="#242424" stroke-width="9" stroke-linecap="round"><path d="M13 30 56 62 13 84M137 30 94 62 137 84"/></g>',
 again:'<rect x="2" y="3" width="146" height="94" rx="13" fill="#fff294"/><text x="75" y="62" text-anchor="middle" font-family="LessonKorean,sans-serif" font-size="35" font-weight="bold" fill="#5bb843">다시하기</text>'
};
function shapeArt(key){if(ASSETS[key]){const im=document.createElement('img');im.src=ASSETS[key];im.alt='';return im}if(key&&key.startsWith('data:image/')){const im=document.createElement('img');im.src=key;im.alt='';return im}const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','0 0 150 100');el.innerHTML=shapes[key]||shapes.noseBad;return el}
let objectId=0,objects=[],selectedObj=null,objectRunning=false,chooserMode='add',customShapes={},librarySelected=new Set(),libraryCategory='all',libraryGuided=false,objectHistory=[];
const defaults={head:[-140,40],hair:[5,57],nose:[150,40],mouth:[-112,-66],eyes:[102,-70],again:[178,-100]};
const assembled={head:[-7,-22],hair:[-7,36],nose:[-8,-40],mouth:[-8,-79],eyes:[-8,-6],again:[169,-101]};
function addObject(type,xy=defaults[type]){const p=originalParts[type];const o={id:++objectId,type,name:p.name,x:xy[0],y:xy[1],size:100,angle:0,option:p.options[0][1],optionName:p.options[0][0]};objects.push(o);selectedObj=o.id;return o}
function objSelected(){return objects.find(o=>o.id===selectedObj)||objects[0]}
function initialObjects(){objectHistory=[];objects=[];objectRunning=false;selectedObj=null;closeObjectChooser();renderObjects()}
function arrange(){objectHistory=[];closeObjectChooser();Object.keys(originalParts).filter(k=>!objects.some(o=>o.type===k)).forEach(k=>addObject(k,assembled[k]));objects.forEach(o=>{[o.x,o.y]=assembled[o.type];o.size=100;o.angle=0});selectedObj=objects.find(o=>o.type==='hair')?.id||objects[0].id;renderObjects()}
function setObj(o){selectedObj=o.id;renderObjects()}
function drawStage(){const stage=$('objectStage');stage.replaceChildren();for(const o of objects){const p=originalParts[o.type];const el=document.createElement('div');el.className='entry-obj'+(o.id===selectedObj&&!objectRunning?' selected':'');el.dataset.objectId=o.id;el.setAttribute('role','button');el.setAttribute('tabindex','0');el.setAttribute('aria-label',o.name+' 무대 오브젝트');el.append(shapeArt(o.option));el.style.left=(o.x+240)/480*100+'%';el.style.top=(135-o.y)/270*100+'%';el.style.width=(p.w*o.size/100/480)*100+'%';el.style.height=(p.h*o.size/100/270)*100+'%';el.style.transform='translate(-50%,-50%) rotate('+o.angle+'deg)';stage.append(el);
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){setObj(o);e.preventDefault()}};
 el.onpointerdown=e=>{if(objectRunning)return;if(e.button!==0)return;e.preventDefault();selectedObj=o.id;stage.querySelectorAll('.entry-obj').forEach(n=>n.classList.toggle('selected',n===el));drawList();drawCostumes();syncProps();const rect=stage.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ox=o.x,oy=o.y;el.setPointerCapture(e.pointerId);el.onpointermove=a=>{o.x=Math.round(Math.max(-240,Math.min(240,ox+(a.clientX-sx)*480/rect.width)));o.y=Math.round(Math.max(-135,Math.min(135,oy-(a.clientY-sy)*270/rect.height)));el.style.left=(o.x+240)/480*100+'%';el.style.top=(135-o.y)/270*100+'%';syncProps()};el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;el.onpointerup=null;el.onpointercancel=null;syncProps()};};
 }}
function drawList(){const list=$('objectList');list.querySelectorAll('.obj-row').forEach(e=>e.remove());for(const o of objects){const b=document.createElement('button');b.className='obj-row'+(o.id===selectedObj?' active':'');b.append(shapeArt(o.option),document.createTextNode(o.name));b.dataset.objType=o.type;b.onclick=()=>setObj(o);list.insertBefore(b,$('objectProperties'))}}
function syncProps(){const o=objSelected();for(const id of ['objName','objX','objY','objSize','objAngle','shapeAdd','shapeNew']){$(id).disabled=!o;if(!o&&$(id).tagName==='INPUT')$(id).value=''}if(!o){$('objectXY').textContent='X : 0　Y : 0';return;}$('objName').value=o.name;$('objX').value=o.x;$('objY').value=o.y;$('objSize').value=o.size;$('objAngle').value=o.angle;$('objectXY').textContent='X : '+o.x+'　Y : '+o.y}
function costumeOptions(o){return [...originalParts[o.type].options,...(customShapes[o.type]||[])]}
function drawCostumes(){const o=objSelected();$('entryCostumes').replaceChildren();if(!o){$('shapePreview').replaceChildren();$('shapeName').textContent='오브젝트를 추가하세요.';return;}costumeOptions(o).forEach(([n,k],i)=>{const b=document.createElement('button');b.className=o.option===k?'active':'';b.append(shapeArt(k),document.createTextNode((i+1)+'　'+n));b.onclick=()=>{o.option=k;o.optionName=n;renderObjects()};$('entryCostumes').append(b)});$('shapePreview').replaceChildren(shapeArt(o.option));$('shapeName').textContent=o.optionName}
function renderObjects(){drawStage();drawList();syncProps();drawCostumes();$('objectPlay').textContent=objectRunning?'■ 정지하기':'▶ 시작하기';if(guidedReady)renderGuided()}
for(const [id,key,min,max] of [['objX','x',-240,240],['objY','y',-135,135],['objSize','size',20,300],['objAngle','angle',-360,360]])$(id).addEventListener('change',()=>{const o=objSelected();if(!o)return;let v=Number($(id).value);o[key]=Number.isFinite(v)?Math.max(min,Math.min(max,v)):o[key];renderObjects()});
$('objName').onchange=()=>{const o=objSelected();if(o&&$('objName').value.trim())o.name=$('objName').value.trim().slice(0,30);renderObjects()};
$('objectsReset').onclick=initialObjects;$('objectsArrange').onclick=arrange;$('objectPlay').onclick=()=>{objectRunning=!objectRunning;renderObjects()};
function closeObjectChooser(){ $('objectChooser').hidden=true;$('objectChooser').classList.remove('library');$('objectChooseSubmit').hidden=true;$('objectLibraryTools').hidden=true;$('objectSelection').hidden=true;librarySelected.clear();libraryGuided=false;if(guidedReady)renderGuided(); }
function updateLibrary(){
 const grid=$('objectChooserGrid');grid.replaceChildren();const q=$('objectSearch').value.trim().toLowerCase();
 for(const [type,p] of Object.entries(originalParts)){
  if(libraryCategory==='face'&&type==='again'||libraryCategory==='interface'&&type!=='again'||q&&!p.name.toLowerCase().includes(q))continue;
  let b=document.createElement('button');b.dataset.libraryType=type;b.setAttribute('aria-pressed',String(librarySelected.has(type)));const label=document.createElement('span');label.textContent=p.name;b.append(shapeArt(p.options[0][1]),label);b.onclick=()=>toggleLibrary(type);grid.append(b);
 }
 const list=$('objectSelectedCards');list.replaceChildren();for(const type of librarySelected){const p=originalParts[type];const b=document.createElement('button');b.setAttribute('aria-label',p.name+' 선택 해제');b.title=p.name+' 선택 해제';b.append(shapeArt(p.options[0][1]));b.onclick=()=>toggleLibrary(type);list.append(b)}
 $('objectSelectionCount').textContent='전체('+librarySelected.size+')';$('objectChooseSubmit').disabled=librarySelected.size===0||objects.length+librarySelected.size>8;
 $('objectLibraryTools').querySelectorAll('[data-object-cat]').forEach(b=>b.classList.toggle('active',b.dataset.objectCat===libraryCategory));
 if(guidedReady)renderGuided();
}
function toggleLibrary(type){if(librarySelected.has(type))librarySelected.delete(type);else if(objects.length+librarySelected.size<8)librarySelected.add(type);updateLibrary()}
function pendingLibraryType(){return Object.keys(originalParts).find(k=>!objects.some(o=>o.type===k)&&!librarySelected.has(k))}
function librarySearchMatches(type){return type&&$('objectSearch').value===originalParts[type].name&&libraryCategory==='all'}
function rememberObjectStep(){objectHistory.push({objects:objects.map(o=>({...o})),selectedObj,objectId,open:!$('objectChooser').hidden&&chooserMode==='add',guided:libraryGuided,category:libraryCategory,query:$('objectSearch').value,selected:[...librarySelected]})}
function restoreObjectStep(){const prev=objectHistory.pop();if(!prev)return false;objects=prev.objects;selectedObj=prev.selectedObj;objectId=prev.objectId;closeObjectChooser();if(prev.open){objectChooser('add',prev.guided);libraryCategory=prev.category;$('objectSearch').value=prev.query;librarySelected=new Set(prev.selected);updateLibrary()}renderObjects();return true}
function objectChooser(mode,guided=false){if(mode==='costume'&&!objSelected())return;chooserMode=mode;libraryGuided=guided;const popup=$('objectChooser'),grid=$('objectChooserGrid');grid.replaceChildren();grid.style.gridTemplateColumns='';$('objectChooserTitle').textContent=mode==='add'?'오브젝트 추가하기':'모양 추가하기';popup.classList.toggle('library',mode==='add');$('objectChooseSubmit').hidden=mode!=='add';$('objectLibraryTools').hidden=mode!=='add';$('objectSelection').hidden=mode!=='add';popup.hidden=false;
 if(mode==='add'){librarySelected.clear();libraryCategory='all';$('objectSearch').value='';updateLibrary();return}
 for(const [n,k] of costumeOptions(objSelected())){let b=document.createElement('button');b.append(shapeArt(k),document.createTextNode(n));b.onclick=()=>{const o=objSelected();o.option=k;o.optionName=n;closeObjectChooser();renderObjects()};grid.append(b)}if(guidedReady)renderGuided()
}
$('objectAdd').onclick=()=>objectChooser('add');$('shapeAdd').onclick=()=>objectChooser('costume');$('objectChooserClose').onclick=closeObjectChooser;
$('objectSearch').oninput=updateLibrary;
$('objectLibraryTools').querySelectorAll('[data-object-cat]').forEach(b=>b.onclick=()=>{libraryCategory=b.dataset.objectCat;updateLibrary()});
$('objectChooseSubmit').onclick=()=>{if($('objectChooseSubmit').disabled)return;const guided=libraryGuided;for(const type of librarySelected){const o=addObject(type,guided?assembled[type]:defaults[type]);o.guided=guided}closeObjectChooser();renderObjects()};
$('shapeNew').onclick=()=>{const o=objSelected();if(!o)return;closeObjectChooser();chooserMode='draw';$('objectChooserTitle').textContent='새로 그리기';const grid=$('objectChooserGrid');grid.replaceChildren();grid.style.gridTemplateColumns='1fr';const can=document.createElement('canvas');can.width=350;can.height=220;can.style.cssText='width:350px;height:220px;margin:auto;background:white;border:1px solid #adbfcc;touch-action:none;cursor:crosshair';const c=can.getContext('2d');c.lineWidth=5;c.lineCap='round';c.strokeStyle='#252525';let drawing=false;const point=e=>{let r=can.getBoundingClientRect();return[(e.clientX-r.left)*can.width/r.width,(e.clientY-r.top)*can.height/r.height]};can.onpointerdown=e=>{drawing=true;can.setPointerCapture(e.pointerId);c.beginPath();c.moveTo(...point(e))};can.onpointermove=e=>{if(drawing){c.lineTo(...point(e));c.stroke()}};can.onpointerup=can.onpointercancel=()=>drawing=false;const b=document.createElement('button');b.textContent='모양 저장';b.className='entry-blue';b.onclick=()=>{let k=can.toDataURL(),n='새 모양 '+((customShapes[o.type]||[]).length+1);(customShapes[o.type]||=[]).push([n,k]);o.option=k;o.optionName=n;$('objectChooser').hidden=true;grid.style.gridTemplateColumns='';renderObjects()};grid.append(can,b);$('objectChooser').hidden=false};
$('objectBlocks').onclick=()=>go(4);$('objectShapes').onclick=()=>{drawCostumes();$('shapeTip').textContent='모양을 선택하면 무대의 오브젝트가 바뀝니다.'};$('objectSound').onclick=()=>{$('shapeTip').textContent='이 활동은 소리 파일 대신 인공지능 읽어주기 블록을 사용합니다.'};$('objectPropertiesTab').onclick=()=>{$('objName').focus();$('shapeTip').textContent='왼쪽 아래에서 오브젝트의 이름, 좌표, 크기, 방향을 변경하세요.'};
$('objectRef').onclick=()=>openOverlay(ASSETS.objectUI,'원본 엔트리 오브젝트 설정 화면',$('objectRef'));
initialObjects();
let aiTts=false,appliedModelName='',aiMode='tts';
const cats=[['시작','⚑','#00aa00'],['흐름','♟','#14b8ce'],['움직임','↔','#ac25eb'],['생김새','◆','#ed3471'],['붓','✎','#ed9600'],['소리','◀','#69b700'],['판단','✓','#5275f6'],['계산','⊞','#eba200'],['자료','?','#e831cc'],['함수','ƒ','#f3851e'],['인공지능','AI','#8b1df7']];
function aiCategory(n){queueAIWalk();$('aiCategories').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.category===n));const m=$('aiMenu');m.replaceChildren();if(n==='인공지능'){for(const [label,mode] of [['인공지능 블록 불러오기','tts'],['인공지능 모델 학습하기','model']]){const b=document.createElement('button');b.textContent=label;b.dataset.aiMode=mode;b.setAttribute('aria-expanded','false');b.onclick=()=>openAIChoice(mode);m.append(b)}if(aiTts){const p=document.createElement('div');p.className='entry-purple-block';p.textContent='읽어주기';m.append(p)}if(appliedModelName){const p=document.createElement('div');p.className='entry-purple-block';p.textContent=appliedModelName+' 모델';m.append(p)}}else{const p=document.createElement('p');p.className='note';p.textContent='이 학습에서는 인공지능 메뉴에서 필요한 블록을 불러옵니다.';m.append(p)}}
cats.forEach(([n,i,c])=>{const b=document.createElement('button');b.dataset.category=n;const s=document.createElement('span');s.textContent=i;s.style.color=c;b.append(s,document.createTextNode(n));b.onclick=()=>aiCategory(n);$('aiCategories').append(b)});
function renderAIBlocks(){const a=$('aiResult');a.replaceChildren();if(aiTts){let el=document.createElement('div');el.className='entry-purple-block';el.append(document.createTextNode('문장을 '));let val=document.createElement('small');val.textContent='안녕하세요';el.append(val,document.createTextNode(' 읽어주기'));a.append(el)}if(appliedModelName){let el=document.createElement('div');el.className='entry-purple-block';el.textContent=appliedModelName+' 모델로 분류하기';a.append(el)}aiCategory('인공지능')}
function openAIChoice(mode){queueAIWalk();if(!$('aiCategories').querySelector('[data-category="인공지능"].active'))aiCategory('인공지능');$('aiMenu').querySelectorAll('[data-ai-mode]').forEach(b=>b.setAttribute('aria-expanded',String(b.dataset.aiMode===mode)));aiMode=mode;const t=mode==='tts';$('aiChooserTitle').textContent=t?'인공지능 블록 불러오기':'인공지능 모델 학습하기';$('aiCardImg').src=ASSETS[t?'tts':'classify'];$('aiCardImg').alt=t?'읽어주기 카드':'분류: 텍스트 카드';$('aiCardName').textContent=t?'읽어주기':'분류: 텍스트';$('aiCardDesc').textContent=t?'글을 음성으로 변환하는 읽어주기 블록을 추가합니다.':'직접 작성한 텍스트 데이터를 분류하는 지도학습 모델을 생성합니다.';$('aiChoose').textContent=t?'불러오기':'학습하기';$('aiChooser').hidden=false}
$('aiClose').onclick=()=>{queueAIWalk();$('aiChooser').hidden=true;$('aiMenu').querySelectorAll('[data-ai-mode]').forEach(b=>b.setAttribute('aria-expanded','false'))};$('aiChoose').onclick=()=>{queueAIWalk();$('aiChooser').hidden=true;$('aiMenu').querySelectorAll('[data-ai-mode]').forEach(b=>b.setAttribute('aria-expanded','false'));if(aiMode==='tts'){aiTts=true;renderAIBlocks();$('aiHint').textContent='읽어주기 블록이 추가되었습니다. 다음으로 인공지능 모델 학습하기를 선택하세요.'}else go(5);if(guidedReady)renderGuided()};
$('aiRef').onclick=()=>openOverlay(ASSETS.AIUI,'원본 엔트리 인공지능 메뉴',$('aiRef'));$('aiBlocks').onclick=()=>aiCategory('인공지능');$('aiShapes').onclick=()=>go(3);$('aiSound').onclick=()=>{$('aiHint').textContent='이 작품에서는 읽어주기(TTS)를 사용합니다.'};$('aiProps').onclick=()=>{$('aiHint').textContent='신호는 4단계 분류 코드에서 추가합니다.'};
$('addClass').onclick=()=>{if(classCards().length>=3){status('이 연습 화면에서는 최대 다섯 클래스를 사용할 수 있습니다.',true);return}const c=document.createElement('div');c.className='class-card';let n=++extraClassId;const header=document.createElement('div');header.className='class-card-header';const name=document.createElement('input');name.value='클래스 '+(n+2);name.maxLength=15;name.setAttribute('aria-label','추가 클래스 이름');const count=document.createElement('strong');count.textContent='(0개)';const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','추가 클래스 삭제');close.onclick=()=>{c.remove();dirty()};header.append(name,count,close);let msg=document.createElement('p');msg.textContent='서로 다른 학습 데이터를 5개 이상 입력하세요.';const ta=document.createElement('textarea');ta.setAttribute('aria-label','추가 클래스 학습 데이터');ta.spellcheck=false;name.oninput=ta.oninput=dirty;c.append(header,msg,ta);$('extraClasses').append(c);dirty();name.focus()};
$('applyModel').onclick=()=>{if(!model)return;appliedModelName=$('modelName').value.trim()||'댓글감별';renderAIBlocks();$('aiHint').textContent=appliedModelName+' 모델을 적용했습니다. 다음 단계에서 분류 코드를 연결하세요.';go(6)};

/* Presenter actions: each click adds one original object or Entry block. */
const guideCounts={6:0,7:0};
const guideSpecs={
 start:{page:6,offset:0,height:136,cuts:[39,69,99,136],labels:['시작하기 버튼을 클릭했을 때','첫 번째 인사말','두 번째 인사말','댓글감별 신호 보내기']},
 retry:{page:6,offset:4,height:101,cuts:[49,101],labels:['오브젝트를 클릭했을 때','댓글감별 신호 보내기']},
 logic:{page:6,offset:6,height:482,cuts:[55,96,137,176,219,286,325,366,408,482],labels:['댓글감별 신호를 받았을 때','학습한 모델로 분류하기','선플 조건 추가','선플 신호 보내기','감사 문장 읽어주기','감사 문장 말하기','악플 조건 추가','악플 신호 보내기','매너 안내 읽어주기','매너 안내 말하기'],closures:{3:[269,285],4:[269,285],5:[269,285],7:[456,482],8:[456,482],9:[456,482]}},
 hair:{page:7,offset:0,height:166,cuts:[44,80,129,166],labels:['악플 신호 받기','악플 머리 모양 바꾸기','선플 신호 받기','선플 머리 모양 바꾸기']},
 nose:{page:7,offset:4,height:172,cuts:[39,79,124,172],labels:['선플 신호 받기','선플 코 모양 바꾸기','악플 신호 받기','악플 코 모양 바꾸기']},
 mouth:{page:7,offset:8,height:168,cuts:[39,79,124,168],labels:['선플 신호 받기','선플 입 모양 바꾸기','악플 신호 받기','악플 입 모양 바꾸기']},
 eyes:{page:7,offset:12,height:165,cuts:[39,79,124,165],labels:['선플 신호 받기','선플 눈 모양 바꾸기','악플 신호 받기','악플 눈 모양 바꾸기']}
};
const fullCode={};
for(const [key,spec] of Object.entries(guideSpecs)){
 const img=document.querySelector('[data-asset="'+key+'"]');img.dataset.build=key;
 const original=new Image();original.src=ASSETS[key];original.onload=()=>{if(guidedReady)renderGuided()};fullCode[key]=original;
}
function drawGuide(key,spec,count){
 const img=document.querySelector('[data-build="'+key+'"]'),original=fullCode[key];
 const n=Math.min(spec.cuts.length,Math.max(0,count-spec.offset));
 img.dataset.revealed=String(n);img.style.visibility=n?'visible':'hidden';
 img.tabIndex=n?0:-1;img.setAttribute('aria-hidden',String(!n));
 if(!n||!original.complete||!original.naturalWidth)return;
 if(img.dataset.rendered===String(n))return;
 img.dataset.rendered=String(n);
 if(n===spec.cuts.length){img.src=ASSETS[key];return;}
 // Copy unchanged source pixels; on an unfinished conditional, move its original closing edge
 // under the currently connected body. The resulting image retains the full card dimensions.
 const canvas=document.createElement('canvas');canvas.width=original.naturalWidth;canvas.height=original.naturalHeight;
 const ctx=canvas.getContext('2d'),top=spec.cuts[n-1];
 ctx.drawImage(original,0,0,canvas.width,top,0,0,canvas.width,top);
 const closure=spec.closures?.[n];
 if(closure){const [a,b]=closure;ctx.drawImage(original,0,a,canvas.width,b-a,0,top,canvas.width,b-a)}
 img.src=canvas.toDataURL('image/png');
}
function nextObject(){return Object.keys(originalParts).find(k=>!objects.some(o=>o.type===k))}
function renderGuided(){queueAIWalk();
 const hint=$('guidedAction');let label='';
 if(page===3){const k=nextObject(),pending=pendingLibraryType();const n=Object.keys(originalParts).filter(t=>objects.some(o=>o.type===t)).length;const open=!$('objectChooser').hidden&&chooserMode==='add';label=open?'선택 '+librarySelected.size+'개 · '+(pending?(librarySearchMatches(pending)?'③ '+originalParts[pending].name+' 선택':'② 검색어 입력: '+originalParts[pending].name):'④ 추가하기'):'오브젝트 '+n+' / 6 · '+(k?'① 오브젝트 추가하기':'다음: 인공지능 블록')}
 if(page===4){label=appliedModelName?'모델 적용 완료 · 다음: 분류 코드':!aiTts?'다음: 읽어주기 블록 불러오기':'다음: 텍스트 분류 모델 학습'}
 if(page===5){label=!$('modelName').value?'다음: 댓글감별 모델 이름 입력':$('class0').value==='클래스 1'?'다음: 선플로 이름 변경':$('class1').value==='클래스 2'?'다음: 악플로 이름 변경':!$('modelDataDialog').hidden?(!$('modelDataInput').value?'다음: 예시 데이터 입력':'다음: 데이터 확인') :!rows()[0].length?'다음: 선플 데이터 입력':!rows()[1].length?'다음: 악플 데이터 입력':!model?'다음: 학습하기':'다음: 테스트 또는 적용하기'}
 if(page===6||page===7){const count=guideCounts[page];let total=16;let spec=Object.values(guideSpecs).find(s=>s.page===page&&count>=s.offset&&count<s.offset+s.cuts.length);label='코드 블록 '+count+' / '+total+(spec?' · 다음: '+spec.labels[count-spec.offset]:' · 완성');}
 hint.textContent=label;hint.hidden=!label;
 for(const [k,s] of Object.entries(guideSpecs))drawGuide(k,s,guideCounts[s.page]);
 const next=$('next');next.title=label||'다음';next.setAttribute('aria-label','다음');
}
function advance(){
 if(page===3){const k=nextObject();if(!$('objectChooser').hidden){if(chooserMode!=='add'){closeObjectChooser();return}const pending=pendingLibraryType();if(pending){rememberObjectStep();libraryGuided=true;if(librarySearchMatches(pending))toggleLibrary(pending);else{libraryCategory='all';$('objectSearch').value=originalParts[pending].name;updateLibrary()}return}if(librarySelected.size){rememberObjectStep();$('objectChooseSubmit').click();return}closeObjectChooser();return}if(k){rememberObjectStep();objectChooser('add',true);return}}
 if(page===4&&!appliedModelName){if(!$('aiChooser').hidden){$('aiChoose').click();return}if(!$('aiCategories').querySelector('[data-category="인공지능"].active')){aiCategory('인공지능');renderGuided();return}openAIChoice(aiTts?'model':'tts');renderGuided();return}
 if(page===5){if(!$('modelName').value){$('modelName').value='댓글감별';dirty();renderGuided();return}if($('class0').value==='클래스 1'){$('class0').value='선플';$('posLabel').textContent='선플 유사도';dirty();renderGuided();return}if($('class1').value==='클래스 2'){$('class1').value='악플';$('negLabel').textContent='악플 유사도';dirty();renderGuided();return}if(!$('modelDataDialog').hidden){if(!$('modelDataInput').value){$('modelDataExample').click()}else $('modelDataConfirm').click();renderGuided();return}for(let i=0;i<2;i++){if(!rows()[i].length){openDataDialog(i);renderGuided();return}}if(!model){$('train').click();renderGuided();return}}
 if(page===6||page===7){if(guideCounts[page]<16){guideCounts[page]++;renderGuided();return}}
 go(page+1)
}
function retreat(){
 if(page===5&&!$('modelDataDialog').hidden){$('modelDataClose').click();renderGuided();return}
 if(page===5){if(!$('modelName').value){$('modelName').value='댓글감별';dirty();renderGuided();return}if($('class0').value==='클래스 1'){$('class0').value='선플';$('posLabel').textContent='선플 유사도';dirty();renderGuided();return}if($('class1').value==='클래스 2'){$('class1').value='악플';$('negLabel').textContent='악플 유사도';dirty();renderGuided();return}if(!$('modelDataDialog').hidden){if(!$('modelDataInput').value){$('modelDataExample').click()}else $('modelDataConfirm').click();renderGuided();return}for(let i=0;i<2;i++){if(!rows()[i].length){openDataDialog(i);renderGuided();return}}if(!model){$('train').click();renderGuided();return}}
 if(page===6||page===7){if(guideCounts[page]>0){guideCounts[page]--;renderGuided();return}}
 if(page===4&&!$('aiChooser').hidden){$('aiClose').click();renderGuided();return}
 if(page===3){if(restoreObjectStep())return;if(!$('objectChooser').hidden){closeObjectChooser();return}}
 go(page-1)
}
guidedReady=true;renderGuided();

/* PPT callouts: yellow numbered circles and red outlines/arrows. */
function queueAIWalk(){requestAnimationFrame(()=>{drawAIWalk();drawObjectWalk()})}
function drawAIWalk(){
 const svg=$('aiWalkOverlay');if(!svg)return;
 if(page!==4){svg.replaceChildren();return;}
 const panel=svg.parentElement,outer=panel.getBoundingClientRect();if(!outer.width||!outer.height)return;
 const sx=panel.clientWidth/outer.width,sy=panel.clientHeight/outer.height;
 const rect=el=>{let r=el.getBoundingClientRect();return {x:(r.left-outer.left)*sx,y:(r.top-outer.top)*sy,w:r.width*sx,h:r.height*sy}};
 const ns='http://www.w3.org/2000/svg';
 const make=(tag,attrs,cls)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(cls)el.setAttribute('class',cls);svg.append(el);return el};
 svg.setAttribute('viewBox','0 0 '+panel.clientWidth+' '+panel.clientHeight);svg.replaceChildren();
 const defs=make('defs',{});const marker=document.createElementNS(ns,'marker');
 for(const [k,v] of Object.entries({id:'aiArrowHead',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'}))marker.setAttribute(k,v);
 const path=document.createElementNS(ns,'path');path.setAttribute('d','M0 0L10 5L0 10Z');path.setAttribute('fill','#dc191d');marker.append(path);defs.append(marker);
 const category=$('aiCategories').querySelector('[data-category="인공지능"]');if(!category)return;
 const a=rect(category),active=category.classList.contains('active');
 const menu=$('aiMenu').querySelector('[data-ai-mode="'+(aiTts?'model':'tts')+'"]');
 const b=active&&menu?rect(menu):null,c=!$('aiChooser').hidden?rect($('aiCardImg')):null;
 const badge=(n,r)=>{const x=r.x-13,y=r.y+13;make('rect',{x:r.x-2,y:r.y-2,width:r.w+4,height:r.h+4,rx:2},'step-ring');make('circle',{cx:x,cy:y,r:14},'step-badge');make('text',{x,y},'step-number').textContent=n;};
 const arrow=(x1,y1,x2,y2)=>make('line',{x1,y1,x2,y2},'step-arrow');
 if(b)arrow(a.x+a.w*.65,a.y-3,b.x+b.w*.28,b.y+b.h+4);
 if(b&&c)arrow(b.x+b.w+3,b.y+b.h*.52,c.x-4,c.y+c.h*.45);
 badge('1',a);if(b)badge('2',b);if(c)badge('3',c);
}
window.addEventListener('resize',queueAIWalk);queueAIWalk();

function drawObjectWalk(){
 const svg=$('objectWalkOverlay');if(!svg)return;svg.replaceChildren();if(page!==3||(!nextObject()&&$('objectChooser').hidden))return;
 const panel=svg.parentElement,outer=panel.getBoundingClientRect();if(!outer.width||!outer.height)return;
 const sx=panel.clientWidth/outer.width,sy=panel.clientHeight/outer.height,ns='http://www.w3.org/2000/svg';
 svg.setAttribute('viewBox','0 0 '+panel.clientWidth+' '+panel.clientHeight);
 const rect=el=>{const r=el.getBoundingClientRect();return {x:(r.left-outer.left)*sx,y:(r.top-outer.top)*sy,w:r.width*sx,h:r.height*sy}};
 const make=(tag,attrs,cls)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(cls)el.setAttribute('class',cls);svg.append(el);return el};
 const defs=make('defs',{}),marker=document.createElementNS(ns,'marker');for(const [k,v] of Object.entries({id:'objectArrowHead',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'}))marker.setAttribute(k,v);const head=document.createElementNS(ns,'path');head.setAttribute('d','M0 0L10 5L0 10Z');head.setAttribute('fill','#dc191d');marker.append(head);defs.append(marker);
 const badge=(n,r)=>{const x=r.x-10,y=r.y+10;make('rect',{x:r.x-2,y:r.y-2,width:r.w+4,height:r.h+4,rx:2},'step-ring');make('circle',{cx:x,cy:y,r:13},'step-badge');make('text',{x,y},'step-number').textContent=n};
 const a=rect($('objectAdd'));if(!$('objectChooser').hidden&&chooserMode!=='add')return;
 const open=!$('objectChooser').hidden;
 if(!open){badge('1',a);return}
 const pending=pendingLibraryType(),search=rect($('objectSearch'));
 if(!pending&&librarySelected.size){badge('4',rect($('objectChooseSubmit')));return}
 if(!pending)return;
 if(!librarySearchMatches(pending)){badge('2',search);return}
 const b=$('objectChooserGrid').querySelector('[data-library-type="'+pending+'"]');
 if(b){const r=rect(b);badge('2',search);make('line',{x1:search.x+search.w*.5,y1:search.y+search.h+4,x2:r.x+r.w*.5,y2:r.y-5},'step-arrow');badge('3',r)}
}
