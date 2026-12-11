/* Shared breadboard pin tables use the same connections rendered by the circuit. */
(() => {
 'use strict';
 const splitModulePin = value => {
  const matched = /^([①②③④])\s+(.+)$/.exec(value);
  return matched ? {index:'①②③④'.indexOf(matched[1]),pin:matched[2]} : undefined;
 };
 const rail = wire => wire.to.startsWith('plus') ? '+' : '−';
 function mount({title, config, devices, workspace, controls}) {
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'entry-goal-btn project-pin-trigger';
  trigger.textContent = '핀 연결표 보기';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls','projectPinConnections');
  controls.prepend(trigger);

  const popup = document.createElement('dialog');
  popup.id = 'projectPinConnections';
  popup.className = 'phycom-pin-window project-pin-window';
  popup.setAttribute('aria-labelledby','projectPinTitle');
  popup.innerHTML = `<div class="pin-content">
   <button type="button" class="pin-close" aria-label="핀 연결표 닫기">×</button>
   <div class="pin-title" id="projectPinTitle" role="heading" aria-level="2"></div>
   <div class="project-pin-tables">
    <div class="project-power-steps">
     <section class="project-pin-card power" aria-labelledby="projectBoardTitle">
      <div class="project-pin-card-title" id="projectBoardTitle" role="heading" aria-level="3"><span class="project-pin-step">1</span> 브레드보드와 오렌지보드 전원 연결</div>
      <table><thead><tr><th scope="col">브레드보드</th><th scope="col">오렌지보드</th></tr></thead><tbody data-pin-rows="board"></tbody></table>
     </section>
     <section class="project-pin-card power" aria-labelledby="projectModuleTitle">
      <div class="project-pin-card-title" id="projectModuleTitle" role="heading" aria-level="3"><span class="project-pin-step">2</span> 모듈 전원을 브레드보드에 연결</div>
      <table><thead><tr><th scope="col">모듈 핀</th><th scope="col">브레드보드</th></tr></thead><tbody data-pin-rows="modules"></tbody></table>
      <p class="project-servo-note" hidden>서보모터: <strong>V = VCC</strong>, <strong>G = GND</strong></p>
     </section>
    </div>
    <section class="project-pin-card signal" aria-labelledby="projectSignalTitle">
     <div class="project-pin-card-title" id="projectSignalTitle" role="heading" aria-level="3"><span class="project-pin-step">3</span> 입출력 연결</div>
     <p>브레드보드를 거치지 않고 바로 연결합니다.</p>
     <table><thead><tr><th scope="col">모듈명</th><th scope="col">모듈 핀</th><th scope="col">오렌지보드</th></tr></thead><tbody data-pin-rows="signals"></tbody></table>
    </section>
   </div>
  </div>`;
  popup.querySelector('.pin-title').textContent = title+' 핀 연결표';
  workspace.after(popup);

  function addRow(kind, source, destination, color, module) {
   const row = popup.querySelector('[data-pin-rows='+kind+']').insertRow();
   row.style.setProperty('--wire-color',color);
   if (module) {
    const cell = document.createElement('th');
    cell.scope = 'row';
    cell.className = 'project-pin-module';
    cell.textContent = module;
    row.append(cell);
   }
   const chip = document.createElement('strong');
   chip.className = 'project-pin-chip';
   chip.textContent = source;
   row.insertCell().append(chip);
   row.insertCell().textContent = destination;
  }
  for (const wire of config.connections.filter(item => item.fromRole === 'board' && item.toRole === 'breadboard'))
   addRow('board',rail(wire),wire.from,wire.color);
  const modulePower = config.connections.filter(item => item.fromRole !== 'board' && item.toRole === 'breadboard');
  for (const sign of ['+','−']) {
   const wires = modulePower.filter(wire => rail(wire) === sign);
   const pins = [...new Set(wires.map(wire => splitModulePin(wire.from)?.pin).filter(Boolean))];
   if (pins.length) addRow('modules',pins.join(' / '),sign,wires[0].color);
  }
  popup.querySelector('.project-servo-note').hidden = !modulePower.some(wire => {
   const source = splitModulePin(wire.from);
   return source?.pin === 'V' && devices[source.index]?.name === '서보모터';
  });
  const signals = config.connections.filter(wire => wire.toRole !== 'breadboard');
  devices.forEach((device,index) => {
   for (const wire of signals) {
    const source = splitModulePin(wire.from);
    if (source?.index === index) addRow('signals',source.pin,wire.to,wire.color,device.name);
   }
  });

  const close = popup.querySelector('.pin-close');
  const fit = () => {
   const {width=1600,height=900,sidebar=0} = window.lessonStage?.design || {};
   const scale = Math.min(1,(width-sidebar)*.99/1600,height*.97/900);
   popup.style.setProperty('--pin-scale',scale);
   popup.style.width = 1600*scale+'px';
   popup.style.height = 900*scale+'px';
   popup.style.marginLeft = sidebar+(width-sidebar-1600*scale)/2+'px';
  };
  const open = () => {if (!popup.open) {fit();popup.showModal();close.focus();}};
  trigger.onclick = open;
  close.onclick = () => popup.close();
  popup.addEventListener('close',() => trigger.focus({preventScroll:true}));
  popup.addEventListener('keydown',event => {
   const direction = lessonUI.direction(event);
   if (direction) {event.preventDefault();if(direction>0)popup.close();}
   event.stopPropagation();
  });
  popup.addEventListener('click',event => {if(event.target===popup)popup.close();});
  let shown = false;
  return {
   popup,open,
   reset(){shown=false;},
   next(direction){
    if(popup.open){if(direction>0)popup.close();return true;}
    const complete = lessonCircuit.getStep()>=config.connections.length;
    if(!complete||direction<0)shown=false;
    if(complete&&direction>0&&!shown){shown=true;open();return true;}
    return false;
   }
  };
 }

 window.ProjectPinConnections = {mount};

 // The scarecrow already has a circuit controls row and additional textbook modal.
 const project = window.projectLessonData;
 if (!project?.breadboard || !['dial-roulette','distance-alarm'].includes(project.id)) return;
 const boot = project.boot;
 project.boot = function(ctx) {
  boot?.call(this,ctx);
  const workspace = ctx.pages[1].querySelector('#workspace');
  const controls = document.createElement('div');
  controls.className = 'project-group-controls';
  ctx.pages[1].querySelector('.explanation-context').after(controls);
  const table = mount({title:project.title,config:ctx.config,devices:project.devices,workspace,controls});
  const onShow = project.onShow, stop = project.stop, circuitNext = project.circuitNext;
  project.onShow = index => {onShow?.call(project,index);if(index===1)table.reset();};
  project.stop = () => {stop?.call(project);if(table.popup.open)table.popup.close();};
  project.circuitNext = direction => circuitNext?.call(project,direction)||table.next(direction);
 };
})();
