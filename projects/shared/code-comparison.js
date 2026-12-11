/* Shared finished-code comparison for the two projects and the training handoff. */
(() => {
  'use strict';
  const comparisons = {
    dial: {
      assignment: '다이얼 방향 표지판 전체 코드',
      finalCopy: '① 가변저항으로 각도 계산 → ② 서보모터 회전 → ③ 화면 표지판 회전',
      finalMarks: [['[data-block="set-angle"]','a'],['[data-block="servo-turn"]','b'],['[data-block="sign-turn"]','c']],
      sources: [
        { module: 'potentiometer', label: '교과서 49쪽 · 가변저항', title: '볼륨 크기 조절하기',
          caption: '49쪽 · 볼륨 크기 조절하기 · 볼륨 0~5 → 각도 0~180°',
          excerpt: '.ec-script[data-script="volume-main"]',
          expect: '[data-block="volume-map"]', marks: [['[data-block="volume-set"]','a']],
          view(win) { const lesson = win?.potLesson, task = lesson?.controllers?.get(3);
            if (!task) return; lesson.show(3); task.activate(true); task.execution.close(); return task.renderer.host; } },
        { module: 'servo-motor', label: '교과서 82쪽 · 서보모터', title: '180° 서보모터 원리 알기',
          caption: '82쪽 · 180° 서보모터 원리 알기 · 방향키 → 다이얼로 각도 정하기',
          excerpt: code => [...code.querySelectorAll('.ec-script')].find(script => script.firstElementChild?.textContent.includes('위쪽 화살표')),
          expect: '.ec-script:nth-child(3) .ec-block[data-category="hardware"] .ec-reporter',
          marks: [['.ec-block[data-category="hardware"]:has(> .ec-row .ec-reporter)','b']],
          view(win, doc) { if (!win?.infoMotorController?.showCompleteExample) return;
            win.infoMotorController.showCompleteExample(); return doc?.querySelector('.servo-page5 .servo-common-task'); } }
      ]
    },
    alarm: {
      assignment: '거리 감지 경보기 전체 코드',
      finalCopy: '① 거리 측정 → ② 기준 거리와 비교 → ③ 경고음 출력',
      finalMarks: [['[data-block="source-distance"]','a'],['[data-block="near-condition"]','d'],['[data-block="alarm-tone"]','b']],
      sources: [
        { module: 'ultrasonic', label: '교과서 39~41쪽 · 초음파 센서', title: '전등 켜고 끄기',
          note: '① 거리 읽기와 ② 비교는 유지, 기준 10cm → 20cm',
          expect: '[data-block="lamp-sensor"]', marks: [['[data-block="lamp-sensor"]','a'],['[data-block="near-condition"]','d']],
          view(win) { const lesson = win?.ultraLesson, task = lesson?.controllers?.get(4);
            if (!task) return; lesson.show(4); task.activate(true); task.execution.close(); return task.renderer.host; } },
        { module: 'buzzer', label: '교과서 75쪽 · 수동버저', title: '도·미·솔 연주하기',
          note: '③ 도 소리 출력은 유지, 3번 핀 0.5초 → 11번 핀 0.1초',
          expect: '.ec-block[data-entry-step="5"]', marks: [['.ec-block[data-entry-step="5"]','b']],
          view(win, doc) { if (!win?.buzzerLesson?.showCompleteExample) return;
            win.buzzerLesson.showCompleteExample(); return doc?.querySelector('#triadPage .ec-block[data-entry-step="5"]')?.closest('.ec-program'); } }
      ]
    }
  };


  function snapshotDialCode(program) {
    const stack = document.createElement('div');
    stack.className = 'dial-code-stack';
    for (const root of program.querySelectorAll(':scope > .ec-script')) {
      const script = document.importNode(root, true);
      script.removeAttribute('style');
      script.querySelectorAll('.entry-current,.ec-slot-current,.is-value-marked').forEach(node =>
        node.classList.remove('entry-current','ec-slot-current','is-value-marked'));
      script.querySelectorAll('[data-note]').forEach(node => node.removeAttribute('data-note'));
      script.querySelectorAll('[data-training-example-reused]').forEach(node => node.removeAttribute('data-training-example-reused'));
      script.querySelectorAll('button').forEach(button => button.remove());
      // Keep the original dimensions used to produce each block silhouette.
      const sourceRows = [...root.querySelectorAll('.ec-row')];
      for (const [i, row] of [...script.querySelectorAll('.ec-row')].entries()) {
        const source = sourceRows[i];
        if (source?.offsetWidth) row.style.minWidth = source.offsetWidth + 'px';
        if (source?.offsetHeight) row.style.minHeight = source.offsetHeight + 'px';
      }
      stack.append(script);
    }
    if (!stack.children.length) throw new Error('No completed code stack was rendered');
    return stack;
  }

  function identifyDialBlocks(code, selector, kind) {
    for (const block of code.querySelectorAll(selector)) block.dataset.dialOrigin = kind;
  }


  function mountComparison(host, project, meta, loadSource) {
    for (const [selector, kind] of meta.finalMarks) identifyDialBlocks(project, selector, kind);

    const panel = document.createElement('section');
    panel.className = 'dial-code-comparison training-code-compare';
    panel.dataset.dialCase = meta.sources[0].module;
    panel.setAttribute('aria-label', meta.assignment + '와 관련 교과서 예제');
    panel.innerHTML = '<div class="dial-code-grid"><article class="dial-code-card" data-dial-card="project"><div class="dial-code-card-head"><h4></h4><small></small></div><div class="dial-code-window"></div></article></div>' +
      '<svg class="dial-code-arrows" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"></svg>';
    panel.querySelector('h4').textContent = meta.assignment;
    panel.querySelector('.dial-code-card-head small').textContent = meta.finalCopy;
    panel.querySelector('[data-dial-card="project"] .dial-code-window').append(project);
    const grid = panel.querySelector('.dial-code-grid');
    const svg = panel.querySelector('.dial-code-arrows');
    host.append(panel);

    for (const data of meta.sources) {
      const card = document.createElement('article');
      card.className = 'dial-code-card';
      card.dataset.dialCard = data.module;
      card.innerHTML = '<div class="dial-code-card-head"><small></small><h4></h4><p class="dial-code-caption"></p></div><div class="dial-code-window"><p role="status">교과서 완성 코드를 불러오는 중입니다.</p></div>';
      card.querySelector('small').textContent = data.label;
      card.querySelector('h4').textContent = data.title;
      card.querySelector('.dial-code-caption').textContent = data.note;
      grid.append(card);
    }
    const colors = { a: '#b34d00', b: '#0064be', d: '#00764b' };
    const square = value => Math.round(value * 10) / 10;
    function drawConnectors() {
      const bounds = panel.getBoundingClientRect();
      const wide = bounds.width >= 930;
      svg.replaceChildren();
      if (!wide) return;
      svg.setAttribute('viewBox', '0 0 ' + bounds.width + ' ' + bounds.height);
      const ns = 'http://www.w3.org/2000/svg';
      const drawPath = (d, width, stroke) => {
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', stroke);
        path.setAttribute('stroke-width', width);
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        svg.append(path);
      };
      for (const [i, src] of meta.sources.entries()) {
        const card = panel.querySelector('[data-dial-card="' + src.module + '"]');
        const out = panel.querySelector('[data-dial-card="project"]');
        const left = i === 0;
        for (const [j, [,kind]] of src.marks.entries()) {
          const color = colors[kind];
          const marked = [...card.querySelectorAll('.ec-block[data-dial-origin="' + kind + '"]')];
          const from = left ? marked[0] : marked.at(-1);
          const to = out.querySelector('.ec-block[data-dial-origin="' + kind + '"]');
          if (!from || !to || !color) continue;
          // Lead to the edge of a row when the actual reused piece is nested.
          // The nested silhouette remains marked, without a leader crossing its neighbor's text.
          const fAnchor = from.classList.contains('ec-reporter') ? from.closest('.ec-slot')?.closest('.ec-row') || from : from;
          const tAnchor = to.classList.contains('ec-reporter') ? to.closest('.ec-slot')?.closest('.ec-row') || to : to;
          const f = fAnchor.getBoundingClientRect(), t = tAnchor.getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          const fX = square((left ? f.left : f.right) - bounds.left);
          const fY = square((f.top + f.height / 2) - bounds.top + (fAnchor !== from ? j * 9 - 4 : 0));
          const tX = square((left ? t.left : t.right) - bounds.left);
          const tY = square((t.top + t.height / 2) - bounds.top);
          const lane = square((left ? cardRect.left + 10 + 7 * j : cardRect.right - 10 - 7 * j) - bounds.left);
          const seam = square(cardRect.top - bounds.top - 14 - 5 * j);
          const endLane = square(tX + (left ? -45 - 9 * j : 45 + 9 * j));
          const route = 'M ' + fX + ' ' + fY + ' H ' + lane + ' V ' + seam + ' H ' + endLane + ' V ' + tY + ' H ' + tX;
          const arrow = 'M ' + (tX + (left ? -13 : 13)) + ' ' + (tY - 8) + ' L ' + tX + ' ' + tY + ' l ' + (left ? -13 : 13) + ' 8';
          for (const d of [route, arrow]) { drawPath(d, 9.4, '#fff'); drawPath(d, 4.8, color); }
        }
      }
    }
    const fit = () => {
      if (panel.hidden) return;
      const wide = panel.clientWidth >= 930;
      for (const port of panel.querySelectorAll('.dial-code-window')) {
        const stack = port.querySelector('.dial-code-stack');
        if (!stack || !port.clientWidth || !port.clientHeight) continue;
        const main = port.closest('[data-dial-card="project"]');
        const scale = Math.min(main ? 1.1 : .9, (port.clientWidth - (main ? 22 : 61)) / stack.offsetWidth,
          wide ? (port.clientHeight - 10) / stack.offsetHeight : 1);
        if (!(scale > 0)) continue;
        stack.style.transform = 'scale(' + scale + ')';
        port.style.setProperty('--dial-stack-width', (stack.offsetWidth * scale) + 'px');
        if (!wide) port.style.setProperty('--dial-stack-height', (stack.offsetHeight * scale + 8) + 'px');
        else port.style.removeProperty('--dial-stack-height');
      }
      drawConnectors();
    };
    const dialResizer = new ResizeObserver(fit);
    dialResizer.observe(panel);
    for (const port of panel.querySelectorAll('.dial-code-window')) dialResizer.observe(port);
    requestAnimationFrame(fit);
    document.fonts?.ready.then(fit);

    for (const data of meta.sources) {
      const port = panel.querySelector('[data-dial-card="' + data.module + '"] .dial-code-window');
      loadSource(data.module, data.view, data.expect).then(code => {
        if (!panel.isConnected) return;
        for (const [selector, kind] of data.marks) identifyDialBlocks(code, selector, kind);
        port.replaceChildren(code);
        requestAnimationFrame(fit);
      }).catch(() => {
        if (panel.isConnected) port.firstElementChild.textContent =
          '이 예제 코드를 불러오지 못했습니다. 슬라이드에서 모듈별 예제 코드 링크로 확인하세요.';
      });
    }
    return () => { dialResizer.disconnect(); panel.remove(); };
  }
  function mountDialExamples(root, program, meta, loadExample, box) {
    const layer = document.createElement('section');
    layer.className = 'dial-examples-overlay';
    layer.setAttribute('aria-label', '다이얼 방향 표지판에 활용한 교과서 코드');
    box.forEach((value, i) => layer.style.setProperty(['--examples-x','--examples-y','--examples-width','--examples-height'][i], value + 'px'));
    const arrows = document.createElementNS('http://www.w3.org/2000/svg','svg');
    arrows.classList.add('dial-inline-arrows');
    arrows.setAttribute('aria-hidden','true');
    root.append(layer, arrows);
    function drawLinks() {
      const bounds = root.getBoundingClientRect(), scale = bounds.width/root.offsetWidth;
      if (!scale) return;
      const local = node => {
        const rect = node.getBoundingClientRect();
        return {left:(rect.left-bounds.left)/scale,right:(rect.right-bounds.left)/scale,
          top:(rect.top-bounds.top)/scale,bottom:(rect.bottom-bounds.top)/scale};
      };
      arrows.setAttribute('viewBox', '0 0 ' + root.offsetWidth + ' ' + root.offsetHeight);
      arrows.replaceChildren();
      const draw = (points, color) => {
        for (const [stroke,width] of [['white',11],[color,5.5]]) {
          const line=document.createElementNS('http://www.w3.org/2000/svg','path');
          line.setAttribute('d',points);
          line.setAttribute('stroke',stroke);
          line.setAttribute('stroke-width',width);
          arrows.append(line);
        }
      };
      const panel=local(layer);
      for (const [i, source] of meta.sources.entries()) {
        const [selector, key]=meta.finalMarks[i];
        const target=program.querySelector(selector)?.querySelector(':scope > .ec-row');
        const origin=layer.querySelector('[data-dial-card="'+source.module+'"] [data-dial-origin="'+key+'"] > .ec-row');
        if (!target||!origin) continue;
        const to=local(target), from=local(origin), seam=panel.top-7;
        const onLeft=i===0, x=onLeft?to.left:to.left+(to.right-to.left)*.84;
        const fromY=(from.top+from.bottom)/2, toY=onLeft?(to.top+to.bottom)/2:to.bottom;
        const lane=onLeft?Math.max(9,panel.left-5):Math.min(root.offsetWidth-9,panel.right+5);
        const path=onLeft
          ? 'M '+from.left+' '+fromY+' H '+lane+' V '+toY+' H '+x
          : 'M '+from.right+' '+fromY+' H '+lane+' V '+seam+' H '+x+' V '+toY;
        const head=onLeft
          ? 'M '+(x-14)+' '+(toY-8)+' L '+x+' '+toY+' L '+(x-14)+' '+(toY+8)
          : 'M '+(x-8)+' '+(toY+14)+' L '+x+' '+toY+' L '+(x+8)+' '+(toY+14);
        draw(path+' '+head,onLeft?'#b34d00':'#0064be');
      }
    }
    let fitFrame;
    const fit = () => {
      cancelAnimationFrame(fitFrame);
      fitFrame = requestAnimationFrame(() => {
        for (const port of layer.querySelectorAll('.dial-code-window')) {
          const stack = port.firstElementChild;
          if (!stack?.matches('.dial-code-stack')) continue;
          const scale = Math.min((port.clientWidth - 12) / stack.offsetWidth, (port.clientHeight - 8) / stack.offsetHeight);
          if (scale <= 0) continue;
          stack.style.transform = 'scale(' + scale + ')';
          stack.style.left = Math.max(6, (port.clientWidth - stack.offsetWidth * scale) / 2) + 'px';
          stack.style.top = Math.max(4, (port.clientHeight - stack.offsetHeight * scale) / 2) + 'px';
        }
        drawLinks();
      });
    };
    const resizer = new ResizeObserver(fit);
    for (const data of meta.sources) {
      const card = document.createElement('article');
      card.className = 'dial-code-card';
      card.dataset.dialCard = data.module;
      const title = document.createElement('h3');
      title.className = 'dial-example-caption';
      title.textContent = data.caption;
      const port = document.createElement('div');
      port.className = 'dial-code-window';
      port.setAttribute('aria-busy','true');
      card.append(title, port);
      layer.append(card);
      resizer.observe(port);
      loadExample(data.module, data.view, data.expect).then(code => {
        if (!layer.isConnected) return;
        const excerpt = typeof data.excerpt === 'function' ? data.excerpt(code) : code.querySelector(data.excerpt);
        if (!excerpt) throw new Error('No matching excerpt in the textbook example');
        let script = excerpt;
        if (!script.classList.contains('ec-script')) {
          script = excerpt.closest('.ec-script').cloneNode(false);
          script.append(excerpt);
        }
        code.replaceChildren(script);
        for (const [selector, kind] of data.marks) identifyDialBlocks(code, selector, kind);
        port.replaceChildren(code);
        port.removeAttribute('aria-busy');
        fit();
      }).catch(error => {
        console.warn('Textbook excerpt unavailable:', data.module, error);
        port.removeAttribute('aria-busy');
        port.textContent = '교과서 예제 코드를 불러오지 못했습니다.';
      });
    }
    return () => { resizer.disconnect(); cancelAnimationFrame(fitFrame); layer.remove(); arrows.remove(); };
  }

  async function loadSource(host, base, module, prepare, expected, entry = new URL(module + '/index.html', base), stage = 'common/stage.html') {
    const sourceFrame = document.createElement('iframe');
    sourceFrame.className = 'dial-code-source';
    sourceFrame.title = '비교용 원본 코드';
    sourceFrame.setAttribute('aria-hidden', 'true');
    sourceFrame.tabIndex = -1;
    sourceFrame.inert = true;
    const url = new URL(stage, base);
    url.searchParams.set('lesson', entry);
    url.searchParams.set('embedded', '1');
    url.searchParams.set('view', 'content');
    url.searchParams.set('student', '1');
    sourceFrame.src = url.href;
    host.append(sourceFrame);

    try {
      let program;
      let sourceDoc;
      const expires = performance.now() + 15000;
      // Wait for each real controller, then allow its block renderer to finish.
      do {
        const inner = sourceFrame.contentDocument?.querySelector('#phycomStage');
        sourceDoc = inner?.contentDocument;
        if (sourceDoc?.readyState === 'complete') program ??= prepare(inner.contentWindow, sourceDoc);
        if (program?.querySelector(expected)) break;
        await new Promise(resolve => setTimeout(resolve, 100));
      } while (performance.now() < expires);
      if (!program?.querySelector(expected)) throw new Error('Textbook code was unavailable');
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return snapshotDialCode(program);
    } finally {
      sourceFrame.remove();
    }
  }


  function install({ root, controller, kind }) {
    const meta = comparisons[kind];
    const stage = root.querySelector('.entry-stage');
    const base = new URL('../../', location.href);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'entry-compare-btn';
    button.hidden = true;
    button.textContent = '세 코드 비교 보기';
    button.setAttribute('aria-expanded','false');
    root.querySelector('.entry-save-wrap').after(button);
    const program = controller.renderer.host;
    let dispose, onFinish, dialLayout;
    const execution = controller.execution;
    const useDialExamples = kind === 'dial';
    if (useDialExamples) {
      // Restore the exact visible code layout while replacing only the execution card.
      const baseClose = execution.close.bind(execution);
      const baseOpen = execution.open.bind(execution);
      execution.close = () => {
        if (atEnd() && execution.key === 'project' && !execution.preview && !execution.overlay.hidden) {
          const card = execution.overlay.firstElementChild;
          dialLayout = {style: program.getAttribute('style'), scroll: [program.scrollLeft, program.scrollTop],
            box: [card.offsetLeft, card.offsetTop, card.offsetWidth, card.offsetHeight]};
        }
        baseClose();
      };
      execution.open = (...args) => {
        if (dispose) close();
        return baseOpen(...args);
      };
      execution.overlay.querySelector('.entry-result-close').addEventListener('click', event => {
        if (!atEnd() || execution.key !== 'project' || execution.preview) return;
        event.stopImmediatePropagation();
        open();
        button.focus({preventScroll:true});
      }, true);
    }
    const codeCache = new Map();
    const loadExample = (module, prepare, expected) => {
      if (!codeCache.has(module)) {
        const request = loadSource(root, base, module, prepare, expected)
          .catch(error => {codeCache.delete(module);throw error;});
        codeCache.set(module, request);
      }
      return codeCache.get(module).then(code => code.cloneNode(true));
    };
    const atEnd = () => controller.index === controller.states.length - 1;
    const close = () => {
      dispose?.();
      dispose = undefined;
      if (stage.hasAttribute('data-showing-comparison')) {
        stage.removeAttribute('data-showing-comparison');
        program.hidden = false;
        program.inert = false;
      }
      button.setAttribute('aria-expanded','false');
      button.textContent = '세 코드 비교 보기';
    };
    const update = () => {
      close();
      button.hidden = !atEnd();
      button.disabled = false;
      if (!atEnd()) dialLayout = undefined;
    };
    const open = () => {
      if (!atEnd() || dispose) return;
      root.entrySave?.set(false);
      if (useDialExamples) {
        if (!dialLayout && execution.overlay.hidden) execution.open('project');
        execution.close();
        if (!dialLayout) return;
        const originalStyle = program.getAttribute('style');
        const originalScroll = [program.scrollLeft, program.scrollTop];
        if (dialLayout.style !== null) program.setAttribute('style', dialLayout.style);
        program.scrollTo(...dialLayout.scroll);
        const [left, originalTop, width, originalHeight]=dialLayout.box;
        const rootBox=root.getBoundingClientRect(), scale=rootBox.width/root.offsetWidth;
        const codeBottom=Math.max(...[...program.querySelectorAll('.ec-script')].map(script =>
          (script.getBoundingClientRect().bottom-rootBox.top)/scale));
        const top=Math.max(originalTop,Math.ceil(codeBottom)+13);
        const stop = mountDialExamples(root, program, meta, loadExample,
          [left,top,width,Math.max(0,originalHeight+originalTop-top)]);
        dispose = () => {
          stop();
          if (originalStyle === null) program.removeAttribute('style');
          else program.setAttribute('style', originalStyle);
          program.scrollTo(...originalScroll);
        };
        button.setAttribute('aria-expanded','true');
        button.textContent = '완성 코드 보기';
        return;
      }
      execution.close();
      stage.scrollTo(0, 0);
      const code = snapshotDialCode(program);
      const wrapper = document.createElement('div');
      wrapper.className = 'project-code-comparison-host';
      stage.append(wrapper);
      const stop = mountComparison(wrapper, code, meta, loadExample);
      dispose = () => { stop(); wrapper.remove(); };
      program.hidden = true;
      program.inert = true;
      stage.setAttribute('data-showing-comparison','');
      button.setAttribute('aria-expanded','true');
      button.disabled = false;
      button.textContent = '완성 코드 보기';
    };
    button.addEventListener('click', () => {
      if (dispose) {
        close();
        if (useDialExamples) {
          const layout = dialLayout;
          execution.open('project');
          if (layout) {
            if (layout.style !== null) program.setAttribute('style', layout.style);
            program.scrollTo(...layout.scroll);
            const card = execution.overlay.firstElementChild;
            card.style.top = layout.box[1] + 'px';
            card.style.maxHeight = layout.box[3] + 'px';
          }
        } else controller.activate(true);
      } else open();
    });
    root.addEventListener('entry:state', update);
    update();
    return {
      close,
      preview(done) {
        onFinish = done;
        controller.activate(true);
      },
      move(direction) {
        if (direction < 0 && (onFinish || dispose)) return true;
        if (!atEnd() || direction < 0) return false;
        if (!dispose) open();
        else if (onFinish) onFinish();
        return true;
      }
    };
  }

  window.ProjectCodeComparison = { comparisons, snapshotDialCode, identifyDialBlocks, loadSource, install };
})();
