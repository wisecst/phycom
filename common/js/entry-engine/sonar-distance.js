/* One shared sensor-to-palm distance model for the lesson and its project checks. */
(() => {
 'use strict';
 const sensor = new URL('../../../assets/images/HC-SR04.png', document.currentScript.src).href;
 const entrybot = new URL('../../../assets/images/entrybot.png', document.currentScript.src).href;
 const hand = '<svg viewBox="0 0 64 73" aria-hidden="true"><path d="M23 67c0-7-2-10-6-15L6 39c-2-3-1-7 2-8 2-1 4 0 6 2l7 8V14a4 4 0 0 1 8 0v19-24a4 4 0 0 1 8 0v24-21a4 4 0 0 1 8 0v23-17a4 4 0 0 1 8 0v26c0 8-2 13-6 18v5Z"/><path class="ultra-palm-crease" d="M24 46c4-2 8-2 11 2m-9 7c5-4 11-5 17-4"/></svg>';
 function view({compact=false}={}) {
  const el=document.createElement('section');
  el.className='sonar-distance-demo';
  if(compact)el.dataset.compact='';
  el.innerHTML='<div class="sonar-distance-face"><img alt="초음파 센서"><div class="sonar-distance-track"><span class="sonar-distance-line"></span><span class="sonar-distance-hand" role="img" aria-label="손바닥">'+hand+'</span></div><figure class="sonar-distance-speaker"><output class="ec-speech-bubble sonar-distance-bubble" aria-label="엔트리봇이 말하는 거리"><span data-sonar-value>20</span> cm</output><img alt="엔트리봇"></figure></div>'+(compact?'':'<label>손바닥 거리 직접 조절 <input type="range" min="2" max="40" value="20" aria-label="손바닥까지의 거리"></label>');
  el.querySelector('.sonar-distance-face>img').src=sensor;
  el.querySelector('.sonar-distance-speaker img').src=entrybot;
  return el;
 }
 function run({host,interval,cleanup}) {
  const el=host.querySelector('.sonar-distance-demo'),range=el.querySelector('input');
  let distance=27, direction=-1, heldUntil=0;
  const paint=()=>{
   const cm=Math.round(distance);
   el.dataset.distance=String(cm);
   el.style.setProperty('--sonar-travel', ((distance-2)/38).toFixed(3));
   el.querySelector('[data-sonar-value]').textContent=cm;
   if(range)range.value=cm;
  };
  const manual=()=>{distance=Number(range.value);heldUntil=performance.now()+1200;paint();};
  if(range){range.addEventListener('input',manual);cleanup(()=>range.removeEventListener('input',manual));}
  paint();
  interval(()=>{
   if(performance.now()<heldUntil)return;
   distance=Math.min(40,Math.max(2,distance+direction*.6));
   if(distance===2||distance===40)direction*=-1;
   paint();
  },50);
 }
 window.SonarDistancePreview={view,run};
})();
