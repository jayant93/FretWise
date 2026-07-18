/* ============================================================
   fretwise — client bootstrap
   ============================================================
   Initialises all page widgets lazily after DOM is ready.
   Widget JS files are injected dynamically so pages that
   don't need them pay zero cost.
   ============================================================ */

(function () {
  'use strict';

  const MODULES = {
    Metronome:    '/js/metronome.js',
    Tuner:        '/js/tuner.js',
    Fretboard:    '/js/fretboard.js',
    BackingPlayer:'/js/backing.js',
    renderHeatmap:'/js/heatmap.js',
  };

  const loadedScripts = new Set();
  function loadScript(src) {
    if (loadedScripts.has(src)) return Promise.resolve();
    loadedScripts.add(src);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  async function ensure(name) {
    if (window[name]) return window[name];
    await loadScript(MODULES[name]);
    return window[name];
  }

  // ── Mobile hamburger nav ─────────────────────────────────
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const nav    = document.getElementById('main-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('open', !expanded);
    });

    // Close nav when a link is clicked.
    nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    // Close when clicking outside.
    document.addEventListener('click', (e) => {
      if (!toggle.contains(e.target) && !nav.contains(e.target)) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ── Stat count-up animation ──────────────────────────────
  function animateCountUp(el) {
    const raw   = el.textContent.trim();
    const match = raw.match(/^([\d.]+)(.*)$/);
    if (!match) return;

    const target = parseFloat(match[1]);
    const suffix = match[2] || '';
    if (!isFinite(target) || target === 0) return;

    const start    = performance.now();
    const duration = 900;
    const isFloat  = raw.includes('.');
    const decimals = isFloat ? (raw.split('.')[1] || '').length : 0;

    function tick(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out-expo
      const eased = 1 - Math.pow(2, -10 * progress);
      const value = target * eased;
      el.textContent = (isFloat ? value.toFixed(decimals) : Math.round(value)) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function initStatCountUp() {
    document.querySelectorAll('.stat-value').forEach(animateCountUp);
  }

  // ── Widget wiring ────────────────────────────────────────
  async function initWidgets() {
    document.querySelectorAll('[data-widget="metronome"]').forEach(async el => {
      const M = await ensure('Metronome');
      new M(el);
    });

    document.querySelectorAll('[data-widget="tuner"]').forEach(async el => {
      const T = await ensure('Tuner');
      new T(el);
    });

    document.querySelectorAll('[data-widget="fretboard"]').forEach(async el => {
      const F = await ensure('Fretboard');
      new F(el);
    });

    document.querySelectorAll('[data-widget="backing"]').forEach(async el => {
      const B = await ensure('BackingPlayer');
      new B(el);
    });

    if (document.querySelector('.heatmap')) {
      const render = await ensure('renderHeatmap');
      document.querySelectorAll('.heatmap').forEach(el => render(el));
    }

    document.querySelectorAll('[data-widget="timer"]').forEach(el => initTimer(el));
  }

  // ── Practice timer ───────────────────────────────────────
  function initTimer(el) {
    const display  = el.querySelector('.timer-display');
    const startBtn = el.querySelector('.timer-start');
    const resetBtn = el.querySelector('.timer-reset');
    let seconds = 0;
    let running = false;
    let intervalID = null;

    const format = (s) => {
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    };

    startBtn.addEventListener('click', () => {
      if (running) {
        clearInterval(intervalID);
        running = false;
        startBtn.textContent = 'Resume';
        display.classList.remove('running');
      } else {
        intervalID = setInterval(() => { seconds++; display.textContent = format(seconds); }, 1000);
        running = true;
        startBtn.textContent = 'Pause';
        display.classList.add('running');
      }
    });

    resetBtn.addEventListener('click', () => {
      clearInterval(intervalID);
      seconds = 0;
      running = false;
      display.textContent = '00:00';
      display.classList.remove('running');
      startBtn.textContent = 'Start';
    });
  }

  // ── Form wiring ──────────────────────────────────────────
  function serializeForm(form) {
    const data  = {};
    const multi = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') {
        if (el.checked) {
          if (!multi[el.name]) multi[el.name] = [];
          multi[el.name].push(el.value);
        }
      } else if (el.type === 'radio') {
        if (el.checked) data[el.name] = el.value;
      } else {
        if (el.value !== '') data[el.name] = el.value;
      }
    }
    return { ...data, ...multi };
  }

  async function submitSessionForm(form, status) {
    const payload = serializeForm(form);
    status.textContent = 'Logging…';
    status.style.color = 'var(--text-3)';
    try {
      const res  = await fetch('/api/sessions', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.ok) {
        status.textContent = '✓ Session logged';
        status.style.color = 'var(--good)';
        setTimeout(() => window.location.reload(), 800);
      } else {
        status.textContent = 'Error: ' + (json.error || 'unknown');
        status.style.color = 'var(--danger)';
      }
    } catch (err) {
      status.textContent = 'Network error: ' + err.message;
      status.style.color = 'var(--danger)';
    }
  }

  function wireForms() {
    document.querySelectorAll('.session-log-form, .quicklog-form').forEach(form => {
      const status = form.querySelector('.form-status');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        submitSessionForm(form, status);
      });
    });
  }

  // ── Boot ─────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initWidgets();
    wireForms();
    initStatCountUp();
  });
})();
