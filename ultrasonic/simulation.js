/* Sensor-specific visualization; timers, media and popups belong to common Execution. */
(()=>{'use strict';const img='../assets/images/',snd='../assets/sounds/';
const assets={lampOn:img+'05n83wwkk6rg45ab00104f8197fddxz7.svg',lampOff:img+'3jel7cdnk6rg45ab00104f8197fdbifh.svg',background:img+'5d25401b0783d8bc1c49f6f8495a35a5.png',keys:['34e18124c225d52a04ed5e9bf71670e4.png','c10e25a5aee89a217692487e21bb9c42.png','f6f7698a7b9a5785e79f9dcc4715dda3.png','385b09785cb71a6b4cd86fe4f06d9268.png','84c3ea26b2228344ed74d36af02f3421.png','ac2c780cbdfef670d4681cfd6563eb0c.png','2b4a5bc2206ad69e7d3672b7e21c0df7.png'].map(n=>img+n),sounds:['3800131bcd2bcbb775c8b4836447a5f3.mp3','06cf00c066c71f60527980e92035cd92.mp3','f1d9f129c4dc515bbdf9aaf48aeae27e.mp3','cab518023468685c4eea095bb0efb2fe.mp3','a990f6e67bbf5900550dcd6e355fb7e9.mp3','8ccbf325e1177002fbe59957ed16000a.mp3','99755720f84fca71efb7ad9d76942212.mp3'].map(n=>snd+n)};
const keyGeometry={width:31.5,height:192.5,registration:{x:1.25,y:7.75},clipPath:'polygon(0 0,58.73% 0,58.73% 64.42%,100% 64.42%,100% 100%,0 100%)'};
const keyBounds=(x,y)=>({x:240+x+keyGeometry.registration.x-keyGeometry.width/2,y:135-y-keyGeometry.registration.y-keyGeometry.height/2,width:keyGeometry.width,height:keyGeometry.height});
const notes=['도','레','미','파','솔','라','시'];
const pianoState=distance=>{const value=Math.min(6,Math.floor(Math.max(0,distance)/5));return{value,costume:value+1,x:15+value*33,y:20,note:notes[value]}};
const palm='<span class="ultra-palm"><svg viewBox="0 0 64 73" aria-hidden="true"><path d="M23 67c0-7-2-10-6-15L6 39c-2-3-1-7 2-8 2-1 4 0 6 2l7 8V14a4 4 0 0 1 8 0v19-24a4 4 0 0 1 8 0v24-21a4 4 0 0 1 8 0v23-17a4 4 0 0 1 8 0v26c0 8-2 13-6 18v5Z"/><path class="ultra-palm-crease" d="M24 46c4-2 8-2 11 2m-9 7c5-4 11-5 17-4"/></svg><span>손바닥</span></span>';
function result(kind,root,onRun){
 if(kind==='basic'&&window.SonarDistancePreview)return {
  policy:'continuous',preserveCode:true,inside:'.entry-top-actions',
  placement:{beside:'.ec-program:not(.ec-palette) .ec-script',gap:16,width:600},
  view:()=>SonarDistancePreview.view(),
  run(scope){if(!scope.preview)onRun?.(kind);SonarDistancePreview.run(scope);}
 };
 const piano=kind.startsWith('piano'),expanded=kind==='basic'||kind==='lamp',maskId='ultra-key-mask-'+kind;return{policy:'continuous',preserveCode:true,submitGuide:kind==='pianoSound',inside:'.entry-top-actions',placement:expanded?{beside:'.ec-program:not(.ec-palette) .ec-script',gap:16,width:kind==='basic'?640:540}:{left:'auto',right:18,top:kind==='pianoSound'?190:115,width:350,maxHeight:650,...(kind==='pianoSound'?{below:'.ec-object-toolbar',gap:90}:{})},view(){const el=document.createElement('div');el.className='ultra-result';if(expanded)el.style.cssText='--ultra-sensor-width:55%;--ultra-sensor-height:180px;--ultra-lamp-height:360px';el.innerHTML='<div class="ultra-input"><img src="'+img+'HC-SR04.png" alt="초음파 센서"><div class="ultra-distance"><span data-distance-line></span>'+palm+'</div><label>거리 <output data-distance>20</output> cm<input type="range" min="0" max="40" value="20" step="0.1" aria-label="손바닥까지의 거리"></label><p class="ultra-hand-hint">실제 센서 앞에서도 손바닥을 마주 보게 두고 앞뒤로 움직여 보세요.</p></div><div class="ultra-output ec-speech-tinted'+(kind==='basic'?' ec-speech-distance':'')+'">'+(kind==='basic'?'<div class="ec-speech"><img src="'+img+'entrybot.png" alt="엔트리봇"><b class="ec-speech-bubble" data-speech>20</b></div>':kind==='lamp'?'<img class="ultra-lamp" src="'+assets.lampOff+'" alt="전등_꺼짐"><strong data-lamp>전등_꺼짐</strong>':'<svg class="ultra-piano" viewBox="0 0 480 270" role="img" aria-label="피아노 배경과 피아노건반1"><defs><filter id="'+maskId+'-white"><feColorMatrix type="luminanceToAlpha"/><feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0 0 1"/></feComponentTransfer></filter><mask id="'+maskId+'" maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="270" style="mask-type:alpha"><image href="'+assets.background+'" width="480" height="270" filter="url(#'+maskId+'-white)"/></mask></defs><image href="'+assets.background+'" width="480" height="270"/><image mask="url(#'+maskId+')" data-key href="'+assets.keys[0]+'" width="31.5" height="192.5"/></svg><p class="ultra-greeting">초음파 센서 거리로 피아노 연주 시작!</p><div class="ultra-values">계이름번호 <b data-note-value>0</b> · 모양 <b data-costume>1</b><br>X <b data-x>15</b> · Y 20 <strong data-note>도</strong></div>')+'</div>';if(kind==='basic'){const speech=el.querySelector('.ec-speech-tinted');speech.style.setProperty('--ec-speech-image-width','280px');speech.style.setProperty('--ec-speech-image-height','340px');}return el;},run({host,interval,timeout,cleanup,audio,preview}){if(!preview)onRun?.(kind);const el=host.firstElementChild,range=el.querySelector('input');let distance=20,direction=-1,manualUntil=0,lastTick=performance.now(),lastSound=-Infinity,lastNote=-1,started=!piano;const clips=kind==='pianoSound'?assets.sounds.map(src=>audio(new Audio(src))):[];
 const paint=(play=false)=>{const measured=Math.round(distance*10)/10;el.dataset.distance=measured;el.querySelector('[data-distance]').textContent=measured;range.value=measured;el.querySelector('.ultra-distance').style.setProperty('--ultra-travel',String(.06+measured/40*.88));if(kind==='basic'){el.querySelector('[data-speech]').textContent=measured;return}if(kind==='lamp'){const on=measured<10;el.dataset.on=on;el.querySelector('.ultra-lamp').src=on?assets.lampOn:assets.lampOff;el.querySelector('.ultra-lamp').alt=on?'전등_켜짐':'전등_꺼짐';el.querySelector('[data-lamp]').textContent=on?'전등_켜짐':'전등_꺼짐';return}const state=started?pianoState(measured):{value:0,costume:1,x:15,y:20,note:notes[0]};Object.assign(el.dataset,state);el.querySelector('[data-note-value]').textContent=state.value;el.querySelector('[data-costume]').textContent=state.costume;el.querySelector('[data-x]').textContent=state.x;el.querySelector('[data-note]').textContent=state.note;const key=el.querySelector('[data-key]');key.setAttribute('href',assets.keys[state.value]);const bounds=keyBounds(state.x,state.y);for(const [name,value]of Object.entries(bounds))key.setAttribute(name,value);if(play&&started&&clips.length&&(state.value!==lastNote||performance.now()-lastSound>=200)){if(lastNote>=0&&lastNote!==state.value)clips[lastNote].pause();lastNote=state.value;lastSound=performance.now();const clip=clips[state.value];clip.currentTime=0;clip.play().catch(error=>{if(error.name!=='AbortError')el.dataset.audioBlocked='true'})}};
 const input=()=>{distance=+range.value;manualUntil=performance.now()+500;paint(true)};range.addEventListener('input',input);cleanup(()=>range.removeEventListener('input',input));
 paint();if(piano){timeout(()=>{started=true;el.querySelector('.ultra-greeting').hidden=true;paint(true)},2000)}interval(()=>{const now=performance.now(),elapsed=Math.min(100,now-lastTick);lastTick=now;if(!started)return;if(now>=manualUntil){distance=Math.max(0,Math.min(40,distance+direction*elapsed*.008));if(distance<=0||distance>=40)direction*=-1;}paint(piano)},40);
 }};}
// The distance intervals are left-inclusive and right-exclusive: the quotient
// stays constant between ticks, while a distance on a tick starts a new interval.
function pianoNumberLine(topic){
 const line=document.createElement('figure');line.className='ultra-piano-number-line';line.dataset.line=topic;
 if(topic==='quotient'){
  line.setAttribute('aria-label','거리를 5cm씩 나눈 구간별 몫. 예: 0 이상 5 미만은 0, 5 이상 10 미만은 1.');
  line.innerHTML='<div class="ultra-line-label">몫</div><div class="ultra-line-intervals">'+Array.from({length:8},(_,n)=>'<b aria-label="'+5*n+' 이상 '+5*(n+1)+' 미만: 몫 '+n+'">'+n+'</b>').join('')+'</div><div class="ultra-line-label">거리(cm)</div><div class="ultra-line-boundaries">'+Array.from({length:9},(_,n)=>'<span style="--tick:'+n+'">'+n*5+'</span>').join('')+'</div>';
 }else{
  line.setAttribute('aria-label','몫 0부터 6까지는 도부터 시까지 그대로 대응합니다. 7 이상에는 대응하는 계이름이 없어 계이름 번호 6, 시로 맞춥니다.');
  const values=Array.from({length:8},(_,n)=>'<span'+(n===6?' data-last-note':n===7?' data-over-limit':'')+'>'+(n===7?'7 이상':n)+'</span>').join('');
  const final=notes.map((note,n)=>'<b'+(n===6?' data-last-note':'')+'>'+n+'<small>'+note+'</small></b>').join('');
  line.innerHTML='<div class="ultra-line-label">몫</div><div class="ultra-line-values">'+values+'</div><div class="ultra-line-label">계이름 번호</div><div class="ultra-line-final">'+final+'<span class="ultra-line-cap" aria-label="7 이상은 6으로 고정">← 6(시)로 맞춤</span></div>';
 }
 return line;
}
// Lesson inquiry data uses the common Execution lifecycle and the shared reveal card.
function explanation(topic,phase){const info=ultraCode.inquiries[topic];return{policy:'continuous',preserveCode:true,controls:false,placement:{below:'.ec-script',gap:12,left:86,right:'auto',width:'calc(100% - 104px)'},view(){
 const el=document.createElement('section');el.className='ultra-piano-inquiry';el.dataset.topic=topic;el.dataset.phase=phase;
 const question=document.createElement('button');question.className='pot-moon-reveal';question.type='button';question.textContent=info.question;question.onclick=()=>ultraLesson.next();if(topic!=='costume')el.append(question);
 if(phase&&topic!=='costume'){const band=document.createElement('div');band.className='ultra-piano-band pot-moon-products';
  const cell=(label,value)=>{const item=document.createElement('span'),name=document.createElement('small'),number=document.createElement('b');name.textContent=label;number.textContent=value;item.append(name,number);band.append(item)};
  if(topic==='position'){band.classList.add('ultra-piano-positions');for(let n=0;n<Math.min(3,phase);n++){if(n){const arrow=document.createElement('b');arrow.className='ultra-piano-spacing';arrow.textContent='→ +33 →';band.append(arrow)}cell(notes[n]+' · 계이름번호 '+n,'X = '+(15+33*n));}}
  if(topic==='quotient'||topic==='limit')el.append(pianoNumberLine(topic));
  else el.append(band);
  if(topic==='limit'){const cap=document.createElement('p');cap.className='ultra-line-note';cap.textContent='7 이상은 대응하는 계이름이 없어서 6(시)으로 맞춥니다.';el.append(cap)}
 }
 if(topic==='costume'){
  const chart=document.createElement('div');chart.className='ultra-piano-costume-comparison';
  chart.innerHTML='<table aria-label="계이름 번호와 모양 번호 비교"><thead><tr><th scope="col">계이름</th>'+notes.slice(0,3).map(note=>'<th scope="col">'+note+'</th>').join('')+'</tr></thead><tbody><tr><th scope="row">모양 번호</th><td>1</td><td>2</td><td>3</td></tr><tr><th scope="row">계이름 번호</th><td>0</td><td>1</td><td>2</td></tr></tbody></table><p class="ultra-costume-equation"><span>계이름 번호</span> + 1 = <span>모양 번호</span></p>';
  el.append(chart);
 }
 if(phase===info.phases.length-1&&topic!=='costume'){const rule=document.createElement('strong');rule.className='ultra-piano-rule';rule.textContent=info.rule;question.replaceChildren(rule)}
 if(topic==='position'){const note=document.createElement('p');note.className='ultra-piano-correction';note.textContent='※ 교과서 오브젝트 속성표의 X좌표 16을 15로 수정하세요. 위치 이동 코드의 시작값과 일치시키기 위한 것입니다.';el.append(note)}
 return el;},run(){}};}
window.ultraSimulation={assets,notes,keyGeometry,keyBounds,pianoState,result,explanation,operation:ultraPrinciple.view,runOperation:ultraPrinciple.run};
})();
