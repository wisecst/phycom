/* The common DeviceConcept popup owns opening, closing and cleanup. */
(()=>{'use strict';
const roundTrip=cm=>Math.round(cm*20000/343),format=n=>n.toLocaleString('en-US');
const origin=302,speed=290;
const examples=[{name:'가까운 물체',cm:10,y:105},{name:'먼 물체',cm:20,y:299}];
const markers=[['send','#147b9e'],['echo','#a55b09']];
function lane({name,cm,y},sensor){
 const distance=cm*27,end=origin+distance,returnY=y+66;
 return `<g data-lane data-length="${distance}" data-y="${y}">
 <rect class="ultra-lane-card" x="5" y="${y-94}" width="1190" height="182" rx="22"/>
 <text class="ultra-lane-title" x="36" y="${y-51}">${name} · ${cm} cm</text>
 <image href="${sensor}" x="36" y="${y-17}" width="215" height="93"/>
 <path class="ultra-path ultra-send" d="M${origin} ${y}H${end}" marker-end="url(#ultra-principle-send)"/>
 <path class="ultra-path ultra-reflect" d="M${end} ${y}V${returnY}"/>
 <path class="ultra-path ultra-echo" d="M${end} ${returnY}H${origin}" marker-end="url(#ultra-principle-echo)"/>
 <rect class="ultra-obstacle-shape" x="${end+8}" y="${y-19}" width="31" height="104" rx="8"/>
 <text class="ultra-obstacle-label" x="${end+24}" y="${y-32}" text-anchor="middle">물체</text>
 <circle data-pulse r="11" hidden/>
 <g class="ultra-trip-time"><rect x="940" y="${y-30}" width="223" height="110" rx="18"/>
 <text x="1051" y="${y+7}" text-anchor="middle">왕복 시간</text>
 <text class="ultra-trip-value" x="1051" y="${y+57}" text-anchor="middle">약 ${format(roundTrip(cm))} μs</text></g>
 </g>`;
}
function view(){
 const el=document.createElement('div'),sensor=document.querySelector('#pinRoles').dataset.moduleImage;
 el.className='ultra-operation';
 el.innerHTML=`<header class="pot-principle-heading"><h3>초음파 센서는 어떻게 거리를 잴까?</h3>
 <p>초음파를 보내고, 물체에 반사되어 돌아올 때까지의 <strong>왕복 시간</strong>을 잽니다.</p></header>
 <div class="ultra-path-key"><span><b>→</b> 보내기 <small>Trig 신호</small></span><span><b>←</b> 돌아오기 <small>Echo 신호로 시간 측정</small></span></div>
 <div class="ultra-principle-visual"><svg viewBox="0 0 1200 395" role="img" aria-label="10 cm 물체는 왕복 약 583 마이크로초, 20 cm 물체는 약 1,166 마이크로초">
 <defs>${markers.map(([id,color])=>`<marker id="ultra-principle-${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${color}"/></marker>`).join('')}</defs>
 ${examples.map(example=>lane(example,sensor)).join('')}</svg></div>
 <div class="ultra-principle-summary"><p><strong>멀수록 왕복 시간이 길어요.</strong><span>거리 = 소리의 속력 × 왕복 시간 ÷ 2</span></p>
 <div class="ultra-operation-controls"><button type="button" data-replay>↻ 다시 재생</button> <button type="button" data-operation-next>다음 →</button></div></div>
 <p class="ultra-observation-speed">초음파의 움직임은 느리게 표현했으며, 왕복 시간은 20℃ 기준입니다.</p>`;
 return el;
}
function run({host,interval,cleanup}){
 const el=host.firstElementChild,button=el.querySelector('[data-replay]'),lanes=[...el.querySelectorAll('[data-lane]')];
 const next=el.querySelector('[data-operation-next]');
 const runTime=Math.max(...lanes.map(lane=>2*Number(lane.dataset.length)))/speed*1000;
 const cycle=runTime+750;
 let started=null;
 function paint(now){
  if(started===null)return;
  const travel=(Math.max(0,now-started)%cycle)/1000*speed;
  for(const lane of lanes){
   const length=+lane.dataset.length,y=+lane.dataset.y,pulse=lane.querySelector('[data-pulse]');
   const received=travel>=2*length,returning=travel>=length;
   pulse.toggleAttribute('hidden',received);
   lane.dataset.received=String(received);
   if(received)continue;
   pulse.setAttribute('cx',origin+(returning?2*length-travel:travel));
   pulse.setAttribute('cy',returning?y+66:y);
   pulse.setAttribute('fill',markers[returning?1:0][1]);
  }
 }
 function replay(){started=performance.now();el.dataset.playing='true';paint(started)}
 button.addEventListener('click',replay);
 const advance=()=>window.ultraLesson?.next();
 next.addEventListener('click',advance);
 // Opening this pane is an intentional Next or sensor click; replay until it closes.
 replay();
 interval(()=>paint(performance.now()),40);
 cleanup(()=>{started=null;el.dataset.playing='false';button.removeEventListener('click',replay);next.removeEventListener('click',advance);});
}
window.ultraPrinciple={view,run,roundTrip};
})();
