(() => {
  'use strict';
  // Keep native fragment navigation, including repeated clicks on the same link.
  let highlighted, clearHighlight;
  document.querySelectorAll('.news a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const entry = document.getElementById(link.hash.slice(1));
      if (!entry) return;
      clearTimeout(clearHighlight);
      highlighted?.classList.remove('jump-highlight');
      highlighted = entry;
      void entry.offsetWidth; // Restart the cue even if the same entry is still highlighted.
      entry.classList.add('jump-highlight');
      clearHighlight = setTimeout(() => entry.classList.remove('jump-highlight'), 1800);
    });
  });
  const root = document.documentElement;
  const en = root.lang.startsWith('en');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const selectors = document.querySelectorAll('.theme-switch select');
  let preference = 'auto';
  try {
    preference = localStorage.getItem('lxr.theme') || 'auto';
  } catch (_) {}
  function applyTheme() {
    if (!['light', 'dark', 'auto'].includes(preference)) preference = 'auto';
    const dark = preference === 'auto' ? system.matches : preference === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    for (const s of selectors) {
      s.value = preference;
      s.title = s.getAttribute('aria-label') + ' · ' + s.selectedOptions[0].textContent;
    }
    window.dispatchEvent(new Event('themechange'));
  }
  applyTheme();
  selectors.forEach((s) =>
    s.addEventListener('change', () => {
      preference = s.value;
      try {
        localStorage.setItem('lxr.theme', preference);
      } catch (_) {}
      applyTheme();
    }),
  );
  system.addEventListener('change', applyTheme);
  window.addEventListener('storage', (e) => {
    if (e.key === 'lxr.theme') {
      preference = e.newValue || 'auto';
      applyTheme();
    }
  });

  const nav = document.querySelector('header nav');
  const current = nav.querySelector('[aria-current]');
  if (current) {
    function mark(link) {
      nav.style.setProperty('--at', link.offsetLeft + 'px');
      nav.style.setProperty('--length', link.offsetWidth + 'px');
    }
    const restore = () => mark(current);
    restore();
    nav.classList.add('tracked');
    nav.querySelectorAll('a:not([lang])').forEach((link) => {
      link.addEventListener('pointerenter', () => mark(link));
      link.addEventListener('focus', () => mark(link));
      link.addEventListener('blur', restore);
    });
    nav.addEventListener('pointerleave', restore);
    nav.querySelector('a[lang]')?.addEventListener('pointerenter', restore);
    new ResizeObserver(restore).observe(nav);
  }
  const progress = document.getElementById('reading');
  function measure() {
    const range = root.scrollHeight - root.clientHeight;
    const fraction = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
  }
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();

  const copy = document.querySelector('.copy-email');
  if (copy) {
    const email = copy.previousElementSibling.getAttribute('href').slice(7);
    const hint = copy.querySelector('[role=status]');
    const reset = () => (hint.textContent = copy.getAttribute('aria-label'));
    let timeout;
    reset();
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      clearTimeout(timeout);
      try {
        await navigator.clipboard.writeText(email);
        hint.textContent = en ? 'Copied' : '已复制';
      } catch (_) {
        window.prompt(en ? 'Copy email address' : '复制邮箱地址', email);
      }
      copy.classList.add('feedback');
      timeout = setTimeout(() => {
        copy.classList.remove('feedback');
        reset();
      }, 1800);
    });
  }
})();
