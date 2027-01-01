'use strict';
/* kern.js – Grundlagen: Spieleliste, Speicher, Töne, kleine Rechenhelfer.
   Ein neues Spiel meldet sich mit PZ.spiel({...}) an, siehe spiel-maus.js. */
const PZ = window.PZ = {
  spiele: [],
  spiel(s) {
    const alt = this.spiele.findIndex(x => x.id === s.id);
    if (alt >= 0) this.spiele[alt] = { ...this.spiele[alt], ...s };
    else this.spiele.push(s);
  }
};

/* ---------- Rechnen ---------- */
PZ.TAU = Math.PI * 2;
PZ.klemme = (v, a, b) => Math.max(a, Math.min(b, v));
PZ.misch = (a, b, t) => a + (b - a) * t;
PZ.zufall = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
PZ.winkelDiff = (a, b) => { let d = (b - a) % PZ.TAU; if (d > Math.PI) d -= PZ.TAU; if (d < -Math.PI) d += PZ.TAU; return d; };
PZ.saat = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
PZ.heute = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ---------- Speicher (bleibt nur auf diesem Gerät) ---------- */
PZ.SPALTEN = 24; PZ.ZEILEN = 18;
PZ.daten = (() => {
  const start = {
    wahl: { ton: true, minuten: 10, groesse: 0, sperre: 'alles', name: '' },
    tage: {},                                   // "2027-01-01": { treffer, versuche }
    spiele: {},                                 // id: { sekunden, treffer, stufe }
    karte: new Array(PZ.SPALTEN * PZ.ZEILEN).fill(0)
  };
  let d = {};
  try { d = JSON.parse(localStorage.getItem('pfotenzeit') || '{}') || {}; } catch (e) { }
  const o = { ...start, ...d, wahl: { ...start.wahl, ...d.wahl } };
  if (!Array.isArray(o.karte) || o.karte.length !== start.karte.length) o.karte = start.karte;
  return o;
})();
let speicherZeit = 0;
PZ.speichern = () => { clearTimeout(speicherZeit); speicherZeit = setTimeout(PZ.speichernJetzt, 800); };
PZ.speichernJetzt = () => { try { localStorage.setItem('pfotenzeit', JSON.stringify(PZ.daten)); } catch (e) { } };
PZ.tag = () => PZ.daten.tage[PZ.heute()] ||= { treffer: 0, versuche: 0 };
PZ.spielDaten = id => PZ.daten.spiele[id] ||= { sekunden: 0, treffer: 0, stufe: .25 };

/* ---------- Töne: alles live erzeugt, keine Audiodateien ----------
   Weg 1: Web Audio. Weg 2: dieselben Töne als kleine WAV-Stücke über <audio>,
   denn in Home-Bildschirm-Apps bleibt Web Audio auf manchen iPads stumm. */
PZ.VERSION = 4;
PZ.ton = (() => {
  const RATE = 44100, AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const apfel = /iP(ad|hone|od)/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || '');
  const weg = () => PZ.daten.wahl.tonweg || (apfel ? 2 : 1);
  const pegel = () => PZ.daten.wahl.ton === 'leise' ? .2 : .6;
  let ac = null, raus = null, frisch = true, frei = false, fehler = '', zuletzt = 0, dran = 0, pool = [], stille = '';
  const stuecke = {}, rauschen = new WeakMap();

  /* Bausteine: ['w', von, bis, dauer, laut, form, warte] oder ['r', tonhöhe, dauer, laut] */
  const bau = (c, ziel, t0, teile) => {
    for (const q of teile) {
      const g = c.createGain(); g.connect(ziel);
      if (q[0] === 'w') {
        const [, von, bis, dauer, laut = 1, form = 'sine', warte = 0] = q, t = t0 + warte, o = c.createOscillator(); o.type = form;
        o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dauer); o.connect(g); o.start(t); o.stop(t + dauer + .02);
      } else {
        const [, f, dauer, laut] = q, n = c.createBufferSource(), b = c.createBiquadFilter(); let p = rauschen.get(c);
        if (!p) { p = c.createBuffer(1, c.sampleRate * .7, c.sampleRate); const k = p.getChannelData(0); for (let i = 0; i < k.length; i++) k[i] = Math.random() * 2 - 1; rauschen.set(c, p); }
        n.buffer = p; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8; g.gain.setValueAtTime(laut, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + dauer); n.connect(b); b.connect(g); n.start(t0, Math.random() * .2, dauer);
      }
    }
  };
  const wav = d => {
    const v = new DataView(new ArrayBuffer(44 + d.length * 2)), t = (o, x) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, x.charCodeAt(i)); };
    t(0, 'RIFF'); v.setUint32(4, 36 + d.length * 2, true); t(8, 'WAVE'); t(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
  };
  const stueck = teile => {
    const name = pegel() + JSON.stringify(teile);
    return stuecke[name] ||= new Promise((ja, nein) => {
      const ende = Math.max(...teile.map(q => q[0] === 'w' ? q[3] + (q[6] || 0) : q[2])) + .06, o = new OAC(1, Math.ceil(RATE * ende), RATE), g = o.createGain(); g.gain.value = pegel(); g.connect(o.destination); bau(o, g, .005, teile);
      o.oncomplete = e => ja(wav(e.renderedBuffer.getChannelData(0))); const p = o.startRendering(); p?.catch?.(nein);
    });
  };
  const ab = teile => {
    if (!PZ.daten.wahl.ton) return;
    if (weg() === 1) { if (ac && ac.state === 'running') bau(ac, raus, ac.currentTime + .003, teile); return; }
    if (!frei) return; const jetzt = performance.now(), klein = teile.length === 1 && teile[0][0] === 'r' && teile[0][3] < .15;
    if (klein && jetzt - zuletzt < 130) return; zuletzt = jetzt;
    stueck(teile).then(u => { const e = pool[dran++ % pool.length]; e.src = u; const p = e.play(); p?.then?.(() => fehler = '', x => { if (x.name !== 'AbortError') fehler = x.name; }); }, x => fehler = x.name);   // Quelle jedes Mal neu setzen
  };
  /* Safari gibt Ton erst nach einer echten Berührung frei, nach jeder Rückkehr in die App erneut */
  const wecken = () => {
    if (!PZ.daten.wahl.ton) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    if (weg() === 1) {
      try {
        if (!ac || frisch && ac.state !== 'running' || ac.state === 'closed') {
          ac?.close?.().catch?.(() => { }); ac = new AC(); raus = ac.createGain(); const tief = ac.createBiquadFilter(); tief.type = 'lowpass'; tief.frequency.value = 7000; raus.connect(tief); tief.connect(ac.destination); frisch = false;
        }
        raus.gain.value = pegel(); if (ac.state !== 'running') ac.resume().catch(x => fehler = x.name);
      } catch (e) { fehler = e.name; }
    } else if (!frei) {
      stille ||= wav(new Float32Array(2205)); if (!pool.length) pool = Array.from({ length: 6 }, () => { const e = new Audio(); e.preload = 'auto'; e.setAttribute('playsinline', ''); return e; });
      for (const e of pool) { e.src = stille; e.play()?.then?.(() => { frei = true; fehler = ''; }, x => { if (x.name !== 'AbortError') fehler = x.name; }); }
    }
  };
  for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wecken, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { frei = false; frisch = true; ac?.resume?.().catch(() => { }); } });
  const welle = (...q) => ['w', ...q], rau = (f = 3000, dauer = .09, laut = .35) => ['r', f, dauer, laut];
  return {
    wecken, weg, rascheln: (...q) => ab([rau(...q)]),
    get bereit() { return weg() === 1 ? !!ac && ac.state === 'running' : frei; },
    get lage() { return !PZ.daten.wahl.ton ? 'aus' : `Weg ${weg()} ${this.bereit ? 'bereit' : 'wartet auf ein Antippen'}${fehler ? ` (${fehler})` : ''}`; },
    quiek() { ab([welle(1900, 3100, .09, .8), welle(2700, 2000, .12, .7, 'sine', .1)]); },
    zirp() { ab([0, 1, 2, 3].map(i => welle(3400, 3700, .035, .35, 'triangle', i * .06))); },
    plopp() { ab([welle(260, 760, .11, .9)]); },
    platsch() { ab([rau(900, .22, .55), welle(420, 180, .14, .5)]); },
    popp() { ab([welle(900, 1700, .05, .6), rau(4200, .05, .25)]); },
    quak() { ab([welle(210, 150, .1, .7, 'square'), welle(190, 240, .13, .6, 'square', .13)]); },
    zisch() { ab([rau(6200, .35, .3)]); },
    glitzer() { ab([1568, 2093, 2637].map((f, i) => welle(f, f, .16, .25, 'sine', i * .05))); },
    fang() { ab([523, 659, 784].map((f, i) => welle(f, f * 1.01, .28, .5, 'triangle', .02 + i * .07))); },
    abschluss() { ab([392, 523, 659, 784, 1047].map((f, i) => welle(f, f, .55, .45, 'triangle', i * .13))); },
    tick() { ab([welle(620, 700, .05, .3, 'triangle')]); }
  };
})();

/* ---------- Bildschirm anlassen ---------- */
PZ.wach = (() => {
  let schloss = null, soll = false;
  const hol = async () => {
    if (!soll || schloss || document.visibilityState !== 'visible') return;
    try { schloss = await navigator.wakeLock.request('screen'); schloss.addEventListener('release', () => schloss = null); } catch (e) { }
  };
  document.addEventListener('visibilitychange', hol);
  addEventListener('pointerup', hol);
  return { an() { soll = true; hol(); }, aus() { soll = false; schloss?.release().catch(() => { }); schloss = null; }, get aktiv() { return !!schloss; } };
})();
