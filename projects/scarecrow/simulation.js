/* Device behavior follows the textbook scan thread and blocking warning/risk functions. */
(()=>{'use strict';
// One shared buzzer. Several side-by-side previews can be active but sound never stacks.
const buzzerAudio=(()=>{
 let ctx,osc,gain,pending=false,last=-1;
 const pitches=new Map();
 function paint(){
  if(!ctx||ctx.state==='closed')return;
  const hz=document.hidden?0:Math.max(0,...pitches.values());
  if(hz===last)return;
  last=hz;osc.frequency.setValueAtTime(hz||261.6256,ctx.currentTime);
  gain.gain.setTargetAtTime(hz ? .07 : 0,ctx.currentTime,.008);
 }
 function unlock(){
  if(document.hidden||(!ctx&&navigator.userActivation&&!navigator.userActivation.hasBeenActive))return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{
   if(!ctx){ctx=new Audio();osc=ctx.createOscillator();gain=ctx.createGain();gain.gain.value=0;osc.connect(gain);gain.connect(ctx.destination);osc.start();}
   if(ctx.state==='suspended'&&!pending){
    pending=true;ctx.resume().then(()=>{pending=false;paint();},()=>{pending=false;});
   }
   paint();
  }catch{}
 }
 const fromGesture=event=>{if(event.isTrusted)unlock();};
 for(const event of ['click','keydown','touchend'])document.addEventListener(event,fromGesture,true);
 document.addEventListener('visibilitychange',paint);
 return {
  update(id,hz){pitches.set(id,hz);if(hz&&!ctx&&navigator.userActivation?.isActive)unlock();paint();},
  clear(id){pitches.delete(id);paint();}
 };
})();
const demoSteps=[
 {id:'far',label:'멀리 130cm',raw:0,distance:130},
 {id:'approach',label:'가까이 60cm',raw:0,distance:60},
 {id:'dial',label:'같은 거리에서 기준 높이기',raw:1023,distance:60},
];
// The first cue varies only measured distance; the second varies only the threshold.
const distanceCases=[{raw:0,distance:130},{raw:0,distance:60},{raw:0,distance:20}];
const distanceCue=1,dialCue=2,overviewCue=3;
const introPhaseCount=dialCue;
const verificationSteps=[
 {id:'baseline',label:'기준 동작',raw:0,distance:130,expected:'정상',input:'기준 40 cm · 측정 130 cm'},
 {id:'dial-only',label:'가변저항만 바꾸기',raw:1023,distance:130,expected:'주의',input:'기준 40 → 100 cm · 측정 130 cm 유지'},
 {id:'distance-only',label:'거리만 바꾸기',raw:1023,distance:60,expected:'위험',input:'기준 100 cm 유지 · 측정 130 → 60 cm'},
 {id:'both',label:'두 입력 함께 바꾸기',raw:0,distance:80,expected:'정상',input:'기준 100 → 40 cm · 측정 60 → 80 cm'},
 {id:'edge-double',label:'기준의 2배와 같을 때',raw:0,distance:80,expected:'정상',input:'80 cm = 40 cm × 2 · 주의 조건은 80 cm 미만'},
 {id:'edge',label:'기준과 같을 때',raw:0,distance:40,expected:'주의',input:'40 cm = 기준 40 cm · 위험 조건은 40 cm 미만'},
 {id:'inside',label:'기준보다 작을 때',raw:0,distance:39,expected:'위험',input:'측정 39 cm < 기준 40 cm'},
];
let fieldSerial=0;
function introView(api){
 const root=document.createElement('div');
 root.className='project-live scarecrow-live scarecrow-field';root.dataset.scarecrowIntro='true';root.dataset.mode='project';
 const fieldId=++fieldSerial;
 const markup=`
 <div class="scarecrow-intro-summary"><strong data-intro-headline></strong><p data-intro-copy></p></div>
 <svg class="scarecrow-field-art" viewBox="0 0 1100 410" preserveAspectRatio="none" role="img" aria-label="밭에서 초음파로 새를 감지하는 허수아비. 감지한 거리와 기준에 따라 모터와 버저가 달라집니다.">
  <defs>
   <linearGradient id="scFieldSky" x2="0%" y2="100%"><stop stop-color="#76cbfa"/><stop offset="1" stop-color="#fff7ce"/></linearGradient>
   <linearGradient id="scFieldGrass" x2="0%" y2="100%"><stop stop-color="#b3df63"/><stop offset="1" stop-color="#69a941"/></linearGradient>
   <linearGradient id="scFieldSoil" x2="0%" y2="100%"><stop stop-color="#fac270"/><stop offset="1" stop-color="#eb9557"/></linearGradient>
   <linearGradient id="scFieldCoat" x2="25%" y2="100%"><stop stop-color="#ffda4a"/><stop offset="1" stop-color="#f3a222"/></linearGradient>
   <linearGradient id="scFieldHat" x2="0%" y2="100%"><stop stop-color="#ffe077"/><stop offset=".63" stop-color="#ffbd35"/><stop offset="1" stop-color="#e99120"/></linearGradient>
   <pattern id="scFieldCheck" width="19" height="19" patternUnits="userSpaceOnUse"><path d="M0 2h19M2 0v19" fill="none" stroke="#fff3a1" stroke-opacity=".79" stroke-width="2.2"/><path d="M0 6h19M6 0v19" fill="none" stroke="#e99822" stroke-opacity=".33"/></pattern>
   <path id="scFieldCloud" d="M9 41a12 12 0 0 1 8-21 20 20 0 0 1 35-9 17 17 0 0 1 26 12 10 10 0 0 1 4 20H14Z"/>
   <g id="scFieldSprout"><path d="M0 11V-8" stroke="#467731" stroke-width="2.3" stroke-linecap="round"/><path d="M0 3q-15-1-14-11 10 0 14 11Zm0 3q2-14 14-14-1 11-14 14Z" fill="#70a943"/></g>
   <g id="scFieldFlower"><circle cx="-4" r="3.5" fill="#fff9d9"/><circle cx="4" r="3.5" fill="#fff9d9"/><circle cy="-4" r="3.5" fill="#fff9d9"/><circle cy="4" r="3.5" fill="#fff9d9"/><circle r="3" fill="#f9ae26"/></g>
  </defs>
  <rect width="1100" height="410" fill="url(#scFieldSky)"/>
  <circle cx="954" cy="82" r="52" fill="#ffed96" opacity=".48"/><circle cx="954" cy="82" r="37" fill="#fff0a5"/>
  <g fill="#fffef5" opacity=".94">
   <use href="#scFieldCloud" transform="translate(66 58) scale(1.42)"/><use href="#scFieldCloud" transform="translate(456 53) scale(.85)"/><use href="#scFieldCloud" transform="translate(763 91) scale(1.24)"/><use href="#scFieldCloud" transform="translate(1014 46) scale(.76)"/>
  </g>
  <path d="M0 184Q120 108 240 154T463 183Q620 99 768 151T1100 152V292H0Z" fill="#a5dba2"/>
  <path d="M0 208Q153 148 314 203Q419 234 550 193T815 193Q951 232 1100 172V410H0Z" fill="url(#scFieldGrass)"/>
  <g fill="#84bb54">
   <path d="M0 235V202q19-24 45-11 7-29 34-23 19 2 29 23 31-5 45 23 24-10 40 5v16Z"/>
   <path d="M1100 246V191q-18-14-37 0-8-29-39-29-28 2-34 28-18-16-40-6-16 7-17 20-21-7-37 11v31Z"/>
  </g>
  <path d="M0 303Q233 229 513 258T1100 243V410H0Z" fill="url(#scFieldSoil)"/>
  <path d="M0 303Q233 229 513 258T1100 243" fill="none" stroke="#fce2a0" stroke-width="5"/>
  <path d="M-55 377q240-87 530-97m-300 150q143-92 371-145m-53 152q59-103 147-145m145 136q-22-91-78-141m368 140q-76-101-281-148" fill="none" stroke="#c77448" stroke-opacity=".54" stroke-width="4" stroke-linecap="round"/>
  <path d="M-35 381q232-86 440-92m147 107q38-69 91-97m396 65q-71-58-179-75" fill="none" stroke="#ffd48b" stroke-width="3" stroke-opacity=".66" stroke-linecap="round"/>
  <g>
   <use href="#scFieldSprout" transform="translate(84 324) scale(.91)"/><use href="#scFieldSprout" transform="translate(149 309) scale(.72)"/><use href="#scFieldSprout" transform="translate(608 351) scale(.89)"/><use href="#scFieldSprout" transform="translate(644 321) scale(.67)"/><use href="#scFieldSprout" transform="translate(756 367) scale(1.03)"/><use href="#scFieldSprout" transform="translate(913 332) scale(.86)"/><use href="#scFieldSprout" transform="translate(973 360) scale(1.12)"/>
   <use href="#scFieldFlower" transform="translate(63 256)"/><use href="#scFieldFlower" transform="translate(115 240) scale(.74)"/><use href="#scFieldFlower" transform="translate(1010 241) scale(1.15)"/><use href="#scFieldFlower" transform="translate(1065 221) scale(.81)"/>
  </g>
  <path d="M0 388q58-20 115 15 35-10 53 7H0Zm1100-20q-68-8-115 42h115Z" fill="#83b94c"/>
  <ellipse cx="327" cy="371" rx="104" ry="15" fill="#7e492f" opacity=".22"/>
  <g data-field-servo class="scarecrow-field-servo" aria-label="허수아비를 회전시키는 파란색 서보모터">
   <title>서보모터 · 흰색 회전 날개와 3선 케이블</title>
   <path d="M374 351h15q12 0 14 13t17 14h8M374 356h14q11 0 13 13t17 14h10M374 361h13q11 0 13 13t17 14h11" fill="none" stroke="#623923" stroke-width="4" stroke-linecap="round"/>
   <path d="M374 351h15q12 0 14 13t17 14h8" fill="none" stroke="#ffcf60" stroke-width="2.8" stroke-linecap="round"/>
   <path d="M374 356h14q11 0 13 13t17 14h10" fill="none" stroke="#f65b50" stroke-width="2.7" stroke-linecap="round"/>
   <rect x="422" y="375" width="15" height="16" rx="3" fill="#3e4254" stroke="#282c42" stroke-width="2"/>
   <rect x="272" y="346" width="111" height="19" rx="5" fill="#3478c4" stroke="#173e78" stroke-width="3"/>
   <circle cx="279" cy="355.5" r="2.5" fill="#b4d9f9"/><circle cx="377" cy="355.5" r="2.5" fill="#b4d9f9"/>
   <rect x="284" y="326" width="86" height="49" rx="7" fill="#2065b8" stroke="#143d74" stroke-width="3.5"/>
   <path d="M289 337v29q0 4 4 4h68m-30-39h28q6 0 6 6v16" fill="none" stroke="#77b4ee" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round"/>
   <rect x="343" y="352" width="17" height="12" rx="2" fill="#b5daf6"/>
   <circle cx="327" cy="328" r="14" fill="#205497" stroke="#143d74" stroke-width="2.5"/>
   <g data-field-servo-horn transform="rotate(0 327 328)">
    <path d="M323 309a4 4 0 0 1 8 0v15h15a4 4 0 0 1 0 8h-15v15a4 4 0 0 1-8 0v-15h-15a4 4 0 0 1 0-8h15Z" fill="#fffef0" stroke="#54718e" stroke-width="1.6"/>
    <g fill="#91a7bb"><circle cx="327" cy="313" r="2.8" fill="#2281cc"/><circle cx="327" cy="343" r="1.6"/><circle cx="312" cy="328" r="1.6"/><circle cx="342" cy="328" r="1.6"/></g>
    <circle cx="327" cy="328" r="4" fill="#5a7898" stroke="#e3effb" stroke-width="1"/>
   </g>
   <rect x="270" y="380" width="114" height="26" rx="13" fill="#f3faff" stroke="#4481b4" stroke-width="2"/>
   <text x="327" y="393" text-anchor="middle" dominant-baseline="central" fill="#153d6c" font-size="19" font-weight="800" font-family="sans-serif">서보모터</text>
  </g>
  <g class="scarecrow-field-actor" data-field-actor>
   <path d="M327 240v88" fill="none" stroke="#283f60" stroke-width="15" stroke-linecap="round"/>
   <path d="M324 265v54" stroke="#708aac" stroke-width="3" stroke-linecap="round"/>
   <g fill="#ac692e" stroke="#774420" stroke-width="3.5" stroke-linejoin="round">
    <path d="M235 175q-18-16-28-14-7 3 7 13-21-12-24-5-3 6 18 14-22-4-24 2-1 8 22 10-19 0-16 7 4 5 18 1l22-7Z"/>
    <path d="M415 175q18-16 28-14 7 3-7 13 21-12 24-5 3 6-18 14 22-4 24 2 1 8-22 10 19 0 16 7-4 5-18 1l-22-7Z"/>
   </g>
   <path d="M238 166q40 8 67-4h48q29 10 62 2 10 14 6 38-24 8-52-2l6 66q-49 14-96 0l5-65q-29 4-55-5-3-14 9-30Z" fill="url(#scFieldCoat)" stroke="#935321" stroke-width="4" stroke-linejoin="round"/>
   <path d="M238 166q40 8 67-4h48q29 10 62 2 10 14 6 38-24 8-52-2l6 66q-49 14-96 0l5-65q-29 4-55-5-3-14 9-30Z" fill="url(#scFieldCheck)"/>
   <path d="M289 204q1 34-4 53m78-53 5 54" stroke="#b47224" stroke-opacity=".55" stroke-width="2" fill="none"/>
   <path d="M303 156q22 11 51 0l6 13q-2 10-23 14l13 22-16 1-9-17-10 16-15-4 16-21q-18-4-20-11Z" fill="#ef5637" stroke="#a4332d" stroke-width="3" stroke-linejoin="round"/>
   <ellipse cx="326" cy="175" rx="10" ry="8" fill="#ff7350" stroke="#a4332d" stroke-width="2.5"/>
   <circle cx="325" cy="221" r="4.4" fill="#714628"/><circle cx="326" cy="239" r="4.4" fill="#714628"/>
   <path d="M254 99q1-17 30-25l88-1q29 10 29 27 0 18-73 20-78-1-74-21Z" fill="#a76126" stroke="#935222" stroke-width="4"/>
   <path d="M282 108q1-41 46-41 45 1 47 41v15q-2 42-45 43-45-1-48-38Z" fill="#ffe1b7" stroke="#9d5e35" stroke-width="3.4"/>
   <path d="M282 109q2-39 47-42 39 5 46 32l-6 22q-11-3-16-18-9 9-25-7 0 14-14 12-8 0-13-11-5 14-16 17Z" fill="#794426"/>
   <path d="M250 93q8-22 40-28 10-41 45-40 36 1 46 43 21 9 26 29 1 8-11 8-30-18-65-19-44-1-74 20-9 3-7-13Z" fill="url(#scFieldHat)" stroke="#a75f19" stroke-width="4" stroke-linejoin="round"/>
   <path d="M292 63q49-9 87 5l5 10q-47-17-96-5Z" fill="#e98e24"/>
   <path d="M313 56q6-20 17-24m17 2q10 10 14 25m-102 35q30-17 67-18 42-2 72 19" fill="none" stroke="#ffe78a" stroke-width="3" stroke-linecap="round"/>
   <g fill="#432b23"><ellipse cx="312" cy="121" rx="4.9" ry="6.3"/><ellipse cx="349" cy="121" rx="4.9" ry="6.3"/></g>
   <g fill="#f5a184" opacity=".8"><circle cx="299" cy="134" r="6.2"/><circle cx="361" cy="134" r="6.2"/></g>
   <path d="M327 130q4-7 8 0-3 4-8 0Z" fill="#ef945b"/><path d="M321 141q9 10 19-1" fill="none" stroke="#693a2b" stroke-width="3" stroke-linecap="round"/>
   <g transform="translate(350 210)">
    <rect width="47" height="24" rx="4" fill="#107cb8" stroke="#174c70" stroke-width="2.5"/>
    <g fill="#a9c8d8" stroke="#eaf8f7" stroke-width="1.75"><circle cx="12" cy="12" r="8"/><circle cx="35" cy="12" r="8"/></g>
    <g fill="#2e5369"><circle cx="12" cy="12" r="4.5"/><circle cx="35" cy="12" r="4.5"/></g>
   </g>
  </g>
  <path class="scarecrow-field-distance-line" data-field-distance-line d="M397 221H880" stroke="#3b849d" stroke-width="2.7" stroke-dasharray="9 8" opacity=".83"/>
  <g class="scarecrow-field-echo" aria-hidden="true" fill="none" stroke="#e8fcff" stroke-width="6" stroke-linecap="round">
   <path d="M408 210q14 11 0 22"/><path d="M427 202q27 19 0 38"/><path d="M448 194q38 27 0 54"/>
  </g>
  <g class="scarecrow-field-bird" data-field-bird>
   <g class="scarecrow-field-bird-body" stroke="#274661" stroke-width="2.8" stroke-linejoin="round">
    <path d="M59 4q24 1 40-14l-12 22-23 3Z" fill="#507da4"/>
    <path d="M0 4q-1-17 17-20 13-1 20 13 18-3 36 5-8 24-32 25Q8 27 0 4Z" fill="#527fab"/>
    <path d="M11 12q22 6 43 2 7 1 10 5-14 11-31 7a29 29 0 0 1-22-14Z" fill="#c5dded" stroke="none"/>
    <path class="scarecrow-field-wing" d="M28 9q9-28 48-42-4 27-27 45-8 5-21-3Z" fill="#77a8cf"/>
    <path d="m0-1-13 5L2 9Z" fill="#ffc350" stroke="#9b5c24"/>
    <circle cx="14" cy="-4" r="3.2" fill="#24354a" stroke="none"/><circle cx="13" cy="-5" r="1" fill="white" stroke="none"/>
   </g>
  </g>
  <g transform="translate(443 342)">
   <ellipse cx="27" cy="29" rx="34" ry="9" fill="#7e492f" opacity=".19"/>
   <path d="M-4 20 38 12l19 15-50 6Z" fill="#368568" stroke="#255843" stroke-width="2.5" stroke-linejoin="round"/>
   <path d="M8 5q18-11 39 0v14q-8 13-31 7L8 20Z" fill="#334058" stroke="#23354b" stroke-width="2.5"/>
   <ellipse cx="27" cy="6" rx="19" ry="9" fill="#65748b" stroke="#23354b" stroke-width="2.5"/><ellipse cx="27" cy="6" rx="5" ry="2.8" fill="#23354b"/>
   <g class="scarecrow-field-sound" transform="translate(51 -9)" fill="none" stroke="#ffe250" stroke-width="5" stroke-linecap="round" style="paint-order:stroke">
    <path d="M0 3q15 12 0 24m14-30q24 18 0 36m16-45q31 25 0 50" style="filter:drop-shadow(0 1px 1px #955321)"/>
   </g>
  </g>
  <g data-field-dial-example style="display:none">
   <rect x="635" y="24" width="272" height="100" rx="18" fill="#fffefa" stroke="#71a3b5" stroke-width="2.5"/>
   <text x="658" y="51" fill="#15537c" font-size="20" font-weight="800" font-family="sans-serif" data-field-fixed></text>
   <text x="658" y="81" fill="#a05114" font-size="21" font-weight="800" font-family="sans-serif" data-field-changing></text>
   <text x="658" y="107" fill="#815219" font-size="20" font-weight="800" font-family="sans-serif" data-field-dial-state>주의</text>
  </g>
 </svg>
 <div class="scarecrow-field-meters">
  <label class="scarecrow-field-dial">
   <svg viewBox="400 0 600 650" aria-hidden="true"><image href="${api.image('RotationSensor.png')}" width="1536" height="1024"/>
    <g transform="translate(644 220)"><g data-field-knob><circle r="157" fill="#313d47" stroke="#222a30" stroke-width="16"/><path d="M0-123v58" stroke="#fff" stroke-width="23" stroke-linecap="round"/></g></g>
   </svg>
   <span><b>가변저항 · 감지 기준 거리 <output data-threshold>40</output> cm</b><input data-dial type="range" min="0" max="1023" value="0" aria-label="감지 기준 거리 조절 (가변저항 A0)"></span>
  </label>
  <span class="scarecrow-field-measured">초음파 · 측정 거리 <output data-distance>130</output> cm</span>
  <span class="project-status">정상</span>
  <span class="scarecrow-field-note" data-note>무음</span>
 </div>
 <input type="hidden" data-distance-input value="130"><button type="button" class="project-auto" hidden></button>`;
 root.innerHTML=markup.replace(/scField[A-Z][A-Za-z]+/g,name=>name+'-'+fieldId);
 return root;
}
function view(api,mode){
 if(mode==='intro')return introView(api);
 const root=document.createElement('div');
 root.className='project-live scarecrow-live'+(api.popup?' scarecrow-compact':'');
 const completion=mode==='completion-distance'?'distance':mode==='completion-dial'?'dial':null;
 root.dataset.mode=mode==='verify'||completion?'project':mode;
 if(completion)root.dataset.completionCase=completion;
 if(mode==='verify')root.dataset.scarecrowVerification='true';
 root.innerHTML=`
 <div class="scarecrow-demo-flow">
  <section class="scarecrow-demo-group" aria-label="입력">
   <p class="scarecrow-demo-caption">입력 · 기준 설정과 거리 측정</p>
   <div class="scarecrow-demo-cards">
    <article class="scarecrow-demo-device">
     <h3>가변저항 <small>A0</small></h3><figure data-photo="RotationSensor.png"></figure>
     <label>가변저항 값 <input data-dial type="range" min="0" max="1023" value="0" aria-label="가변저항 입력값"></label>
     <p class="scarecrow-demo-value"><b data-raw>0</b> → 기준 <output data-threshold>40</output> cm</p>
    </article>
    <article class="scarecrow-demo-device">
     <h3>초음파 센서 <small>D7·D6</small></h3><figure data-photo="HC-SR04.png"><span class="scarecrow-near-indicator" aria-hidden="true"></span></figure>
     <label>새의 거리 <input data-distance-input type="range" min="2" max="400" value="130" aria-label="새와 센서 사이 거리"></label>
     <p class="scarecrow-demo-value">측정 <output data-distance>130</output> cm</p>
    </article>
   </div>
  </section>
  <span class="scarecrow-demo-arrow" aria-hidden="true">→</span>
  <section class="scarecrow-demo-compare" aria-label="거리와 기준 비교">
   <p class="scarecrow-demo-caption">판단 · 거리 비교</p>
   <output class="project-status">정상</output><p data-comparison>130 ≥ 80 cm</p>
   <p class="scarecrow-rules">기준 미만 위험<br>기준의 2배 미만 주의<br>그 외 정상</p>
  </section>
  <span class="scarecrow-demo-arrow" aria-hidden="true">→</span>
  <section class="scarecrow-demo-group" aria-label="출력">
   <p class="scarecrow-demo-caption">출력 · 두 장치의 동작</p>
   <div class="scarecrow-demo-cards">
    <article class="scarecrow-demo-device">
     <h3>서보모터 <small>D3</small></h3><figure class="project-servo"></figure>
     <p class="scarecrow-demo-value"><output data-angle>0</output>° <span data-motion>좌우 탐색</span></p>
    </article>
    <article class="scarecrow-demo-device scarecrow-buzzer">
     <h3>수동버저 <small>D11</small></h3><figure data-photo="buzzer.png"><span class="scarecrow-sound-wave" aria-hidden="true">)))</span></figure>
     <p class="scarecrow-demo-value" data-note>무음</p>
    </article>
   </div>
  </section>
 </div>
 <div class="scarecrow-demo-actions">
  <div class="scarecrow-demo-presets" aria-label="시연 입력 예시"></div>
  <button type="button" class="project-auto" aria-pressed="false">자동 시연</button>
  <span class="scarecrow-output-phase" data-running>정상 탐색 중</span>
 </div>`;
 root.querySelectorAll('[data-photo]').forEach(figure=>{const img=document.createElement('img');img.src=api.image(figure.dataset.photo);img.alt='';figure.prepend(img);});
 root.querySelector('.project-servo').append(api.servoPhoto());
 for(const {id,label} of mode==='verify'?verificationSteps:demoSteps){const btn=document.createElement('button');btn.type='button';btn.dataset.preset=id;btn.textContent=label;btn.setAttribute('aria-pressed','false');root.querySelector('.scarecrow-demo-presets').append(btn);}
 if(completion){
  root.querySelectorAll('input[type=range]').forEach(input=>{input.disabled=true;});
  root.querySelector('.scarecrow-demo-presets').hidden=true;
  root.querySelector('.project-auto').hidden=true;
  const caption=document.createElement('strong');
  caption.className='scarecrow-completion-caption';
  caption.textContent=completion==='distance'?'① 가변저항 고정 · 새의 거리만 변화':'② 초음파 거리 고정 · 가변저항만 변화';
  root.querySelector('[data-running]').before(caption);
  const knob=document.createElement('span');
  knob.className='scarecrow-completion-knob';knob.setAttribute('aria-hidden','true');
  root.querySelector('[data-photo="RotationSensor.png"]').append(knob);
 }
 return root;
}
function run(scope){
 const root=scope.host.querySelector('.scarecrow-live'),dial=root.querySelector('[data-dial]'),distance=root.querySelector('[data-distance-input]');
 const auto=root.querySelector('.project-auto'),voice=Symbol('scarecrow-preview'),presetButtons=[...root.querySelectorAll('[data-preset]')];
 let automatic=false,tick=0,active=null,phase=0,remaining=0,scan=0,step=0,stepAt=0;
 const {mode,completionCase}=root.dataset,intro=root.hasAttribute('data-scarecrow-intro');
 if(completionCase==='dial')distance.value=90;
 let introPhase=0,manualDial=false,dialCuedAt=0;
 let designCase=null,designStartedAt=0,fixedVerification=false,verificationAudible=false;
 const isDialStep=()=>intro&&introPhase===dialCue;
 const verification=root.hasAttribute('data-scarecrow-verification');
 const inputs=intro?[...distanceCases,{raw:0,distance:60},{raw:1023,distance:60}]:verification?verificationSteps:demoSteps;
 function write(name,value){const target=root.querySelector('[data-'+name+']');if(target)target.textContent=value;}
 function setAuto(on){automatic=on;auto.textContent=on?'자동 시연 정지':'자동 시연';auto.setAttribute('aria-pressed',on);}
 function loadStep(index){const input=inputs[index];if(!manualDial)dial.value=input.raw;distance.value=input.distance;step=index;stepAt=tick;}
 function paint(advance=false){
  const data=projectLessonData.evaluate(+dial.value,+distance.value);
  const entered=!active&&data.state!=='정상'&&mode==='project'&&(!intro||introPhase>0);
  if(entered){active=data.state;phase=0;remaining=0;}
  if(active&&advance&&!entered){
   const half=active==='위험'?2:5,count=active==='위험'?5:3;
   remaining++;
   if(remaining>=half){remaining=0;phase++;if(phase>=count*2){active=null;phase=0;}}
  }
  if(!active&&advance&&mode==='project')scan=(scan+1)%40;
  let busy=active?1:0,angle=scan<20?0:180,note='무음',hz=0,motion='좌우 탐색';
  if(mode==='outputCheck'){
   const cycle=Math.floor(tick/5)%7;angle=cycle<4?[90,180,90,0][cycle]:0;motion='동작 확인';
   if(cycle>=4){const i=cycle-4;note='4옥타브 '+['도','미','솔'][i];hz=[261.6256,329.6276,391.9954][i];}
  }else if(active){
   const risk=active==='위험';
   angle=phase%2===0?(risk?45:0):(risk?135:180);
   hz=risk?523.2511:261.6256;note=risk?'높은 도 · 0.2초':'낮은 도 · 0.5초';motion=active+' 동작';
  }else if(mode==='inputCheck'){
   busy=0;motion='입력 확인';note='출력 대기';
  }
  root.dataset.state=mode==='inputCheck'?'입력 확인':mode==='outputCheck'?'출력 확인':data.state;
  root.dataset.active=active||'';root.dataset.sound=hz?'on':'off';
  write('raw',data.raw);write('distance',data.distance);
  if(completionCase)root.style.setProperty('--sc-completion-turn',(data.raw/1023*260-130)+'deg');
  const threshold=Number(data.threshold.toFixed(1)),twice=Number((data.threshold*2).toFixed(1));
  write('threshold',threshold);write('angle',angle);write('motion',motion);write('note',note);
  write('comparison',mode==='outputCheck'?'서보·버저 개별 점검':data.state==='위험'?`${data.distance} < ${threshold} cm`:data.state==='주의'?`${threshold} ≤ ${data.distance} < ${twice} cm`:`${data.distance} ≥ ${twice} cm`);
  write('running',mode==='inputCheck'?'센서 입력값 확인':mode==='outputCheck'?'출력값 확인':active?(active===data.state?`${active} 함수 실행 중`:`이전 ${active} 함수가 끝나면 다시 판단`):'정상 탐색 중');
  root.querySelector('.project-status').textContent=mode==='inputCheck'?'입력 확인':mode==='outputCheck'?'출력 확인':data.state;
  root.querySelector('.scarecrow-near-indicator')?.style.setProperty('--distance-position',44+Math.min(data.distance,200)*.24+'%');
  if(intro){
   const x=440+Math.min(data.distance,160)*3.4;
   root.querySelector('[data-field-bird]').style.transform=`translate(${x}px,218px)${designCase?' scale(1.65)':''}`;
   const actor=root.querySelector('[data-field-actor]');
   const lean=(angle-90)*.11, face=1-Math.abs(angle-90)/300, radians=lean*Math.PI/180;
   actor.style.setProperty('--scarecrow-lean',lean+'deg');
   actor.style.setProperty('--scarecrow-face',face);
   root.querySelector('[data-field-servo-horn]').setAttribute('transform',`rotate(${angle} 327 328)`);
   // Keep the distance guide and pulse attached to the sensor while the body turns.
   const dx=(397-327)*face,dy=222-328;
   const sourceX=327+dx*Math.cos(radians)-dy*Math.sin(radians);
   const sourceY=328+dx*Math.sin(radians)+dy*Math.cos(radians);
   root.querySelector('[data-field-distance-line]').setAttribute('d',`M${sourceX} ${sourceY}L${x-(designCase?22:12)} 222`);
   root.querySelector('.scarecrow-field-echo').setAttribute('transform',`translate(${sourceX-397} ${sourceY-222})`);
   root.querySelector('[data-field-knob]').setAttribute('transform',`rotate(${data.raw/1023*240-120})`);
   if(introPhase===distanceCue||isDialStep()){
    write('field-fixed',isDialStep()?'새의 거리 60 cm · 그대로':'감지 기준 40 cm · 그대로');
    write('field-changing',isDialStep()?`감지 기준 ${threshold} cm`:`새의 거리 ${data.distance} cm`);
    const meter=root.querySelector('[data-field-dial-state]');
    meter.textContent=isDialStep()&&data.state==='위험'?'주의 → 위험':data.state;
    meter.setAttribute('fill',data.state==='위험'?'#9c3025':data.state==='주의'?'#815219':'#386226');
   }
  }
  root.querySelector('.servo-actual-horn')?.setAttribute('transform','rotate('+(angle-90)+' 230 536)');
  for(const [index,btn] of presetButtons.entries())btn.setAttribute('aria-pressed',inputs[index].raw===data.raw&&inputs[index].distance===data.distance);
  buzzerAudio.update(voice,scope.audible!==false&&(!fixedVerification||verificationAudible)?hz:0);
  root.snapshot={...data,busy,angle,note,active};
 }
 dial.oninput=()=>{if(intro)manualDial=true;else setAuto(false);paint();};
 distance.oninput=()=>{if(!intro)setAuto(false);paint();};
 presetButtons.forEach((btn,index)=>{btn.onclick=()=>{setAuto(false);loadStep(index);paint();};});
 auto.onclick=()=>{if(automatic)setAuto(false);else{setAuto(true);loadStep(0);paint();}};
 scope.interval(()=>{
  tick++;
  if(intro&&introPhase===0)return;
  const sweep=designCase||completionCase;
  if(sweep){
   const cycle=((tick-designStartedAt)%104)/104,progress=1-Math.abs(2*cycle-1);
   if(sweep==='distance'){dial.value=0;distance.value=Math.round(130-110*progress);}
   else{distance.value=completionCase?90:60;dial.value=Math.round(1023*progress);}
   paint(true);return;
  }
  if(isDialStep()&&!manualDial){
   const elapsed=tick-dialCuedAt;
   if(elapsed>20)dial.value=Math.round(1023*Math.min(1,(elapsed-20)/24));
  }
  if(automatic&&tick-stepAt>=33&&(!active||(!intro&&tick-stepAt>=58)))loadStep((step+1)%(intro&&introPhase===distanceCue?distanceCases.length:inputs.length));
  paint(true);
 },100);
 if(mode!=='project'){auto.hidden=true;root.querySelector('.scarecrow-demo-presets').hidden=true;}
 const setIntroPhase=index=>{
  introPhase=index;
  root.dataset.introPhase=String(index);
  // Each narrated step starts an independent test. The looping demo then follows the original blocking functions.
  active=null;phase=remaining=scan=0;manualDial=false;
  setAuto(index===distanceCue||index===overviewCue);
  loadStep(index===dialCue?1:0);
  dial.disabled=index===distanceCue||index===dialCue;
  dialCuedAt=tick;
  root.querySelector('[data-field-dial-example]').style.display=dial.disabled?'':'none';
  const explanations=[
   {headline:'무엇을 바꾸면 동작이 달라질까요?',copy:'다음을 눌러 새의 거리와 가변저항의 감지 기준을 하나씩 바꿔 보세요.'},
   {headline:'1. 기준 고정 · 새의 거리 바꾸기',copy:'가변저항의 기준은 40 cm 그대로입니다. 새가 130 → 60 → 20 cm로 가까워지면 정상 → 주의 → 위험으로 바뀝니다.'},
   {headline:'2. 거리 고정 · 가변저항 돌리기',copy:'새는 60 cm에 그대로 있습니다. 가변저항의 기준만 40 → 100 cm로 높이면 주의에서 위험으로 바뀝니다.'},
   {headline:'완성 시연',copy:'새의 거리와 감지 기준에 따라 서보모터와 버저가 다르게 동작합니다.'}
  ];
  const explanation=explanations[index];
  write('intro-headline',explanation.headline);
  write('intro-copy',explanation.copy);
  paint();
 };
 function setDesignCase(kind){
  designCase=kind;setIntroPhase(overviewCue);setAuto(false);
  root.dataset.designCase=kind;designStartedAt=tick;
  dial.value=0;distance.value=kind==='distance'?130:60;
  dial.disabled=true;paint();
 }
 if(intro)setIntroPhase(0);else paint();
 scope.cleanup(()=>{dial.oninput=distance.oninput=null;buzzerAudio.clear(voice);});
 if(intro)return {setIntroPhase,setDesignCase,playOverview:()=>setIntroPhase(overviewCue)};
 if(verification)return {
  setVerificationAudio(audible){
   if(audible&&!verificationAudible){active=null;phase=remaining=0;}
   verificationAudible=audible;paint();
  },
  setVerificationCondition(input){
   fixedVerification=true;verificationAudible=false;
   tick=0;active=null;phase=remaining=scan=0;
   dial.value=input.raw;distance.value=input.distance;paint();
  }
 };

}
window.ScarecrowSimulation={view,run,introPhaseCount,verificationSteps};
})();

