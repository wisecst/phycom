/* Shared staff for the Do–Mi–Sol exercise. */
(() => {
'use strict';
function triadScoreSVG(){
 const bottom=220,spacing=32,xs=[280,580,880],ys=[bottom+spacing,bottom,bottom-spacing];
 let s='<svg class="triad-score" viewBox="0 0 1160 380" role="img" aria-label="높은음자리표 오선보: 4옥타브 도, 미, 솔"><title>도4 → 미4 → 솔4 · 각 0.5초</title>';
 for(let i=0;i<5;i++)s+=`<path class="staff-line" d="M 75 ${bottom-i*spacing} H 1100"/>`;
 s+='<text x="92" y="226" font-size="150" fill="#243447">𝄞</text>';
 ['도','미','솔'].forEach((note,i)=>{const x=xs[i],y=ys[i];
  s+=`<g class="triad-note" data-note="${i}" aria-label="${note}4"><circle class="note-halo" cx="${x}" cy="${y}" r="35"/>`;
  if(i===0)s+=`<path d="M ${x-34} ${y} H ${x+34}" fill="none" stroke-width="3"/>`;
  s+=`<ellipse cx="${x}" cy="${y}" rx="22" ry="15" transform="rotate(-15 ${x} ${y})"/><path d="M ${x+20} ${y} V ${y-92}" fill="none" stroke-width="4"/><text class="note-label" x="${x}" y="342" text-anchor="middle">${note}</text></g>`;
 });return s+'</svg>';
}

window.EntryTriadScore = {
 svg:triadScoreSVG,
 highlight(root, active){root.querySelectorAll('.triad-note').forEach((note,i)=>note.classList.toggle('playing',i===active));}
};
})();
