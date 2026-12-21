(() => {
  'use strict';
  const en = document.documentElement.lang.startsWith('en');
  const main = document.querySelector('.detail');
  const chapters = main.querySelectorAll(':scope > h2[id]');
  if (chapters.length > 1 && !main.classList.contains('paper')) {
    const links = document.createElement('div');
    links.className = 'chapters';
    links.setAttribute('role', 'navigation');
    links.setAttribute('aria-label', en ? 'On this page' : '本页目录');
    for (const section of chapters) {
      const link = document.createElement('a');
      link.href = '#' + section.id;
      link.textContent = section.textContent;
      links.append(link);
    }
    const meta = main.querySelector('.project-tag')?.parentElement || main.querySelector('h1');
    meta.after(links);
  }

  const comparison = main.querySelector('.comparison');
  if (comparison) {
    const slider = comparison.querySelector('input');
    const move = () => {
      comparison.style.setProperty('--split', slider.value + '%');
      slider.setAttribute('aria-valuetext', slider.value + '%');
    };
    slider.addEventListener('input', move);
    move();
    comparison.hidden = false;
    const views = comparison.querySelectorAll('[data-view]');
    for (const button of views) {
      button.addEventListener('click', () => {
        comparison.dataset.view = button.dataset.view;
        for (const view of views) view.setAttribute('aria-pressed', String(view === button));
      });
    }
  }

  const dialog = main.querySelector('.viewer');
  if (!dialog?.showModal) return;
  const viewport = dialog.querySelector('.viewport');
  const picture = new Image();
  picture.draggable = false;
  const reset = dialog.querySelector('[data-action=fit]');
  const pointers = new Map();
  let scale, x, y;
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));

  function paint() {
    x = clamp(x, Math.max(0, (picture.clientWidth * scale - viewport.clientWidth) / 2));
    y = clamp(y, Math.max(0, (picture.clientHeight * scale - viewport.clientHeight) / 2));
    picture.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
    viewport.classList.toggle('zoomed', scale > 1);
    reset.textContent = Math.round(scale * 100) + '%';
    dialog.querySelector('[data-action=out]').disabled = scale <= 1;
    dialog.querySelector('[data-action=in]').disabled = scale >= 6;
  }
  function fit() {
    scale = 1;
    x = y = 0;
    paint();
  }
  // Pin the point under the cursor or the midpoint between two fingers.
  function zoom(factor, focus, previous = focus) {
    const next = Math.min(6, Math.max(1, scale * factor));
    if (focus) {
      const rect = viewport.getBoundingClientRect();
      const cx = rect.left + rect.width / 2,
        cy = rect.top + rect.height / 2;
      x = focus.clientX - cx - ((previous.clientX - cx - x) * next) / scale;
      y = focus.clientY - cy - ((previous.clientY - cy - y) * next) / scale;
    } else {
      x *= next / scale;
      y *= next / scale;
    }
    scale = next;
    paint();
  }
  for (const image of main.querySelectorAll('.project-hero, .project-figure img')) {
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'enlarge';
    open.setAttribute('aria-label', (en ? 'Enlarge ' : '放大查看') + image.alt);
    open.setAttribute('aria-haspopup', 'dialog');
    image.before(open);
    open.append(image);
    open.addEventListener('click', () => {
      picture.src = image.currentSrc || image.src;
      picture.alt = image.alt;
      dialog.querySelector('#picture-title').textContent = image.alt;
      viewport.append(picture);
      dialog.showModal();
      fit();
    });
  }
  new ResizeObserver(() => {
    if (dialog.open) paint();
  }).observe(viewport);
  dialog.addEventListener('close', () => {
    pointers.clear();
    picture.remove();
  });
  dialog.querySelector('[data-action=close]').onclick = () => dialog.close();
  dialog.querySelector('[data-action=in]').onclick = () => zoom(1.5);
  dialog.querySelector('[data-action=out]').onclick = () => zoom(1 / 1.5);
  reset.onclick = fit;
  dialog.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case '+':
      case '=':
        zoom(1.5);
        break;
      case '-':
        zoom(1 / 1.5);
        break;
      case '0':
        fit();
        break;
      case 'ArrowLeft':
        x += 48;
        break;
      case 'ArrowRight':
        x -= 48;
        break;
      case 'ArrowUp':
        y += 48;
        break;
      case 'ArrowDown':
        y -= 48;
        break;
      default:
        return;
    }
    event.preventDefault();
    paint();
  });
  viewport.addEventListener('dblclick', (event) => (scale > 1 ? fit() : zoom(2.5, event)));
  viewport.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      zoom(Math.exp(-clamp(event.deltaY, 150) * 0.0025), event);
    },
    { passive: false },
  );
  function gesture() {
    const [a, b] = pointers.values();
    if (!b) return { clientX: a.clientX, clientY: a.clientY, distance: 1 };
    return {
      clientX: (a.clientX + b.clientX) / 2,
      clientY: (a.clientY + b.clientY) / 2,
      distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    };
  }
  viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || pointers.size >= 2) return;
    pointers.set(event.pointerId, event);
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    const before = gesture();
    pointers.set(event.pointerId, event);
    const after = gesture();
    zoom(after.distance / before.distance, after, before);
  });
  viewport.addEventListener('lostpointercapture', (event) => pointers.delete(event.pointerId));
})();
