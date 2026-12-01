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

  /* --------------------- ADVANCED FINGERPRINTING ------------------ */
  async function collectFingerprints() {
    let canvas = 'UNAVAILABLE';
    try {
      const c = document.createElement('canvas'); c.width = 300; c.height = 70;
      const x = c.getContext('2d');
      x.textBaseline = 'top'; x.font = '17px "Arial"';
      x.fillStyle = '#E61919'; x.fillRect(0, 0, 140, 34);
      x.fillStyle = '#0A0A0A'; x.fillText('TRACE — Aa1 𝄞 🚀', 3, 3);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = '#00FFFF';
      x.beginPath(); x.arc(80, 26, 22, 0, Math.PI * 2); x.fill();
      canvas = hash(c.toDataURL());
    } catch (_) { /* blocked */ }
    state.fingerprints.canvas = canvas;
    $('d-canvas').textContent = canvas;
    $('b-canvas').textContent = canvas === 'UNAVAILABLE' ? 'BLOCKED' : canvas + (state.browser.name === 'BRAVE' ? ' (FARBLED / NOISY)' : '');
    log('FINGERPRINT', 'CANVAS HASH', canvas);

    let webgl = 'UNAVAILABLE';
    try {
      const gl = document.createElement('canvas').getContext('webgl') || document.createElement('canvas').getContext('experimental-webgl');
      if (gl) {
        const d = gl.getExtension('WEBGL_debug_renderer_info');
        const vendor = d ? gl.getParameter(d.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR);
        const renderer = d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        const exts = gl.getSupportedExtensions() || [];
        webgl = (vendor + ' / ' + renderer).slice(0, 80);
        state.fingerprints.webgl = { vendor, renderer, extensions: exts.length, hash: hash(vendor + renderer + exts.join(',')) };
        log('FINGERPRINT', 'WEBGL GPU', webgl);
        log('FINGERPRINT', 'WEBGL EXTENSIONS', exts.length + ' supported / hash ' + state.fingerprints.webgl.hash);
      }
    } catch (_) { /* blocked */ }
    if (!state.fingerprints.webgl) state.fingerprints.webgl = webgl;
    $('d-webgl').textContent = webgl;

    let audio = 'UNAVAILABLE';
    try {
      const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (AC) {
        const ctx = new AC(1, 44100, 44100);
        const osc = ctx.createOscillator(); osc.type = 'triangle'; osc.frequency.value = 10000;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -50; comp.knee.value = 40; comp.ratio.value = 12;
        comp.attack.value = 0; comp.release.value = 0.25;
        osc.connect(comp); comp.connect(ctx.destination); osc.start(0);
        const buf = await ctx.startRendering();
        const data = buf.getChannelData(0);
        let sum = 0; for (let i = 4500; i < 5000; i++) sum += Math.abs(data[i]);
        audio = sum.toFixed(6);
      }
    } catch (_) { /* blocked */ }
    state.fingerprints.audio = audio;
    $('d-audio').textContent = audio;
    log('FINGERPRINT', 'AUDIO STACK', audio);

    const out = $('d-webrtc');
    try {
      if (!window.RTCPeerConnection) throw 0;
      const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
      let done = false;
      const finish = v => {
        if (done) return; done = true;
        out.textContent = v;
        $('b-webrtc').textContent = v;
        log('FINGERPRINT', 'LOCAL IP VIA WEBRTC', v);
        try { pc.close(); } catch (_) {}
      };
      pc.createDataChannel('trace');
      pc.onicecandidate = ev => {
        if (!ev.candidate) return;
        const s = ev.candidate.candidate;
        const ip = (s.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/) || s.match(/\b[0-9a-f]{4,}(?::[0-9a-f]{2,}){2,}\b/i) || [])[0];
        if (ip) finish(ip);
      };
      pc.createOffer().then(o => pc.setLocalDescription(o)).catch(() => finish('UNAVAILABLE'));
      setTimeout(() => finish('MASKED / NOT EXPOSED'), 3000);
    } catch (_) {
      out.textContent = 'UNAVAILABLE';
      $('b-webrtc').textContent = 'UNAVAILABLE';
      log('FINGERPRINT', 'LOCAL IP VIA WEBRTC', 'UNAVAILABLE');
    }
  }

  /* ------------ EXTRA PASSIVE SIGNALS (NO PERMISSION) -------------- */
  async function collectClientHints() {
    const uaData = navigator.userAgentData;
    if (!uaData) { log('ENVIRONMENT', 'CLIENT HINTS', 'NOT EXPOSED'); return; }
    try {
      const hints = uaData.getHighEntropyValues
        ? await uaData.getHighEntropyValues(['architecture', 'bitness', 'model', 'platformVersion', 'uaFullVersion', 'wow64'])
        : { brands: uaData.brands, mobile: uaData.mobile, platform: uaData.platform };
      state.environment.clientHints = hints;
      log('ENVIRONMENT', 'CLIENT HINTS', JSON.stringify(hints));
    } catch (_) { log('ENVIRONMENT', 'CLIENT HINTS', 'BLOCKED'); }
  }

  function collectFeatureFingerprint() {
    const queries = ['(prefers-color-scheme: dark)', '(prefers-color-scheme: light)', '(prefers-contrast: more)',
      '(forced-colors: active)', '(hover: hover)', '(hover: none)', '(pointer: fine)', '(pointer: coarse)',
      '(any-pointer: fine)', '(any-pointer: coarse)', '(display-mode: standalone)', '(color-gamut: p3)'];
    const matched = queries.filter(q => { try { return matchMedia(q).matches; } catch (_) { return false; } });
    log('FINGERPRINT', 'MEDIA QUERY PROFILE', matched.join(' | ') || 'NONE MATCHED');

    const features = ['display: grid', 'aspect-ratio: 1', 'backdrop-filter: blur(1px)',
      'color: color(display-p3 1 0 0)', 'container-type: inline-size', 'text-box: trim-both cap alphabetic',
      'anchor-name: --a', 'scroll-timeline-name: --s', 'view-transition-name: v', 'field-sizing: content'];
    const supported = typeof CSS !== 'undefined' && CSS.supports ? features.filter(f => CSS.supports(f)) : [];
    log('FINGERPRINT', 'CSS FEATURE HASH', hash(supported.join(',')) + ' / ' + supported.length + ' of ' + features.length + ' supported');

    try {
      const ctx = document.createElement('canvas').getContext('2d');
      const probe = 'mmmmmmmmmmlli';
      const width = font => { ctx.font = '72px ' + font; return ctx.measureText(probe).width; };
      const mono = width('monospace');
      const names = ['Arial', 'Verdana', 'Helvetica', 'Tahoma', 'Times New Roman', 'Georgia', 'Courier New',
        'Comic Sans MS', 'Trebuchet MS', 'Impact', 'Calibri', 'Cambria', 'Roboto', 'Ubuntu', 'DejaVu Sans'];
      const found = names.filter(n => Math.abs(width('"' + n + '", monospace') - mono) > 1);
      log('FINGERPRINT', 'FONT LIST', found.join(', ') || 'NO EXTRA FONTS DETECTED');
    } catch (_) { log('FINGERPRINT', 'FONT LIST', 'BLOCKED'); }
  }

  function collectVisualViewport() {
    const vv = window.visualViewport;
    if (!vv) { log('WINDOW', 'VISUAL VIEWPORT', 'NOT EXPOSED'); return; }
    const snap = () => ({ width: Math.round(vv.width), height: Math.round(vv.height),
      scale: Number(vv.scale.toFixed(2)), offsetTop: Math.round(vv.offsetTop), offsetLeft: Math.round(vv.offsetLeft) });
    state.environment.visualViewport = snap();
    log('WINDOW', 'VISUAL VIEWPORT', JSON.stringify(snap()));
    try { vv.addEventListener('resize', () => log('WINDOW', 'VISUAL VIEWPORT CHANGED', JSON.stringify(snap()))); } catch (_) {}
  }

  /* ---------------------- STORAGE IDENTIFIERS --------------------- */
  function collectStorage() {
    try {
      document.cookie = 'trace_id=' + sid + '; path=/; SameSite=Lax';
      localStorage.setItem('trace_id', sid);
      sessionStorage.setItem('trace_session', sid);
      state.storage = {
        cookie: 'trace_id=' + sid,
        cookieCount: document.cookie.split(';').filter(Boolean).length,
        localStorageKeys: Object.keys(localStorage),
        sessionStorageKeys: Object.keys(sessionStorage),
        indexedDB: !!window.indexedDB
      };
      log('STORAGE', 'COOKIE WRITTEN', 'trace_id = ' + sid + ' (survives page reloads)');
      log('STORAGE', 'LOCALSTORAGE WRITTEN', 'trace_id — persists after browser close');
      log('STORAGE', 'SESSIONSTORAGE WRITTEN', 'trace_session — persists until tab closes');
      log('STORAGE', 'STORAGE INVENTORY', JSON.stringify(state.storage));
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(e => log('STORAGE', 'STORAGE ESTIMATE', Math.round((e.usage || 0) / 1024) + ' KB used / ' + Math.round((e.quota || 0) / 1048576) + ' MB quota')).catch(() => {});
      }
    } catch (_) {
      log('STORAGE', 'STORAGE', 'BLOCKED — running in a restricted context such as file://');
    }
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
    track('instrument-start', { method: 'simulated' });

    collectEnvironment();
    collectClientHints();
    collectFeatureFingerprint();
    collectVisualViewport();
    collectStorage();
    collectFingerprints();

    scrollTo(0, 0);
  });

  // The cross-tab demo opens a second copy of this page; log in automatically there.
  if (new URLSearchParams(location.search).has('tabdemo')) {
    $('login-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  }
})();
