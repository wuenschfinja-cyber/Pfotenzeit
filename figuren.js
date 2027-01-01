'use strict';
/* figuren.js – alle Tiere und Dinge. Jede Figur wird um den Nullpunkt gezeichnet,
   schaut nach rechts und ist ungefähr s lang. t = Zeit, lauf = 0..1 Bewegung. */
{
  const T = PZ.TAU, B = '#2f6df0', B2 = '#173f9e', HB = '#7db0ff', G = '#ffd23f', G2 = '#f2a31b', TINTE = '#14213f';
  const el = (c, x, y, a, b = a, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, T); c.fill(); };
  const grad = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .25, y - r * .3, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const schatten = (c, s, b = .3) => { c.fillStyle = 'rgba(20,25,60,.20)'; el(c, -s * .02, s * .1, s * .52, s * b); };
  const strich = (c, w, f) => { c.lineWidth = w; c.strokeStyle = f; c.lineCap = c.lineJoin = 'round'; };
  const auge = (c, x, y, r) => { c.fillStyle = TINTE; el(c, x, y, r); c.fillStyle = '#fff'; el(c, x + r * .3, y - r * .35, r * .36); };

  PZ.F = {
    el, grad,
    maus(c, s, t, lauf = 0, schwanz = true, f3 = [HB, B, B2]) {
      schatten(c, s, .27);
      if (schwanz) {
        strich(c, s * .055, G2); c.beginPath(); c.moveTo(-s * .4, 0);
        for (let i = 1; i <= 10; i++) c.lineTo(-s * (.4 + i * .07), Math.sin(t * 7 - i * .55) * s * .012 * i);
        c.stroke();
      }
      c.fillStyle = G;
      const f = Math.sin(t * 30) * .09 * lauf * s;
      el(c, s * .2 + f, -s * .2, s * .085, s * .05); el(c, s * .2 - f, s * .2, s * .085, s * .05);
      el(c, -s * .24 - f, -s * .25, s * .1, s * .06); el(c, -s * .24 + f, s * .25, s * .1, s * .06);
      c.fillStyle = grad(c, -s * .08, 0, s * .55, f3[0], f3[1]);
      c.beginPath(); c.moveTo(s * .55, 0);
      c.bezierCurveTo(s * .4, -s * .17, s * .15, -s * .28, -s * .15, -s * .28);
      c.bezierCurveTo(-s * .55, -s * .28, -s * .55, s * .28, -s * .15, s * .28);
      c.bezierCurveTo(s * .15, s * .28, s * .4, s * .17, s * .55, 0); c.fill();
      const w = Math.sin(t * 5) * .03;
      for (const k of [-1, 1]) {
        c.fillStyle = f3[2]; el(c, s * .13, k * s * .215, s * .135, s * .125, w);
        c.fillStyle = G; el(c, s * .145, k * s * .215, s * .085, s * .078, w);
        auge(c, s * .36, k * s * .085, s * .036);
        strich(c, Math.max(1, s * .01), 'rgba(20,33,63,.55)');
        c.beginPath(); c.moveTo(s * .47, k * s * .035); c.lineTo(s * .52, k * s * (.17 + w)); c.moveTo(s * .46, k * s * .045); c.lineTo(s * .43, k * s * (.19 + w)); c.stroke();
      }
      c.fillStyle = '#ff8fa0'; el(c, s * .55, 0, s * .036);
    },
    kaefer(c, s, t, lauf = 0, f3 = [HB, B, B2]) {
      schatten(c, s * .9, .36);
      strich(c, s * .045, TINTE);
      for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
        const x = s * (.2 - i * .22), g = Math.sin(t * 26 + i * 2.1 + (k > 0 ? 3 : 0)) * .07 * s * lauf;
        c.beginPath(); c.moveTo(x, k * s * .2); c.lineTo(x + g, k * s * .4); c.lineTo(x + g * 1.5 - s * .05, k * s * .48); c.stroke();
      }
      c.fillStyle = TINTE; el(c, s * .34, 0, s * .15, s * .17);
      strich(c, s * .025, TINTE);
      for (const k of [-1, 1]) { c.beginPath(); c.moveTo(s * .44, k * s * .06); c.quadraticCurveTo(s * .56, k * s * .08, s * .6, k * s * (.17 + Math.sin(t * 9) * .03)); c.stroke(); }
      c.fillStyle = grad(c, -s * .05, 0, s * .45, f3[0], f3[1]); el(c, -s * .06, 0, s * .4, s * .33);
      strich(c, s * .02, f3[2]); c.beginPath(); c.moveTo(s * .33, 0); c.lineTo(-s * .45, 0); c.stroke();
      c.fillStyle = G;
      for (const k of [-1, 1]) { el(c, s * .1, k * s * .15, s * .06); el(c, -s * .14, k * s * .18, s * .07); el(c, -s * .31, k * s * .09, s * .045); el(c, s * .36, k * s * .09, s * .032); }
    },
    fisch(c, s, t, lauf = .4, farbe = [G, G2, B]) {
      const w = Math.sin(t * (7 + lauf * 9)) * .1 * s;
      c.fillStyle = 'rgba(8,20,60,.22)'; el(c, 0, s * .16, s * .46, s * .17);
      c.fillStyle = farbe[1];
      c.beginPath(); c.moveTo(-s * .3, w * .3); c.quadraticCurveTo(-s * .5, w, -s * .68, w * 1.6 - s * .17); c.quadraticCurveTo(-s * .55, w * 1.4, -s * .68, w * 1.6 + s * .17); c.quadraticCurveTo(-s * .5, w, -s * .3, w * .3); c.fill();
      for (const k of [-1, 1]) { c.beginPath(); c.moveTo(s * .14, k * s * .13); c.quadraticCurveTo(0, k * s * (.38 + Math.sin(t * 6) * .03), -s * .14, k * s * .3); c.quadraticCurveTo(-s * .08, k * s * .2, -s * .06, k * s * .13); c.fill(); }
      c.fillStyle = grad(c, 0, 0, s * .52, farbe[3] || '#fff0a8', farbe[0]);
      c.beginPath(); c.moveTo(s * .48, 0); c.bezierCurveTo(s * .36, -s * .24, -s * .05, -s * .25, -s * .42, w * .5); c.bezierCurveTo(-s * .05, s * .25, s * .36, s * .24, s * .48, 0); c.fill();
      c.save(); c.clip(); c.fillStyle = farbe[2]; el(c, s * .06, -s * .1, s * .09, s * .1, .4); el(c, -s * .16, s * .07, s * .1, s * .08, .2); c.restore();
      auge(c, s * .34, -s * .1, s * .034); auge(c, s * .34, s * .1, s * .034);
    },
    feder(c, s, t) {
      strich(c, s * .03, G2); c.beginPath(); c.moveTo(-s * .5, 0); c.quadraticCurveTo(0, Math.sin(t * 4) * s * .05, s * .5, 0); c.stroke();
      [[B, .26, 0], [HB, .17, .06], [G, .1, .12]].forEach(([f, b, v]) => {
        c.fillStyle = f; c.beginPath(); c.moveTo(-s * (.3 - v), 0); c.quadraticCurveTo(s * .05, -s * b * 1.3, s * (.5 - v), 0); c.quadraticCurveTo(s * .05, s * b * 1.3, -s * (.3 - v), 0); c.fill();
      });
      strich(c, s * .018, '#fff'); c.beginPath(); c.moveTo(-s * .3, 0); c.lineTo(s * .42, 0); c.stroke();
    },
    schmetterling(c, s, t, farbe = [G, B]) {
      const k = .35 + .65 * Math.abs(Math.sin(t * 9));
      for (const v of [-1, 1]) {
        c.save(); c.scale(1, v * k);
        c.fillStyle = grad(c, s * .1, s * .28, s * .4, '#fff3b0', farbe[0]); el(c, s * .14, s * .27, s * .25, s * .25, .5);
        c.fillStyle = farbe[0]; el(c, -s * .18, s * .2, s * .19, s * .19, -.4);
        c.fillStyle = farbe[1]; el(c, s * .2, s * .32, s * .1); el(c, -s * .2, s * .22, s * .07); c.restore();
      }
      c.fillStyle = TINTE; el(c, 0, 0, s * .28, s * .045);
      strich(c, s * .018, TINTE); c.beginPath(); c.moveTo(s * .26, 0); c.lineTo(s * .42, -s * .1); c.moveTo(s * .26, 0); c.lineTo(s * .42, s * .1); c.stroke();
    },
    blatt(c, s, farbe = G) {
      c.fillStyle = farbe; c.beginPath(); c.moveTo(s * .5, 0); c.bezierCurveTo(s * .2, -s * .38, -s * .25, -s * .3, -s * .4, 0); c.bezierCurveTo(-s * .25, s * .3, s * .2, s * .38, s * .5, 0); c.fill();
      strich(c, s * .03, 'rgba(20,33,63,.35)'); c.beginPath(); c.moveTo(-s * .55, 0); c.lineTo(s * .4, 0); for (const k of [-1, 1]) { c.moveTo(-s * .1, 0); c.lineTo(s * .08, k * s * .17); c.moveTo(s * .1, 0); c.lineTo(s * .25, k * s * .11); } c.stroke();
    },
    flocke(c, s) { strich(c, s * .09, '#fff'); c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * T / 6, x = Math.cos(a), y = Math.sin(a); c.moveTo(0, 0); c.lineTo(x * s * .5, y * s * .5); for (const k of [-.5, .5]) { c.moveTo(x * s * .3, y * s * .3); c.lineTo(x * s * .3 + Math.cos(a + k) * s * .17, y * s * .3 + Math.sin(a + k) * s * .17); } } c.stroke(); },
    wolle(c, s, dreh = 0) {
      c.fillStyle = 'rgba(20,25,60,.2)'; el(c, s * .03, s * .4, s * .42, s * .14);
      c.save(); c.rotate(dreh); c.fillStyle = grad(c, 0, 0, s * .5, HB, B); el(c, 0, 0, s * .45);
      c.beginPath(); c.arc(0, 0, s * .45, 0, T); c.clip(); strich(c, s * .03, 'rgba(255,255,255,.45)');
      for (let j = 0; j < 3; j++) { c.rotate(T / 3); for (let i = -1; i < 3; i++) { c.beginPath(); c.ellipse(s * .32, 0, s * (.28 + i * .09), s * (.42 + i * .07), 0, 2, 4.3); c.stroke(); } }
      c.restore();
    },
    blase(c, s) {
      const g = c.createRadialGradient(0, 0, s * .2, 0, 0, s * .5); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(.75, 'rgba(160,205,255,.28)'); g.addColorStop(1, 'rgba(255,232,130,.9)');
      c.fillStyle = g; el(c, 0, 0, s * .5); c.fillStyle = 'rgba(255,255,255,.9)'; el(c, -s * .2, -s * .22, s * .1, s * .055, -.8); el(c, s * .2, s * .24, s * .04);
    },
    frosch(c, s, t, sprung = 0) {
      schatten(c, s * .9, .36); c.fillStyle = G2;
      for (const k of [-1, 1]) { c.save(); c.translate(-s * .2, k * s * .22); c.rotate(k * (2.4 + sprung * .5)); el(c, s * .12, 0, s * (.2 + sprung * .12), s * .085); c.restore(); el(c, s * .24, k * s * .28, s * .13, s * .055, k * .7); }
      c.fillStyle = grad(c, 0, 0, s * .45, '#fff0a0', G); el(c, 0, 0, s * .38, s * .28);
      c.fillStyle = B; el(c, -s * .12, -s * .09, s * .06); el(c, -s * .18, s * .08, s * .05); el(c, 0, s * .03, s * .04);
      for (const k of [-1, 1]) { c.fillStyle = G; el(c, s * .24, k * s * .15, s * .09); auge(c, s * .26, k * s * .155, s * .05); }
    },
    schlange(c, s, t, n = 26) {
      const p = i => [s * (.5 - i / n), Math.sin(t * 5 + i * .5) * s * .09 * (.4 + i / n)];
      const zug = (w, f) => { strich(c, w, f); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...p(i)); c.stroke(); };
      c.save(); c.translate(0, s * .03); zug(s * .1, 'rgba(20,25,60,.2)'); c.restore(); zug(s * .1, B); c.setLineDash([s * .02, s * .1]); zug(s * .06, G); c.setLineDash([]);
      const [x, y] = p(0); c.fillStyle = B; el(c, x, y, s * .09, s * .07); c.fillStyle = G; el(c, x + s * .03, y - s * .035, s * .02); el(c, x + s * .03, y + s * .035, s * .02);
      strich(c, s * .01, '#ff7c8e'); c.beginPath(); c.moveTo(x + s * .08, y); c.lineTo(x + s * .14, y - s * .015); c.moveTo(x + s * .11, y - s * .007); c.lineTo(x + s * .14, y + s * .015); c.stroke();
    },
    libelle(c, s, t) {
      const f = Math.sin(t * 50) * .15; c.fillStyle = 'rgba(200,228,255,.75)';
      for (const k of [-1, 1]) { el(c, s * .14, k * s * .28, s * .07, s * .27, k * (.25 + f)); el(c, -s * .02, k * s * .26, s * .065, s * .24, k * (-.3 - f)); }
      strich(c, s * .07, G); c.beginPath(); c.moveTo(s * .2, 0); c.lineTo(-s * .5, Math.sin(t * 6) * s * .03); c.stroke();
      c.setLineDash([s * .03, s * .09]); strich(c, s * .07, B); c.lineCap = 'butt'; c.beginPath(); c.moveTo(s * .05, 0); c.lineTo(-s * .5, Math.sin(t * 6) * s * .03); c.stroke(); c.setLineDash([]);
      c.fillStyle = G2; el(c, s * .16, 0, s * .12, s * .08); c.fillStyle = B; el(c, s * .29, -s * .05, s * .06); el(c, s * .29, s * .05, s * .06);
    },
    eidechse(c, s, t, lauf = 0) {
      const w = Math.sin(t * 16) * lauf;
      strich(c, s * .075, B2); c.beginPath(); c.moveTo(-s * .15, 0); c.quadraticCurveTo(-s * .36, w * s * .12, -s * .62, -w * s * .1 + Math.sin(t * 2) * s * .03); c.stroke();
      strich(c, s * .05, B); for (const k of [-1, 1]) for (const [x, v] of [[.18, 1], [-.12, -1]]) { c.beginPath(); c.moveTo(s * x, k * s * .07); c.lineTo(s * (x + .06 * v + w * .06 * k * v), k * s * .2); c.stroke(); }
      c.fillStyle = grad(c, 0, 0, s * .35, HB, B); el(c, 0, 0, s * .27, s * .1); el(c, s * .33, 0, s * .125, s * .085);
      c.fillStyle = G; for (let i = 0; i < 4; i++) el(c, s * (.16 - i * .1), 0, s * .025);
      auge(c, s * .36, -s * .055, s * .024); auge(c, s * .36, s * .055, s * .024);
    },
    punkt(c, s, t) { const r = s * (.5 + .04 * Math.sin(t * 8)), g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.7); g.addColorStop(0, '#fff'); g.addColorStop(.28, '#ffe66b'); g.addColorStop(.5, 'rgba(255,205,60,.45)'); g.addColorStop(1, 'rgba(255,205,60,0)'); c.fillStyle = g; el(c, 0, 0, r * 1.7); },
    augen(c, s, t) { const z = Math.sin(t * 1.3) > .96 ? .1 : 1; for (const k of [-1, 1]) { c.fillStyle = '#ffe14d'; el(c, k * s * .24, 0, s * .17, s * .17 * z); c.fillStyle = TINTE; el(c, k * s * .24 + Math.sin(t * .9) * s * .05, 0, s * .065, s * .12 * z); } },
    kruemel(c, s) { c.fillStyle = 'rgba(20,25,60,.2)'; el(c, 2, s * .2, s * .5, s * .4); c.fillStyle = G2; el(c, 0, 0, s * .5, s * .42, .3); c.fillStyle = G; el(c, -s * .08, -s * .1, s * .32, s * .24, .3); c.fillStyle = '#b86a10'; el(c, s * .15, s * .1, s * .07); el(c, -s * .2, .05 * s, s * .06); }
  };

  /* ---------- Welten: ruhige, helle oder dunkle Flächen, damit die Beute hervorsticht ---------- */
  const flaeche = (c, w, h, a, b, schraeg = .3) => { const g = c.createLinearGradient(0, 0, w * schraeg, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); };
  PZ.seerose = (c, x, y, r, dreh = 0, bluete = true) => {
    c.save(); c.translate(x, y); c.rotate(dreh);
    c.fillStyle = 'rgba(6,16,60,.25)'; el(c, r * .05, r * .1, r);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#8fd0b4'); g.addColorStop(1, '#3f9c8d'); c.fillStyle = g;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, .25, T - .25); c.closePath(); c.fill();
    strich(c, r * .02, 'rgba(255,255,255,.28)'); c.beginPath(); for (let a = .6; a < T - .4; a += .62) { c.moveTo(0, 0); c.lineTo(Math.cos(a) * r * .85, Math.sin(a) * r * .85); } c.stroke();
    if (bluete) for (const [n, l, f] of [[8, .42, '#ffd9e4'], [6, .28, '#fff']]) { c.fillStyle = f; for (let i = 0; i < n; i++) { c.save(); c.rotate(i * T / n); el(c, r * l * .6 - r * .05, 0, r * l * .55, r * .1); c.restore(); } }
    if (bluete) { c.fillStyle = '#ffcf4d'; el(c, 0, 0, r * .09); }
    c.restore();
  };
  PZ.wellen = (c, w, h, s, t) => { c.lineCap = 'round'; for (let i = 0; i < 11; i++) { const x = ((i * .137 + t * .012) % 1.2 - .1) * w, y = (i * .271 % 1) * h + Math.sin(t * .8 + i) * s * .1, l = s * (.7 + i % 3 * .3); c.strokeStyle = `rgba(205,232,255,${.14 + .07 * Math.sin(t + i)})`; c.lineWidth = s * .03; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - l * .18 + Math.sin(t * 1.4 + i) * s * .04, x + l, y); c.stroke(); } };
  PZ.W = {
    wohnzimmer(c, w, h) {
      const z = PZ.saat(7), m = Math.min(w, h); flaeche(c, w, h, '#ffe9bd', '#f8cf94');
      const b = m * .15; strich(c, Math.max(1, m * .0035), 'rgba(171,104,38,.24)');
      for (let y = 0, r = 0; y < h; y += b, r++) {
        if (r % 2) { c.fillStyle = 'rgba(226,152,76,.09)'; c.fillRect(0, y, w, b); }
        c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); let x = z() * b * 3; while (x < w) { c.moveTo(x, y); c.lineTo(x, y + b); x += b * (3 + z() * 3); } c.stroke();
      }
      c.fillStyle = 'rgba(255,255,255,.3)';   // Fensterlicht auf dem Boden
      const lx = w * .56, ly = h * .1, lb = m * .2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = lx + i * lb * 1.12 - j * lb * .45, y = ly + j * lb * 1.12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + lb, y); c.lineTo(x + lb * .6, y + lb); c.lineTo(x - lb * .4, y + lb); c.fill(); }
    },
    wiese(c, w, h) {
      const z = PZ.saat(21), m = Math.min(w, h); flaeche(c, w, h, '#f4f0a6', '#cfe08a');
      for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(255,255,230,${.1 + z() * .14})`; el(c, z() * w, z() * h, m * (.12 + z() * .2), m * (.06 + z() * .1)); }
      const n = Math.min(150, w * h / (m * m) * 90); for (let i = 0; i < n; i++) { const x = z() * w, y = z() * h, l = m * (.025 + z() * .03); strich(c, m * .006, `rgba(118,158,52,${.25 + z() * .25})`); c.beginPath(); for (const k of [-.5, 0, .5]) { c.moveTo(x, y); c.quadraticCurveTo(x + k * l * .4, y - l * .6, x + k * l, y - l); } c.stroke(); }
      for (let i = 0; i < 14; i++) { const x = z() * w, y = z() * h, r = m * .011; c.fillStyle = '#fff'; for (let k = 0; k < 5; k++) el(c, x + Math.cos(k * T / 5) * r, y + Math.sin(k * T / 5) * r, r * .75); c.fillStyle = '#f5b32f'; el(c, x, y, r * .6); }
    },
    teich(c, w, h) {
      const z = PZ.saat(5), m = Math.min(w, h); flaeche(c, w, h, '#2f7fc4', '#123f86');
      for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(8,40,98,${.12 + z() * .12})`; el(c, z() * w, h * (.3 + z() * .7), m * (.05 + z() * .09), m * (.03 + z() * .05), z() * 3); }
      for (let i = 0; i < 26; i++) { strich(c, m * .006, `rgba(190,226,255,${.1 + z() * .12})`); const x = z() * w, y = z() * h, l = m * (.05 + z() * .1); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - l * .2, x + l, y); c.stroke(); }
    },
    nacht(c, w, h) {
      const z = PZ.saat(11), m = Math.min(w, h); flaeche(c, w, h, '#1d2a63', '#3b3b86', .1);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.15 + z() * .5})`; el(c, z() * w, z() * h * .75, m * (.002 + z() * .005)); }
      c.fillStyle = '#ffe9a3'; el(c, w * .84, h * .2, m * .085); c.fillStyle = '#222e69'; el(c, w * .815, h * .18, m * .075);
      c.fillStyle = '#16204d'; for (let i = 0; i < 4; i++) el(c, w * (i * .33), h * 1.08, w * .24, h * (.17 + z() * .1));
    },
    herbst(c, w, h) { const z = PZ.saat(3), m = Math.min(w, h); flaeche(c, w, h, '#6fa6dc', '#c9def0', 0); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { const x = z() * w, y = z() * h * .6; el(c, x, y, m * .16, m * .045); el(c, x + m * .06, y - m * .03, m * .09, m * .05); } c.fillStyle = '#4b79b4'; el(c, w * .25, h * 1.1, w * .55, h * .26); c.fillStyle = '#3d68a3'; el(c, w * .85, h * 1.12, w * .5, h * .24); },
    himmel(c, w, h) { const z = PZ.saat(9), m = Math.min(w, h); flaeche(c, w, h, '#4b78d1', '#8fb4ee', .2); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.13)'; el(c, z() * w, z() * h, m * (.1 + z() * .2)); } },
    steine(c, w, h) { const z = PZ.saat(14), m = Math.min(w, h); flaeche(c, w, h, '#f7d9a0', '#ecb873'); for (let i = 0; i < 16; i++) { const x = z() * w, y = z() * h, a = m * (.07 + z() * .1), r = z() * 3; c.fillStyle = 'rgba(140,80,30,.18)'; el(c, x + m * .008, y + m * .014, a, a * .72, r); c.fillStyle = ['#f9e6c4', '#f3d3a2', '#fbedd3'][i % 3]; el(c, x, y, a, a * .72, r); } }
  };

  /* ---------- Verstecke: liegen über der Beute, r = Radius ---------- */
  PZ.V = {
    teppich(c, r) { c.fillStyle = 'rgba(90,45,10,.22)'; el(c, r * .03, r * .07, r * 1.02); strich(c, r * .03, '#fff6e2'); c.beginPath(); for (let a = 0; a < T; a += .13) { c.moveTo(Math.cos(a) * r * .95, Math.sin(a) * r * .95); c.lineTo(Math.cos(a) * r * 1.07, Math.sin(a) * r * 1.07); } c.stroke();[['#e5765b', .98], ['#fbe3bd', .78], ['#f09a6a', .66], ['#fbe3bd', .38], ['#e5765b', .28]].forEach(([f, k]) => { c.fillStyle = f; el(c, 0, 0, r * k); }); },
    kissen(c, r) { const k = (v, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(-r * v, -r * v); c.quadraticCurveTo(0, -r * v * .82, r * v, -r * v); c.quadraticCurveTo(r * v * .82, 0, r * v, r * v); c.quadraticCurveTo(0, r * v * .82, -r * v, r * v); c.quadraticCurveTo(-r * v * .82, 0, -r * v, -r * v); c.fill(); }; c.save(); c.rotate(.3); c.save(); c.translate(r * .03, r * .08); k(.92, 'rgba(90,45,10,.22)'); c.restore(); k(.92, '#d9536a'); k(.8, '#ea7f86'); c.fillStyle = 'rgba(255,255,255,.18)'; el(c, -r * .2, -r * .25, r * .4, r * .25, -.5); c.fillStyle = '#b93f58'; el(c, 0, 0, r * .07); c.restore(); },
    karton(c, r) { c.save(); c.rotate(-.18); c.fillStyle = 'rgba(90,45,10,.24)'; c.fillRect(-r * .86, -r * .68, r * 1.84, r * 1.5); c.fillStyle = '#c98f52'; c.fillRect(-r * .92, -r * .74, r * 1.84, r * 1.48); c.fillStyle = '#dca768'; c.fillRect(-r * .92, -r * .74, r * 1.84, r * .71); c.fillStyle = '#f0d3a2'; c.fillRect(-r * .92, -r * .11, r * 1.84, r * .2); strich(c, r * .02, 'rgba(110,62,20,.5)'); c.beginPath(); c.moveTo(-r * .92, 0); c.lineTo(r * .92, 0); c.stroke(); c.fillStyle = 'rgba(110,62,20,.5)'; const pf = (x, y, s) => { el(c, x, y, s, s * .8); for (let i = 0; i < 4; i++) el(c, x + (i - 1.5) * s * .75, y - s * (i % 3 ? 1.35 : 1), s * .33, s * .42); }; pf(r * .5, r * .48, r * .13); c.restore(); },
    kaese(c, r) { const k = (dx, dy, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(-r * .95 + dx, r * .35 + dy); c.lineTo(r * .55 + dx, -r * .78 + dy); c.quadraticCurveTo(r * 1.02 + dx, -r * .3 + dy, r * .95 + dx, r * .42 + dy); c.closePath(); c.fill(); }; k(r * .04, r * .4, 'rgba(90,45,10,.22)'); k(0, r * .3, '#e0891a'); c.fillStyle = '#eb9a24'; c.fillRect(-r * .95, r * .35, r * 1.9, r * .36); k(0, 0, '#ffc53a'); c.fillStyle = '#e99c1f'; [[.45, -.2, .15], [.1, .12, .12], [.6, .18, .1], [-.4, .2, .09]].forEach(([x, y, q]) => el(c, x * r, y * r, q * r, q * r * .8)); c.fillStyle = '#c9780f'; [[-.45, .53, .1], [.2, .55, .12], [.72, .52, .08]].forEach(([x, y, q]) => el(c, x * r, y * r, q * r)); },
    laub(c, r) { const z = PZ.saat(4); c.fillStyle = 'rgba(60,70,10,.2)'; el(c, r * .03, r * .08, r * .95, r * .85); c.fillStyle = '#86b04a'; el(c, 0, 0, r * .8, r * .72); for (let i = 0; i < 38; i++) { const a = z() * T, d = Math.sqrt(z()) * r * .72; c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d * .9); c.rotate(z() * T); PZ.F.blatt(c, r * .5, ['#a5c95e', '#7fae48', '#c5da74', '#6c9c42'][i % 4]); c.restore(); } },
    pilz(c, r) { c.fillStyle = 'rgba(60,70,10,.2)'; el(c, r * .04, r * .1, r * .95); c.fillStyle = grad(c, 0, 0, r, '#f58a72', '#d9503f'); el(c, 0, 0, r * .92); c.fillStyle = '#fff6e6';[[-.35, -.3, .2], [.3, -.42, .14], [.42, .2, .2], [-.2, .42, .16], [.02, 0, .13], [-.62, .12, .1]].forEach(([x, y, s]) => el(c, x * r, y * r, s * r)); },
    seerose(c, r) { PZ.seerose(c, 0, 0, r * .98, .8, true); },
    blattgross(c, r) { PZ.seerose(c, 0, 0, r * .98, 3.4, false); }
  };
}
