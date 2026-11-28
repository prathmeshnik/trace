/* ============================================================
   TRACE — signal collection instrument
   SCAFFOLD: gate, top bar, feed and login wiring only.
   Sections are added one commit at a time.
   ============================================================ */
(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const sid = 'TR-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();

  const state = {
    meta: { session: sid, started: new Date().toISOString(), startedMs: Date.now(), login: {} },
    environment: {}, fingerprints: {}, network: {}, location: {}, ip: {}, storage: {},
    browser: {}, external: {}, tabs: {}, performance: {}, media: { stalls: 0, stallMs: 0 },
    behavior: {
      scroll: { events: 0, dirChanges: 0, stops: 0, max: 0, samples: [] },
      mouse: { moves: 0, quadrants: {} },
      clicks: [], hovers: [], selections: [], keys: 0, keyIntervals: [], copies: 0, pastes: 0, context: 0,
      focus: 0, blur: 0, visibility: [], resize: 0
    },
    engagement: { dwell: {}, sectionChanges: 0, videos: [], links: [], form: {} },
    events: []
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = str => { let h = 0; for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(16).padStart(8, '0').toUpperCase(); };

  // Umami gets only named traffic events — never demo signals or PII.
  const track = (name, data) => {
    try { if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data); } catch (_) {}
  };

  /* -------------------------- LOG + FEED -------------------------- */
  let profileTimer = 0;
  function log(cat, signal, value) {
    const t = new Date();
    const ev = { t: t.toISOString(), cat, signal, value: String(value) };
    state.events.push(ev);
    $('counter').textContent = String(state.events.length).padStart(4, '0');
    const row = document.createElement('div');
    row.className = 'feed-row';
    row.innerHTML = `<time>${esc(t.toISOString().slice(11, 19))}</time><b>${esc(cat)}</b><span>${esc(signal)}: ${esc(value)}</span>`;
    $('feed-list').appendChild(row);
    while ($('feed-list').children.length > 150) $('feed-list').firstChild.remove();
    clearTimeout(profileTimer);
    profileTimer = setTimeout(refreshProfile, 300);
  }

  // Temporary placeholders. Replaced by the real functions in later commits.
  const refreshProfile = () => {};
  const renderDwell = () => {};
  const renderTextSignals = () => {};

  const saveBlob = (content, name, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return name;
  };

  /* ---------------------- PASSIVE ENVIRONMENT --------------------- */
  function collectEnvironment() {
    const e = state.environment;
    e.userAgent = navigator.userAgent;
    e.platform = navigator.platform || '—';
    e.languages = (navigator.languages || [navigator.language || '—']).join(', ');
    e.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '—';
    e.utcOffset = 'UTC' + (new Date().getTimezoneOffset() > 0 ? '-' : '+') + Math.abs(new Date().getTimezoneOffset() / 60) + 'h';
    e.screen = screen.width + '×' + screen.height + ' / avail ' + screen.availWidth + '×' + screen.availHeight + ' / ' + screen.colorDepth + '-bit';
    e.viewport = innerWidth + '×' + innerHeight;
    e.devicePixelRatio = String(devicePixelRatio);
    e.cpuCores = String(navigator.hardwareConcurrency || 'NOT EXPOSED');
    e.deviceMemory = navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'NOT EXPOSED';
    e.touchPoints = String(navigator.maxTouchPoints || 0);
    e.cookiesEnabled = String(navigator.cookieEnabled);
    e.doNotTrack = navigator.doNotTrack || 'NOT SET';
    e.globalPrivacyControl = String(navigator.globalPrivacyControl || 'NOT SET');
    e.automation = String(!!navigator.webdriver);
    e.colorGamut = matchMedia('(color-gamut: p3)').matches ? 'P3 / WIDE' : 'STANDARD';
    e.reducedMotion = String(matchMedia('(prefers-reduced-motion: reduce)').matches);
    e.referrer = document.referrer || 'NONE / DIRECT ENTRY';
    e.online = String(navigator.onLine);

    const put = (id, v) => { $(id).textContent = v; };
    put('d-ua', e.userAgent); put('d-platform', e.platform); put('d-lang', e.languages);
    put('d-tz', e.timezone + ' ' + e.utcOffset); put('d-screen', e.screen);
    put('d-viewport', e.viewport); put('d-dpr', e.devicePixelRatio);
    put('d-cores', e.cpuCores); put('d-memory', e.deviceMemory);
    put('d-touch', e.touchPoints); put('d-cookies', e.cookiesEnabled); put('d-dnt', e.doNotTrack);

    Object.entries(e).forEach(([k, v]) => log('ENVIRONMENT', k.replace(/([A-Z])/g, ' $1').toUpperCase(), v));
  }

  /* ------------------------- WIRING ------------------------------- */
  $('menu-toggle').addEventListener('click', () => {
    const open = $('menu-panel').classList.toggle('is-open');
    $('menu-toggle').setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('#menu-panel .btn').forEach(b => b.addEventListener('click', () => {
    $('menu-panel').classList.remove('is-open');
    $('menu-toggle').setAttribute('aria-expanded', 'false');
  }));

  $('feed-toggle').addEventListener('click', () => { $('feed').hidden = !$('feed').hidden; });
  $('feed-close').addEventListener('click', () => { $('feed').hidden = true; });

  $('clear').addEventListener('click', () => {
    try {
      localStorage.clear(); sessionStorage.clear();
      document.cookie = 'trace_id=; max-age=0; path=/';
    } catch (_) { /* restricted context */ }
    state.events.length = 0;
    state.behavior.clicks.length = 0; state.behavior.hovers.length = 0; state.behavior.selections.length = 0;
    state.behavior.scroll.samples.length = 0;
    state.behavior.keyIntervals.length = 0;
    state.media.stalls = 0; state.media.stallMs = 0;
    state.behavior.copies = 0; state.behavior.pastes = 0;
    renderTextSignals();
    $('feed-list').innerHTML = '';
    $('counter').textContent = '0000';
    log('SYSTEM', 'DATA CLEARED', 'Local identifiers and captured signals wiped from this page');
  });

  // Simulated identity generator — no real credentials are ever requested.
  const simulated = { email: '', pass: '' };
  function generateIdentity() {
    const names = ['operator', 'surveyor', 'observer', 'probe', 'unit', 'specimen', 'agent', 'subject'];
    const domains = ['trace-demo.invalid', 'simulation.test', 'example.invalid', 'fake-domain.test'];
    const charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const name = names[Math.floor(Math.random() * names.length)] + '-' + Math.random().toString(36).slice(2, 7);
    simulated.email = name + '@' + domains[Math.floor(Math.random() * domains.length)];
    simulated.pass = Array.from({ length: 14 }, () => charset[Math.floor(Math.random() * charset.length)]).join('');
    $('gen-email').textContent = simulated.email;
    $('gen-pass').textContent = simulated.pass;
  }
  generateIdentity();
  $('regen').addEventListener('click', () => { generateIdentity(); });

  $('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const email = simulated.email;
    const pass = simulated.pass;
    state.meta.login = { email, passLength: pass.length, at: new Date().toISOString() };

    $('login').hidden = true;
    $('topbar').hidden = false;
    $('site').hidden = false;
    document.querySelector('.localbar').hidden = false;
    $('s-session').textContent = sid;
    $('s-started').textContent = state.meta.started.slice(11, 19) + ' UTC';

    log('IDENTITY', 'EMAIL CAPTURED', email);
    log('IDENTITY', 'PASSPHRASE LENGTH', pass.length + ' characters — value discarded in this demo');
    log('SYSTEM', 'SESSION INITIALIZED', sid);
    collectEnvironment();
    track('instrument-start', { method: 'simulated' });

    scrollTo(0, 0);
  });

  // The cross-tab demo opens a second copy of this page; log in automatically there.
  if (new URLSearchParams(location.search).has('tabdemo')) {
    $('login-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  }
})();
