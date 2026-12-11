/* Model PDF 8–11 lesson activities; use the existing project adapter and execution resources. */
(()=>{'use strict';
function mountConnections(D,config,controls){
 const workspace=document.getElementById('workspace'),breadboard=workspace.querySelector('#breadboard');
 const railKey=document.createElement('div');railKey.className='scarecrow-rail-key';
 for(const [rail,label] of Object.entries(MultiModuleCircuit.powerLabels.module)){
  const token=document.createElement('span');token.className='scarecrow-rail-'+rail;token.textContent=label;railKey.append(token);
 }
 breadboard.append(railKey);
 const boardKey=document.createElement('div');boardKey.className='scarecrow-board-key';
 for(const [rail,pin] of [['plus','5V'],['minus','GND']]){
  const token=document.createElement('span');token.className='scarecrow-board-'+rail;token.textContent=pin+' → '+(rail==='plus'?'+':'−');boardKey.append(token);
 }
 workspace.querySelector('#board').append(boardKey);
 return ProjectPinConnections.mount({title:D.title,config,devices:D.devices,workspace,controls});
}
function mountTextbook(controls,src){
 const trigger=document.createElement('button');
 trigger.type='button';trigger.className='entry-goal-btn scarecrow-textbook-trigger';
 trigger.textContent='교과서 106쪽 회로 보기';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','scarecrowTextbookCircuit');
 controls.append(trigger);
 const popup=document.createElement('dialog');popup.id='scarecrowTextbookCircuit';
 popup.className='phycom-pin-window';popup.setAttribute('aria-labelledby','scarecrowTextbookTitle');
 popup.innerHTML='<div class="pin-content"><button type="button" class="pin-close" aria-label="교과서 회로 닫기">×</button><div class="pin-title" id="scarecrowTextbookTitle" role="heading" aria-level="2">교과서 106쪽 · 빙글빙글 허수아비 회로</div><div class="scarecrow-textbook-figure"><img alt="교과서 106쪽 빙글빙글 허수아비의 회로 연결 그림"></div></div>';
 const close=popup.querySelector('.pin-close'),image=popup.querySelector('img');
 controls.after(popup);
 trigger.onclick=()=>{
  if(popup.open)return;
  const {width=1600,sidebar=0}=window.lessonStage?.design||{};
  popup.style.width=Math.min(1250,(width-sidebar)*.98)+'px';
  popup.style.marginLeft=sidebar+(width-sidebar-parseFloat(popup.style.width))/2+'px';
  if(!image.getAttribute('src'))image.src=src;
  popup.showModal();
  close.focus();
 };
 close.onclick=()=>popup.close();
 popup.addEventListener('close',()=>trigger.focus({preventScroll:true}));
 popup.addEventListener('click',event=>{if(event.target===popup)popup.close()});
 popup.addEventListener('keydown',event=>{
  if(lessonUI.direction(event)){event.preventDefault();popup.close()}
  event.stopPropagation();
 });
 return popup;
}
function mount({E,pages,show,model,image,servoPhoto,config,controllers,result}){const D=projectLessonData;let scope=null;const circuitBody=pages[1].querySelector('.device-explanation-body'),controls=document.createElement('div');controls.className='project-group-controls';
 const caption=circuitBody.querySelector('.explanation-context');caption.textContent='가변저항 A0 · 서보모터 D3 · 초음파 Trig D7 / Echo D6 · 수동버저 D11';
 caption.after(controls);
 const textbook=mountTextbook(controls,image('scarecrow-textbook-circuit.jpg'));
 const connections=mountConnections(D,config,controls);
 D.circuitNext=direction=>{
  if(textbook.open){if(direction>0)textbook.close();return true;}
  return connections.next(direction);
 };
 const implementation=pages.find(page=>page.id==='solve'),implementationController=controllers.get(pages.indexOf(implementation));
 if(implementationController){
  for(const mode of ['completion-distance','completion-dial']){
   implementationController.execution.definitions[mode]=result(implementation,mode,true);
  }
  const stage=implementation.querySelector('.entry-stage'),safeConditionNote=document.createElement('span');
  safeConditionNote.className='scarecrow-safe-condition-note';
  safeConditionNote.textContent='안전 상태';
  const program=implementationController.program,branchLayer=document.createElement('div');
  branchLayer.className='scarecrow-control-notes';
  branchLayer.hidden=true;stage.append(branchLayer);
  const branchNotes=[
   ['risk-call','위험','risk','허수아비 빠르게 움직임','경보음 높은음'],
   ['warning-call','주의','warning','허수아비 중간속도 움직임','경보음 낮은음'],
   ['clear-busy','경보상태를 0으로 정하기','safe','안전 상태','허수아비 천천히 움직임']
  ].map(([id,label,kind,first,second])=>{
   const note=document.createElement('aside');
   note.id='scarecrow-control-note-'+id;note.className='scarecrow-control-note';note.dataset.kind=kind;
   note.setAttribute('aria-label',label+': '+first+' · '+second);
   const line1=document.createElement('strong'),line2=document.createElement('span');
   line1.textContent=first;line2.textContent=second;note.append(line1,line2);branchLayer.append(note);
   return {id,note};
  });
  function placeBranchNotes(){
   const show=!!implementationController.states[implementationController.index].controlBranchNotes;
   branchLayer.hidden=!show;
   if(!show||!implementation.classList.contains('active'))return;
   const bounds=branchLayer.getBoundingClientRect(),clip=program.getBoundingClientRect();
   const sx=bounds.width/branchLayer.offsetWidth,sy=bounds.height/branchLayer.offsetHeight;
   if(!sx||!sy)return;
   for(const {id,note} of branchNotes){
    const block=implementationController.renderer.blocks.get(id)?.querySelector(':scope>.ec-row');
    if(!block)continue;
    const rect=block.getBoundingClientRect(),y=(rect.top+rect.height/2-bounds.top)/sy;
    note.hidden=rect.bottom<clip.top||rect.top>clip.bottom||rect.right<clip.left||rect.left>clip.right;
    if(note.hidden)continue;
    const x=(Math.max(rect.left,clip.left)-bounds.left)/sx;
    const right=(Math.min(rect.right,clip.right)-bounds.left)/sx;
    const connector=26,footprint=note.offsetWidth+connector;
    const useRight=right+footprint+12<branchLayer.offsetWidth;
    const start=useRight?right+connector:Math.max(12,x-footprint);
    note.classList.toggle('is-right',useRight);
    note.style.left=start+'px';
    note.style.top=y+'px';
    note.style.setProperty('--scarecrow-note-lead',Math.max(0,useRight?connector:x-start-note.offsetWidth)+'px');
   }
  }
  program.addEventListener('scroll',placeBranchNotes,{passive:true});
  function showSafeCondition(){
   const state=implementationController.states[implementationController.index],renderer=implementationController.renderer;
   const compare=renderer.blocks.get('idle-busy');
   const buildingScan=state.scripts.some(script=>script.id==='scan')&&!state.scripts.some(script=>script.id==='warning');
   const row=buildingScan&&compare?.isConnected?renderer.blocks.get('idle')?.querySelector(':scope>.ec-row'):null;
   if(!row){safeConditionNote.remove();return;}
   if(safeConditionNote.parentElement!==row)row.append(safeConditionNote);
   if(state.current!=='idle-busy')return;
   const viewport=program.getBoundingClientRect(),badge=safeConditionNote.getBoundingClientRect(),anchor=row.getBoundingClientRect();
   const scale=viewport.width/program.offsetWidth;
   if(!scale)return;
   const dx=Math.max(0,badge.right-viewport.right+10)/scale;
   const dy=Math.min(0,anchor.top-viewport.top-10)/scale;
   if(dx||dy)program.scrollTo({left:program.scrollLeft+dx,top:program.scrollTop+dy,behavior:'instant'});
  }
  function revealControlTail(){
   if(!implementation.classList.contains('active'))return;
   const state=implementationController.states[implementationController.index];
   if(state.result||!['clear-busy','sense-wait'].includes(state.current))return;
   const row=implementationController.renderer.blocks.get(state.current)?.querySelector(':scope>.ec-row');
   if(!row)return;
   const viewport=program.getBoundingClientRect(),block=row.getBoundingClientRect(),scale=viewport.height/program.offsetHeight;
   if(!scale)return;
   if(block.bottom>viewport.bottom-10)program.scrollTop+=(block.bottom-viewport.bottom+10)/scale;
  }
  const referenceNote=document.createElement('div');
  referenceNote.className='scarecrow-reference-note';referenceNote.hidden=true;
  referenceNote.setAttribute('aria-live','polite');stage.append(referenceNote);
  const codeReferences={
   'distance-input':['read-distance','초음파 센서 · 교과서 39쪽'],
   'threshold-input':['read-threshold','볼륨 크기 조절 · 교과서 49쪽'],
   'scan-left':['scan-left','서보모터 · 교과서 80쪽','below'],
   'warning-definition-tone-a':['warning-definition-tone-a','수동버저 · 교과서 75쪽','below']
  };
  const functionReferences={
   copy:['warning-definition-repeat','복사'],
   paste:['risk-definition-repeat','복사한 3번 반복하기 세트 붙여넣기']
  };
  function placeReference(reveal=false){
   const state=implementationController.states[implementationController.index];
   const info=codeReferences[state.current]||functionReferences[state.functionStep];
   const row=info&&implementationController.renderer.blocks.get(info[0])?.querySelector(':scope>.ec-row');
   referenceNote.hidden=!row||!implementation.classList.contains('active');
   if(referenceNote.hidden)return;
   const [id,label,placement]=info;
   referenceNote.dataset.anchor=id;referenceNote.textContent=label;
   const stageRect=stage.getBoundingClientRect(),clip=program.getBoundingClientRect();
   let target=row.getBoundingClientRect();
   const scale=stageRect.width/stage.offsetWidth;
   if(reveal&&scale&&functionReferences[state.functionStep]){
    const zoom=clip.width/program.offsetWidth,room=(referenceNote.offsetWidth+24)*scale;
    if(zoom){
     const dx=Math.max(0,target.right+room-clip.right),dy=Math.min(0,target.top-clip.top-12);
     if(dx||dy)program.scrollTo({left:program.scrollLeft+dx/zoom,top:program.scrollTop+dy/zoom,behavior:'instant'});
     target=row.getBoundingClientRect();
    }
   }
   if(reveal&&id==='warning-definition-tone-a'&&scale){
    const zoom=clip.width/program.offsetWidth;
    if(zoom){
     const room=referenceNote.offsetHeight*scale+24*scale;
     const dx=Math.max(0,target.left+Math.min(target.width,clip.width-24*scale)+12*scale-clip.right);
     const dy=target.bottom+room>clip.bottom?target.bottom+room-clip.bottom:Math.min(0,target.top-clip.top-10*scale);
     if(dx||dy)program.scrollTo({left:program.scrollLeft+dx/zoom,top:program.scrollTop+dy/zoom,behavior:'instant'});
     target=row.getBoundingClientRect();
    }
   }
   if(!scale||target.right<=clip.left||target.left>=clip.right||target.top>=clip.bottom||target.bottom<=clip.top){referenceNote.hidden=true;return;}
   const width=referenceNote.offsetWidth*scale,height=referenceNote.offsetHeight*scale,gap=12*scale;
   const left=Math.max(clip.left,target.left),right=Math.min(clip.right,target.right);
   let side=placement==='below'?'below':right+gap+width<=clip.right-gap?'right':'left';
   if(side==='left'&&left-gap-width<clip.left)side='below';
   const x=side==='right'?right+gap:side==='left'?left-gap-width:Math.min(clip.right-width-gap,left+gap);
   const y=side==='below'?target.bottom+gap:(target.top+target.bottom-height)/2;
   referenceNote.dataset.side=side;
   referenceNote.style.left=(Math.max(clip.left+gap,x)-stageRect.left)/scale+'px';
   referenceNote.style.top=(Math.min(clip.bottom-height-gap,Math.max(clip.top+gap,y))-stageRect.top)/scale+'px';
  }
  program.addEventListener('scroll',()=>placeReference(),{passive:true});
  const actionButtons=implementation.querySelectorAll('.entry-save-wrap,.entry-complete-btn');
  const saveGuide=implementation.entrySave?.guide,completeButton=implementation.querySelector('.entry-complete-btn');
  if(saveGuide&&completeButton){
   completeButton.before(saveGuide);
   saveGuide.textContent='저장 후 학습 완료';
  }
  function layoutFunctions(){
   const columns=implementationController.renderer.workspaceColumns ||= new Map();
   const current=implementationController.states[implementationController.index];
   const functions=current.overview||current.complete?1:2;
   for(const [id,column] of [['control',0],['scan',1],['warning',functions],['risk',functions],['risk-clipboard',functions]])columns.set(id,column);
  }
  function showFunctionStep(){
   const state=implementationController.states[implementationController.index];
   placeReference(true);
   for(const button of actionButtons)button.hidden=!state.complete;
   if((state.overview||state.complete)&&implementation.classList.contains('active')){
    const scale=stage.getBoundingClientRect().width/stage.offsetWidth;
    if(scale){
     const pane=program.getBoundingClientRect(),area=stage.getBoundingClientRect();
     const execution=implementationController.execution;
     const preview=state.complete&&!execution.overlay.hidden,card=execution.overlay.firstElementChild;
     const reserve=preview?Math.max(156,card.scrollHeight+27):0;
     implementationController.renderer.fitWorkspace(1.15,{width:(area.right-pane.left)/scale-(state.complete?224:10),height:(area.bottom-pane.top)/scale-20-reserve});
     program.scrollTo({left:0,top:0,behavior:'instant'});
     if(preview){
      execution.place();
      const bounds=implementation.getBoundingClientRect(),ratio=bounds.height/implementation.offsetHeight;
      const lowest=Math.max(...[...program.querySelectorAll(':scope>.ec-script')].map(script=>script.getBoundingClientRect().bottom));
      const top=(lowest-bounds.top)/ratio+12;
      card.style.top=top+'px';
      card.style.maxHeight=Math.max(0,implementation.offsetHeight-top-12)+'px';
     }
    }
   }
  }
  implementation.addEventListener('entry:before-state',layoutFunctions);
  implementation.addEventListener('entry:state',()=>{
   revealControlTail();placeBranchNotes();showSafeCondition();showFunctionStep();
   requestAnimationFrame(()=>{revealControlTail();placeBranchNotes();showSafeCondition();showFunctionStep();});
  });
  showFunctionStep();
 }
 const body=id=>pages.find(page=>page.id===id).querySelector('.device-explanation-body');
 const integration=body('codeGuide');
 integration.innerHTML='<p class="scarecrow-integration-summary">하나의 입력만 바꾸면 감지 결과가 어떻게 달라질까요?</p><div class="scarecrow-integration-board"><section class="scarecrow-design-card"><h3>① 가변저항값 고정</h3><p>감지 기준 40 cm 고정 · 새의 거리만 변화</p><div class="scarecrow-design-live" data-design-case="distance"></div></section><section class="scarecrow-design-card"><h3>② 초음파 센서값 고정</h3><p>새의 거리 60 cm 고정 · 다이얼로 감지 기준만 변화</p><div class="scarecrow-design-live" data-design-case="dial"></div></section></div><p class="scarecrow-design-rule"><b>위험</b> 거리 &lt; 기준　·　<b>주의</b> 기준 ≤ 거리 &lt; 기준 × 2　·　<b>정상</b> 거리 ≥ 기준 × 2</p>';
 const distanceVerification=body('verify'),dialVerification=body('verifyDial');
 const makeVerifyOverview=label=>'<div class="scarecrow-verify-overview" aria-label="'+label+'"></div><p class="sc-verify-sound-cue" data-verify-sound-cue aria-live="polite"></p>';
 distanceVerification.innerHTML='<p class="explanation-context"><b>감지 기준 40 cm 고정</b> · 측정 거리 130 / 60 / 20 cm 비교</p>'+makeVerifyOverview('가변저항값을 고정한 세 구간의 입출력 비교');
 dialVerification.innerHTML='<p class="explanation-context"><b>측정 거리 90 cm 고정</b> · 감지 기준 40 / 70 / 100 cm 비교</p>'+makeVerifyOverview('초음파 센서값을 고정한 세 구간의 입출력 비교');
 const verificationCases={
  distance:[{raw:0,distance:130},{raw:0,distance:60},{raw:0,distance:20}],
  dial:[{raw:0,distance:90},{raw:512,distance:90},{raw:1023,distance:90}]
 };
 let overviewScope,overviewStep=0,overviewRows=[],soundCue;
 function setOverviewAudio(step){
  overviewStep=step;
  overviewRows.forEach(({card,preview},i)=>{
   card.classList.toggle('sc-verify-listening',i===step);
   preview.setVerificationAudio(i===step);
  });
  soundCue.textContent=['정상 · 경보음 없음','주의 · 낮은 경보음','위험 · 높은 경보음'][step];
 }
 function showVerificationOverview(kind,firstAudio=0){
  overviewScope?.close();overviewScope=new E.Resources();
  const target=(kind==='distance'?distanceVerification:dialVerification).querySelector('.scarecrow-verify-overview');
  target.replaceChildren();overviewRows=[];soundCue=target.nextElementSibling;
  for(const condition of verificationCases[kind]){
   const {state}=D.evaluate(condition.raw,condition.distance),card=document.createElement('section');card.className='scarecrow-verify-overview-card';card.dataset.verdict=state;card.dataset.verifyVariable=kind;
   card.setAttribute('aria-label',state+' 구간');
   card.innerHTML='<div class="scarecrow-verify-overview-demo"></div>';
   target.append(card);
   const host=card.querySelector('.scarecrow-verify-overview-demo');host.append(D.view({image,servoPhoto,popup:true},'verify'));
   const preview=D.run({host,interval:(f,t)=>overviewScope.interval(f,t),cleanup:f=>overviewScope.cleanup(f)});
   for(const label of ['입력','거리와 기준 비교','출력']){
    host.querySelector('[aria-label="'+label+'"] .scarecrow-demo-caption').textContent=label==='거리와 기준 비교'?'판단':label;
   }
   const distanceInput=host.querySelector('[data-distance]').closest('article');
   const dialInput=host.querySelector('[data-raw]').closest('article');
   const variable=kind==='distance'?distanceInput:dialInput;
   const fixed=kind==='distance'?dialInput:distanceInput;
   fixed.classList.add('scarecrow-verify-fixed');
   variable.classList.add('scarecrow-verify-variable');
   variable.setAttribute('aria-label',kind==='distance'?'바꾸는 입력: 초음파 센서 측정 거리':'바꾸는 입력: 가변저항 감지 기준');
   preview.setVerificationCondition(condition);overviewRows.push({card,preview});
  }
  setOverviewAudio(firstAudio);
 }

 const improvement=body('analysis');
 improvement.innerHTML=
  '<p class="explanation-context">입력 조건과 경보 동작은 유지하면서, 중복된 코드를 한곳으로 모아 봅니다.</p>'+
  '<section class="scarecrow-improve-step scarecrow-edit-sequence" data-improve-step="1" data-edit-sequence><div class="scarecrow-code-pair"><article class="scarecrow-original-fixed"><h4>수정 전 코드</h4><div data-code-before></div></article><article class="scarecrow-edit-right"><div data-edit-reveal="1"><h4>1. 공통 명령 찾기</h4><p>왼쪽의 ‘위험’과 ‘주의’ 코드를 비교해 봅시다.</p><p><b>두 경우에 <mark>똑같이 들어 있는 명령</mark>은 무엇일까요?</b></p><p>그 명령을 한 번만 써서 같은 동작을 만들어 보세요.</p></div><div data-edit-reveal="2" hidden><h4>1. 찾은 공통 명령</h4><p>위험과 주의일 때 모두 실행되는 명령이에요.</p><div class="scarecrow-found-command" data-duplicate-block="risk-busy"></div><p><b>어떻게 하면 <mark>중복</mark>을 없앨 수 있을까요?</b></p></div><div data-edit-reveal="3" hidden><h4 class="scarecrow-common-condition-title">2. <span class="scarecrow-data-title">경보상태가 <b>1</b>로 정해지는</span> 조건을 검토해 봅시다</h4><div class="scarecrow-duplicate-row"><b>위험 조건</b><div data-duplicate-block="risk-test"></div></div><div class="scarecrow-duplicate-row"><b>주의 조건</b><div data-duplicate-block="warning-test"></div></div><p class="scarecrow-retest-question"><b><span class="scarecrow-data-title">경보상태를 <b>1</b>로 정하는</span> 데 <mark>두 조건 중 하나만</mark> 쓴다면, 어느 조건을 써야 할까요?</b></p></div><div data-edit-reveal="7" hidden><h4 data-assembly-title>2. 조건의 위치 바꾸기</h4><p class="scarecrow-move-caption" data-assembly-placement>기준 × 2 미만은 바깥에, 기준 미만은 안쪽에 놓아요.</p><p class="scarecrow-move-caption" data-assembly-else>바깥은 참인데 안쪽의 ‘위험’ 조건은 거짓이면, 어떤 함수를 실행해야 할까요?</p><div data-code-after></div></div></article></div><div class="scarecrow-condition-line" data-condition-line hidden><div class="scarecrow-condition-axis"><div class="scarecrow-axis-labels"><div data-duplicate-block="risk-test"></div><div data-duplicate-block="warning-test"></div></div><svg viewBox="174 0 493 140" preserveAspectRatio="none" role="img" aria-label="두 조건의 수직선 비교. 첫 줄은 감지거리기준 미만, 둘째 줄은 감지거리기준의 두 배 미만입니다."><path d="M200 41 H637 M200 89 H637" fill="none" stroke="#9eacb9" stroke-width="3"/><path d="M628 35 L637 41 L628 47 M628 83 L637 89 L628 95" fill="none" stroke="#637585" stroke-width="3"/><path d="M200 41 H350" fill="none" stroke="var(--sc-risk)" stroke-width="12" stroke-linecap="round"/><path data-broad-condition d="M200 89 H505" fill="none" stroke="var(--sc-warning)" stroke-width="12" stroke-linecap="round"/><path d="M350 23 V108 M505 23 V108" fill="none" stroke="#697c8e" stroke-width="2" stroke-dasharray="5 5"/><circle cx="350" cy="41" r="7" fill="white" stroke="var(--sc-risk)" stroke-width="4"/><circle cx="505" cy="89" r="7" fill="white" stroke="var(--sc-warning)" stroke-width="4"/><text x="200" y="126" text-anchor="middle">0</text><text x="350" y="126" text-anchor="middle">감지거리기준</text><text x="505" y="126" text-anchor="middle">감지거리기준 × 2</text></svg></div><p data-line-question><b>두 수직선에서 <mark>표시된 범위</mark>를 비교해 보세요.</b></p><div data-line-answer class="scarecrow-inclusion-answer" hidden><div class="scarecrow-inclusion-row"><div data-duplicate-block="warning-test"></div><b>이</b></div><div class="scarecrow-inclusion-row"><div data-duplicate-block="risk-test"></div><b>인 구간을 모두 포함해요.</b></div></div></div><div class="scarecrow-condition-line scarecrow-zone-line" data-zone-line hidden><svg viewBox="0 0 740 130" role="img" aria-label="허수아비 위치 0부터 감지 기준 미만은 위험, 감지 기준 이상부터 기준의 두 배 미만은 주의입니다."><path d="M52 60 H696 M687 53 L696 60 L687 67" fill="none" stroke="#74899a" stroke-width="3"/><path d="M70 60 H280" fill="none" stroke="var(--sc-risk)" stroke-width="13"/><path d="M280 60 H494" fill="none" stroke="var(--sc-warning)" stroke-width="13"/><circle cx="70" cy="60" r="7" fill="var(--sc-risk)"/><circle cx="280" cy="60" r="8" fill="var(--sc-warning)" stroke="#fff" stroke-width="2"/><circle cx="494" cy="60" r="8" fill="#fff" stroke="var(--sc-warning)" stroke-width="3"/><text class="sc-zone-risk-name" x="174" y="37" text-anchor="middle">위험</text><text class="sc-zone-warning-name" x="390" y="37" text-anchor="middle">주의</text><text x="70" y="100" text-anchor="middle">허수아비 위치 (0)</text><g data-zone-threshold visibility="hidden"><path d="M280 40 V49 M280 70 V84" stroke="#a35b12" stroke-width="2.5" stroke-dasharray="3 3"/><rect x="217" y="81" width="126" height="26" rx="7" fill="#ffe58b" stroke="#a76015" stroke-width="1.5"/></g><text x="280" y="100" text-anchor="middle">감지기준값</text><text x="494" y="100" text-anchor="middle">감지기준값 × 2</text><text x="680" y="100" text-anchor="middle">거리 →</text></svg><div class="sc-zone-legend" aria-label="위험과 주의 구간"><p data-zone-key="risk"><span><b>위험</b> · 기준 미만</span></p><p data-zone-key="warning"><span><b>주의</b> · 기준 이상, 기준 × 2 미만</span></p></div></div></section>'+
  '<section class="scarecrow-improve-step scarecrow-retest-combined" data-improve-step="9" data-retest-combined hidden><div class="scarecrow-retest-top"><h3>3. 같은 입력으로 다시 시험하기 <small>11차시</small></h3><p>수정 전·후에 같은 감지 기준과 측정 거리를 넣어요.<br>경보상태와 실행되는 함수가 같은지 비교해요.</p></div><div class="scarecrow-retest-cards"><article data-retest-reveal="10" hidden><h4>4. 감지 기준과 같은 거리</h4><div class="scarecrow-retest-case"></div></article><article data-retest-reveal="11" hidden><h4>5. 감지 기준의 두 배인 거리</h4><div class="scarecrow-retest-case"></div></article></div></section>'+
  '<section class="scarecrow-improve-step" data-improve-step="12" hidden><h3>6. 같은 입력 7가지 최종 확인 <small>11차시</small></h3><div class="scarecrow-retest-grid" role="table" aria-label="같은 조건에서의 원본 코드와 개선 코드 결과"></div><p class="scarecrow-retest-note" data-retest-summary></p></section>';
 const cases=D.verificationSteps;
 const {originalDecision,improvedDecision,simulateDecision}=D.improvement;
 const beforeTree=originalDecision(),afterTree=improvedDecision();
 const relocatedTree=E.clone(afterTree);
 const relocatedInner=relocatedTree.branches[0][1];
 relocatedInner.type='c';relocatedInner.branches=relocatedInner.branches.slice(0,1);
 const duplicateRenderers=[];
 E.walk([{id:'improvement-original',blocks:[beforeTree]}],node=>{
  for(const port of improvement.querySelectorAll('[data-duplicate-block="'+node.id+'"]')){
   const renderer=new E.Renderer(port,()=>{});
   renderer.render([{id:'duplicate-'+node.id,blocks:[E.clone(node)]}],null);
   duplicateRenderers.push(renderer);
  }
 });
 const retest=cases.map(sample=>{
  const before=simulateDecision(beforeTree,sample.raw,sample.distance);
  const after=simulateDecision(afterTree,sample.raw,sample.distance);
  const expectedBusy=sample.expected==='정상'?0:1;
  const expectedCalls=expectedBusy?[sample.expected]:[];
  const matches=result=>result.state===sample.expected&&result.busy===expectedBusy&&JSON.stringify(result.calls)===JSON.stringify(expectedCalls);
  return {id:sample.id,threshold:Number(before.threshold.toFixed(1)),distance:sample.distance,expected:sample.expected,before,after,same:matches(before)&&matches(after)};
 });
 const comparison=improvement.querySelector('.scarecrow-retest-grid');
 function compareRow(values,head=false){
  const row=document.createElement('div');row.setAttribute('role','row');
  values.forEach(value=>{const cell=document.createElement(head?'strong':'span');cell.textContent=value;cell.setAttribute('role',head?'columnheader':'cell');row.append(cell);});
  comparison.append(row);
 }
 function renderRetestCase(target,r,reason,{labelState=state=>state,matched='수정 전과 후의 결과가 같아요.'}={}){

  target.innerHTML='<div class="scarecrow-retest-input"><b>같은 입력</b><span data-case-input></span><span data-case-expected></span></div><div class="scarecrow-retest-results"></div><p class="scarecrow-retest-why"></p>';
  target.querySelector('[data-case-input]').textContent='감지 기준 '+r.threshold+' cm · 측정 거리 '+r.distance+' cm';
  target.querySelector('[data-case-expected]').textContent='예상: '+labelState(r.expected);
  for(const [label,result] of [['수정 전',r.before],['수정 후',r.after]]){
   const card=document.createElement('article');card.dataset.state=result.state;
   card.innerHTML='<h4></h4><strong></strong><p></p>';
   card.querySelector('h4').textContent=label;
   card.querySelector('strong').textContent=labelState(result.state);
   card.querySelector('p').textContent='경보상태 '+result.busy+' · '+(result.calls.length?(result.calls.join(', ')+' 함수 실행'):'경보 함수 호출 없음');
   target.querySelector('.scarecrow-retest-results').append(card);
  }
  target.querySelector('.scarecrow-retest-why').append(reason,document.createElement('br'),r.same?matched:'예상과 다른 결과를 다시 확인해요.');
 }
 function showCase(step,id,reason){
  renderRetestCase(improvement.querySelector('[data-retest-reveal="'+step+'"] .scarecrow-retest-case'),retest.find(item=>item.id===id),reason);
 }
 showCase(10,'edge','40 cm는 기준 이상, 기준의 두 배 미만이라 ‘주의’예요.');
 showCase(11,'edge-double','80 cm는 기준의 두 배 이상이라 ‘정상’이에요.');
 compareRow(['감지 기준','측정 거리','예상','수정 전','수정 후','판정'],true);
 retest.forEach(r=>compareRow([r.threshold+' cm',r.distance+' cm',r.expected,r.before.state,r.after.state,r.same?'일치':'재확인']));
 const matches=retest.filter(r=>r.same).length;
 const records={
  change:'주의·위험의 경보상태 설정 명령을 공통 조건 안 한 곳으로 모았습니다.',
  reason:'같은 명령을 두 번 쓰지 않아 읽고 수정하기 쉽습니다.',
  result:`판단 시뮬레이션에서 같은 입력 ${retest.length}가지 중 ${matches}가지가 예상과 일치했습니다. 실물은 별도로 확인합니다.`,
 };
 improvement.querySelector('[data-retest-summary]').textContent=records.result+' 다른 결과가 나오면 해당 조건을 고친 뒤 같은 입력으로 다시 시험합니다.';
 const codeRenderers=[];
 for(const [key,code] of [['before',D.improvement.originalDecision()],['after',D.improvement.improvedDecision()]]){
  const port=improvement.querySelector('[data-code-'+key+']'),stack=document.createElement('div');
  stack.className='scarecrow-retest-stack';
  port.append(stack);
  const renderer=new E.Renderer(stack,()=>{});
  let mounted=null;
  codeRenderers.push((candidate=code)=>{
   if(mounted!==candidate){renderer.render([{id:'analysis-'+key,blocks:[candidate]}],null);mounted=candidate;}else renderer.reflow();
   stack.style.transform='none';
   const script=stack.firstElementChild,bounds=script.getBoundingClientRect();
   const edges=[...script.querySelectorAll('.ec-row,.ec-silhouette svg')].map(el=>el.getBoundingClientRect());
   const width=Math.max(script.scrollWidth,...edges.map(edge=>edge.right-bounds.left));
   const height=Math.max(script.scrollHeight,...edges.map(edge=>edge.bottom-bounds.top));
   const scale=Math.min(1,(port.clientWidth-14)/width,(port.clientHeight-12)/height);
   if(scale>0)stack.style.transform='scale('+scale+')';
  });
 }
 let improvementStep=1,shareStep=1;
 function setImprovementStep(value){
  improvementStep=value;
  improvement.dataset.improvementStep=String(value);
  improvement.querySelectorAll('[data-improve-step]').forEach(section=>section.hidden=section.hasAttribute('data-edit-sequence')?value>8:section.hasAttribute('data-retest-combined')?(value<9||value>11):Number(section.dataset.improveStep)!==value);
  improvement.querySelectorAll('[data-retest-reveal]').forEach(card=>card.hidden=value<Number(card.dataset.retestReveal));
  improvement.querySelectorAll('[data-edit-reveal]').forEach(area=>area.hidden=Number(area.dataset.editReveal)!==(value>=4&&value<=6?3:value===8?7:value));
  const conditionLine=improvement.querySelector('[data-condition-line]');
  conditionLine.hidden=value!==4&&value!==5;
  conditionLine.classList.toggle('is-answer',value===5);
  conditionLine.querySelector('[data-line-question]').hidden=value===5;
  conditionLine.querySelector('[data-line-answer]').hidden=value!==5;
  const zoneVisible=value>=6&&value<=8;
  improvement.querySelector('[data-zone-line]').hidden=!zoneVisible;
  improvement.querySelector('[data-zone-threshold]').setAttribute('visibility',zoneVisible?'visible':'hidden');
  improvement.querySelector('[data-edit-sequence]').classList.toggle('with-zone-line',zoneVisible);
  if(value===7||value===8){
   improvement.querySelector('[data-assembly-title]').textContent=value===7?'2. 조건의 위치 바꾸기':'2. 아니면 가지에 주의 넣기';
   const assembly=improvement.querySelector('[data-assembly-else]');
   if(value===7){
    const emphasis=document.createElement('mark');emphasis.textContent='어떤 함수';
    assembly.replaceChildren('감지기준값보다 작으면 위험이에요. 경보가 울리는 구간에서 위험이 아니면, ',emphasis,'를 실행해야 할까요?');
   }else assembly.textContent='바깥 조건은 참이고 위험은 아니면 ‘주의’를 실행해요. 바깥 조건이 거짓이면 경보를 실행하지 않아요.';
  }
  if(value<=8)requestAnimationFrame(()=>{
   codeRenderers[0]();
   if(value>=2&&value<=6)duplicateRenderers.forEach(renderer=>renderer.reflow());
   if(value===7||value===8){
    codeRenderers[1](value===7?relocatedTree:afterTree);
    const changed=value===7?'[data-code-after] :is([data-block="after-warning-test"],[data-block="after-risk-test"],[data-block="after-busy"]) .ec-row':'[data-code-after] :is(.ec-else,[data-block="after-warning"] .ec-row)';
    improvement.querySelectorAll(changed).forEach(row=>row.animate([{opacity:.35,transform:'translateX(-22px)'},{opacity:1,transform:'translateX(0)'}],{duration:520,easing:'ease-out'}));
   }
  });
 }
 const extra=body('extraImprove');
 extra.innerHTML=`
 <div class="sc-extra-grid">
  <article class="sc-extra-code"><h3>수정 전</h3><div data-extra-before></div></article>
  <article class="sc-extra-right">
   <div class="sc-extra-reason"><p data-extra-problem data-question-title="현재 상태">현재 코드는 <b>매번 경보상태를 0으로 정한 뒤</b> 다음 반복으로 넘어가요.</p><h3 data-reset-first data-question-title="첫 질문">새가 <mark>아직 가까이 있어도</mark> 경보를 해제하는 게 맞을까요?</h3><h3 data-reset-second data-question-title="두 번째 질문" hidden>그렇다면 경보상태는 <mark>언제 0으로</mark> 바뀌어야 할까요?</h3><h3 data-extra-question data-question-title="마지막 질문" hidden></h3></div>
   <div class="sc-extra-code sc-extra-after" hidden><h3>수정 후</h3><div data-extra-blocks></div></div>
  </article>
 </div>
 <div class="sc-extra-retest scarecrow-improve-step scarecrow-retest-combined" hidden>
  <div class="scarecrow-retest-top"><h3>같은 입력으로 다시 시험하기 <small>11차시</small></h3><p>감지기준값을 40 cm로 고정해요. 수정 전·후의 경보 함수와 판단이 끝난 뒤의 경보상태를 비교해요.</p></div>
  <div class="scarecrow-retest-cards"><article data-extra-retest="8" hidden></article><article data-extra-retest="9" hidden></article></div>
 </div>
 <div class="sc-extra-axis">
  <svg viewBox="0 0 1240 198" role="img" aria-label="허수아비 위치 0에서 시작하는 거리 수직선. 기준 미만은 위험, 기준 이상 두 배 미만은 주의, 두 배 이상은 안전. 두 배 미만은 경보가 울리고, 두 배 이상은 울리지 않습니다.">
   <path d="M108 72 H429" stroke="var(--sc-risk)" stroke-width="14"/>
   <path d="M429 72 H750" stroke="var(--sc-warning)" stroke-width="14"/>
   <path d="M750 72 H1129" stroke="var(--sc-safe)" stroke-width="14"/>
   <path d="M1118 61 L1133 72 L1118 83" fill="none" stroke="var(--sc-safe)" stroke-width="5"/>
   <g stroke="#647687" stroke-width="2" stroke-dasharray="4 4"><path d="M108 83 V115 M429 83 V115 M750 83 V115"/></g>
   <circle cx="108" cy="72" r="8" fill="var(--sc-risk)" stroke="white" stroke-width="2"/>
   <circle cx="429" cy="72" r="9" fill="var(--sc-warning)" stroke="white" stroke-width="3"/>
   <circle cx="750" cy="72" r="9" fill="var(--sc-safe)" stroke="white" stroke-width="3"/>
   <g text-anchor="middle" font-size="28" font-weight="850">
    <text x="269" y="48" fill="var(--sc-risk)">위험</text><text x="590" y="48" fill="#865009">주의</text><text x="945" y="48" fill="#126246">안전</text>
   </g>
   <g data-threshold-highlight visibility="hidden">
    <path d="M429 23 V108" stroke="#b25700" stroke-width="3" stroke-dasharray="5 5"/>
    <rect x="339" y="111" width="180" height="32" rx="9" fill="#ffe2a5" stroke="#bb6705" stroke-width="2"/>
   </g>
   <g data-double-highlight visibility="hidden">
    <path d="M750 23 V62 M750 82 V109" stroke="#9a5005" stroke-width="3" stroke-dasharray="5 4"/>
    <rect x="624" y="111" width="252" height="32" rx="9" fill="#ffea92" stroke="#ad640f" stroke-width="2"/>
   </g>
   <g text-anchor="middle" font-size="23" fill="#213e55" font-weight="760">
    <text x="108" y="134">허수아비 위치 (0)</text><text x="429" y="134">감지기준값</text><text x="750" y="134">감지기준값 × 2</text><text x="1100" y="134">새와의 거리 →</text>
   </g>
     <g data-alarm-split visibility="hidden">
   <path d="M108 147 V154 H743 V147" fill="none" stroke="#a74431" stroke-width="3"/>
   <path d="M751 147 V154 H1131 V147" fill="none" stroke="var(--sc-safe)" stroke-width="3"/>
   <g text-anchor="middle" font-size="23" font-weight="850">
    <text x="425" y="183" fill="#8d3026">경보 울림</text>
    <text x="941" y="183" fill="#126648">경보 울리지 않음</text>
   </g></g>
  </svg>
 </div>`;
 const extraFull=D.improvement.explicitSafetyDecision(),extraOuter=E.clone(extraFull);
 extraOuter.branches[0].pop();
 // Show only the decision and reset in context; input reads are unchanged.
 const mainLoop=implementationController.states.at(-1).scripts.find(script=>script.id==='control').blocks.find(node=>node.id==='control-loop');
 const [,,,clearBusy,waitForNext]=mainLoop.branches[0];
 const loopWith=(id,decision,reset)=>{
  const loop=E.clone(mainLoop);
  loop.id=id;delete loop.run;
  loop.branches=[[E.clone(decision),...(reset?[{...E.clone(clearBusy),id:'extra-reset-before'}]:[]),E.clone(waitForNext)]];
  return [loop];
 };
 const outsideOnly=loopWith('extra-after-loop',extraOuter,false);
 const bothLevels=loopWith('extra-after-loop',extraFull,false);
 const extraBefore=loopWith('extra-before-loop',afterTree,true);
 function extraCode(port,blocks){
  const stack=document.createElement('div');stack.className='scarecrow-retest-stack';port.append(stack);
  const renderer=new E.Renderer(stack,()=>{});
  let mounted=null;
  return (current=blocks)=>{
   if(mounted!==current){renderer.render([{id:'extra-'+port.getAttributeNames().find(name=>name.startsWith('data-')),blocks:current}],null);mounted=current;}else renderer.reflow();
   stack.style.transform='none';
   const script=stack.firstElementChild;
   if(!script)return;
   const rect=script.getBoundingClientRect(),rows=[...script.querySelectorAll('.ec-row,.ec-silhouette svg')].map(el=>el.getBoundingClientRect());
   const width=Math.max(script.scrollWidth,...rows.map(r=>r.right-rect.left));
   const height=Math.max(script.scrollHeight,...rows.map(r=>r.bottom-rect.top));
   const scale=Math.min(1,(port.clientWidth-12)/width,(port.clientHeight-8)/height);
   if(scale>0)stack.style.transform='scale('+scale+')';
  };
 }
 const fitExtraBefore=extraCode(extra.querySelector('[data-extra-before]'),extraBefore);
 const fitExtraAfter=extraCode(extra.querySelector('[data-extra-blocks]'),bothLevels);
 for(const [step,distance,label,why] of [
  [8,40,'감지기준값과 같은 거리','기준 미만이 아니므로 위험이 아니라 주의예요.'],
  [9,80,'감지기준값의 두 배인 거리','기준 × 2 미만이 아니므로 안전이에요.']
 ]){
  const card=extra.querySelector('[data-extra-retest="'+step+'"]');
  // The original displayed code unconditionally resets the state after the alarm function returns.
  const before={...simulateDecision(afterTree,0,distance),busy:0};
  const after=simulateDecision(extraFull,0,distance,1);
  const expected=step===8?'주의':'정상';
  const same=before.state===expected&&after.state===expected&&String(before.calls)===String(after.calls);
  card.innerHTML='<h4></h4><div class="scarecrow-retest-case"></div>';
  card.querySelector('h4').textContent=label;
  renderRetestCase(card.querySelector('.scarecrow-retest-case'),{threshold:40,distance,expected,before,after,same},why,{
   labelState:state=>state==='정상'?'안전':state,
   matched:step===8?'주의 함수는 같지만, 함수가 끝난 뒤 경보상태는 수정 전 0, 수정 후 1이에요.':'안전 거리에서는 둘 다 경보상태가 0이에요.'
  });
 }
 let extraStep=0;
 function setExtraStep(value){
  extraStep=value;extra.dataset.extraStep=String(value);
  const questions=['경보 여부를 바깥쪽 ‘만일–아니면’으로 나눠요.','경보가 울리는 구간에서, 감지기준값이 위험과 주의를 가르는 경계예요.','앞에서 완성한 위험·주의 판단 블록을 안쪽에 그대로 넣어요.'];
  const question=extra.querySelector('[data-extra-question]');
  if(value===3){
   const emphasis=document.createElement('mark');emphasis.textContent='‘만일–아니면’';
   question.replaceChildren('경보가 울릴 때와 울리지 않을 때를',document.createElement('br'),emphasis,'으로 어떻게 나눌까요?');
  }
  else question.textContent=value>=4?questions[Math.min(value-4,2)]:'';
  question.hidden=value<3;
  extra.querySelector('[data-reset-first]').hidden=value===0||value>3;
  extra.querySelector('[data-reset-second]').hidden=value<2||value>3;
  extra.querySelector('[data-alarm-split]').setAttribute('visibility',value>=3?'visible':'hidden');
  extra.querySelector('[data-double-highlight]').setAttribute('visibility',value===3||value===4?'visible':'hidden');
  extra.querySelector('[data-threshold-highlight]').setAttribute('visibility',value===5||value===6?'visible':'hidden');
  extra.querySelector('[data-extra-problem]').hidden=value>3;
  extra.querySelector('.sc-extra-after').hidden=value<4;
  extra.querySelector('.sc-extra-grid').hidden=value>=7;
  extra.querySelector('.sc-extra-retest').hidden=value<7;
  extra.querySelectorAll('[data-extra-retest]').forEach(card=>card.hidden=value<Number(card.dataset.extraRetest));
  requestAnimationFrame(()=>{
   if(extraStep!==value||!extra.closest('.slide').classList.contains('active'))return;
   if(value<7){fitExtraBefore();if(value>=4)fitExtraAfter(value<6?outsideOnly:bothLevels);}
  });
 }
 window.ScarecrowActivities.seekImprovement=()=>{
  if(!improvement.closest('.slide')?.classList.contains('active'))return false;
  setImprovementStep(9);return true;
 };
 D.stepAction=(id,direction)=>{
  if(id==='verify'||id==='verifyDial'){
   const next=overviewStep+direction;
   if(next<0||next>2)return false;
   setOverviewAudio(next);return true;
  }
  if(id==='analysis'){
   const next=improvementStep+direction;
   if(next<1||next>12)return false;
   setImprovementStep(next);return true;
  }
  if(id==='extraImprove'){
   const next=extraStep+direction;
   if(next<0||next>9)return false;
   setExtraStep(next);return true;
  }
  if(id==='improve'){
   const next=shareStep+direction;
   if(next<1||next>2)return false;
   setShareStep(next);return true;
  }
  return false;
 };

 const share=body('improve');
 share.innerHTML='<p class="explanation-context">11차시 · 개선한 부분, 바꾼 이유, 같은 조건에서 다시 시험한 결과를 공유합니다.</p><div class="scarecrow-share-live" aria-label="개선 후에도 같은 동작을 유지하는 완성 시연"></div><div class="scarecrow-share-record"><section><h3>무엇을 바꿨나요?</h3><p></p></section><section><h3>왜 바꿨나요?</h3><p></p></section><section><h3>다시 시험한 결과는?</h3><p></p></section></div>';
 [...share.querySelectorAll('.scarecrow-share-record p')].forEach((p,index)=>p.textContent=Object.values(records)[index]);
 function setShareStep(value){
  shareStep=value;share.dataset.shareStep=String(value);
  share.querySelector('.scarecrow-share-record').hidden=value===1;
  document.getElementById('next').disabled=value===2;
 }
 D.stop=()=>{if(connections.popup.open)connections.popup.close();if(textbook.open)textbook.close();scope?.close();scope=null;overviewScope?.close();overviewScope=null;};
 D.onShow=(index,last=false)=>{
  if(index===1)connections.reset();
  const id=pages[index]?.id;
  if(id==='analysis'){setImprovementStep(last?12:1);return;}
  if(id==='extraImprove'){setExtraStep(last?9:0);return;}
  let host,mode='project';
  if(id==='verify'||id==='verifyDial'){showVerificationOverview(id==='verify'?'distance':'dial',last?2:0);return;}
  if(id==='codeGuide'){
   scope=new E.Resources();
   for(const panel of integration.querySelectorAll('[data-design-case]')){
    panel.replaceChildren(D.view({image,servoPhoto},'intro'));
    panel.querySelector('.scarecrow-field-art').setAttribute('preserveAspectRatio','xMidYMid meet');
    D.run({host:panel,audible:false,interval:(f,t)=>scope.interval(f,t),cleanup:f=>scope.cleanup(f)}).setDesignCase(panel.dataset.designCase);
   }
   return;
  }
  if(id==='improve'){host=share.querySelector('.scarecrow-share-live');mode='intro';setShareStep(last?2:1);}
  if(!host)return;
  host.replaceChildren(D.view({image,servoPhoto},mode));scope=new E.Resources();
  const preview=D.run({host,interval:(f,t)=>scope.interval(f,t),cleanup:f=>scope.cleanup(f)});
  if(id==='improve')preview.playOverview();
 };
}
window.ScarecrowActivities={mount};})();
