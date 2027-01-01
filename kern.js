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

/* ---------- Töne: alles leise und live erzeugt, keine Audiodateien ---------- */
PZ.ton = (() => {
  let ac = null, raus = null, rausch = null;
  const pegel = () => PZ.daten.wahl.ton === 'leise' ? .2 : .6;
  const wecken = () => {
    // "playback": Töne laufen auch, wenn das iPad stumm geschaltet ist
    try { if (navigator.audioSession) navigator.audioSession.type = PZ.daten.wahl.ton ? 'playback' : 'auto'; } catch (e) { }
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        raus = ac.createGain(); raus.gain.value = pegel();
        const tief = ac.createBiquadFilter(); tief.type = 'lowpass'; tief.frequency.value = 7000;
        raus.connect(tief).connect(ac.destination);
        rausch = ac.createBuffer(1, ac.sampleRate * .4, ac.sampleRate);
        const k = rausch.getChannelData(0); for (let i = 0; i < k.length; i++) k[i] = Math.random() * 2 - 1;
      }
      raus.gain.value = pegel();
      if (ac.state !== 'running') { ac.resume().catch(() => { }); const q = ac.createBufferSource(); q.buffer = ac.createBuffer(1, 1, ac.sampleRate); q.connect(ac.destination); q.start(); }
    } catch (e) { }
  };
  // Safari gibt Ton erst nach einer echten Berührung frei.
  for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wecken, { capture: true, passive: true });
  const an = () => PZ.daten.wahl.ton && ac && ac.state === 'running';
  const welle = (von, bis, dauer, laut = 1, typ = 'sine', warte = 0) => {
    if (!an()) return;
    const t = ac.currentTime + warte, o = ac.createOscillator(), g = ac.createGain();
    o.type = typ; o.frequency.setValueAtTime(von, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
    o.connect(g).connect(raus); o.start(t); o.stop(t + dauer + .02);
  };
  const rascheln = (f = 3000, dauer = .09, laut = .35) => {
    if (!an()) return;
    const t = ac.currentTime, q = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    q.buffer = rausch; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8;
    g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
    q.connect(b).connect(g).connect(raus); q.start(t, Math.random() * .2, dauer);
  };
  return {
    wecken, rascheln,
    get bereit() { return !!ac && ac.state === 'running'; },
    quiek() { welle(1900, 3100, .09, .8); welle(2700, 2000, .12, .7, 'sine', .1); },
    zirp() { for (let i = 0; i < 4; i++) welle(3400, 3700, .035, .35, 'triangle', i * .06); },
    plopp() { welle(260, 760, .11, .9); },
    platsch() { rascheln(900, .22, .55); welle(420, 180, .14, .5); },
    popp() { welle(900, 1700, .05, .6); rascheln(4200, .05, .25); },
    quak() { welle(210, 150, .1, .7, 'square'); welle(190, 240, .13, .6, 'square', .13); },
    zisch() { rascheln(6200, .35, .3); },
    glitzer() { [1568, 2093, 2637].forEach((f, i) => welle(f, f, .16, .25, 'sine', i * .05)); },
    fang() { [523, 659, 784].forEach((f, i) => welle(f, f * 1.01, .28, .5, 'triangle', i * .07)); },
    abschluss() { [392, 523, 659, 784, 1047].forEach((f, i) => welle(f, f, .55, .45, 'triangle', i * .13)); },
    tick() { welle(620, 700, .05, .3, 'triangle'); }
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
