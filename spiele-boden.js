'use strict';
/* spiele-boden.js – Tiere am Boden: Käfer, Lichtpunkt, Kuckuck, Wollknäuel, Schlange, Eidechse. */
{
  const { F, V, W, zufall, klemme, TAU, winkelDiff, machSpiel } = PZ;
  const orte = l => l.filter(b => b.alpha > .9 && !(b.sicher > 0)).map(b => ({ x: b.x, y: b.y }));

  machSpiel('kaefer', 'wiese', B => {
    let l = [], deck = [];
    return {
      neu() { l = Array.from({ length: 4 }, (_, i) => B.tier({ gr: [1, .85, .95, .75][i] })); const r = B.s * .6; deck = [[.14, .78], [.86, .2]].map(([x, y]) => ({ x: x * B.w, y: y * B.h, r, b: B.bild(r * 2.4, r * 2.4, c => { c.translate(r * 1.2, r * 1.2); V.laub(c, r); }) })); },
      update(dt) { for (const b of l) B.husch(b, dt, 2.7, { dreh: 9, zug: 14 }); B.auslese(l, dt); },
      zeichne(c) { for (const b of l) B.mal(c, b, s => F.kaefer(c, s, B.t + b.ph, b.lauf)); for (const d of deck) c.drawImage(d.b, d.x - d.r * 1.2, d.y - d.r * 1.2, d.r * 2.4, d.r * 2.4); },
      treff(x, y) { const b = B.unter(l, x, y); if (b) { B.flieh(b, x, y); PZ.ton.zirp(); } return b; },
      daneben(x, y) { for (const b of l) if (Math.hypot(b.x - x, b.y - y) < B.s * 1.3) { B.flieh(b, x, y, .3); b.sicher = 0; } }, ziele: () => orte(l)
    };
  });

  machSpiel('punkt', 'nacht', B => {
    let p, spur = [], weg = 0;
    return {
      farben: ['#ffe66b', '#ffffff'],
      neu() { p = B.tier(); spur = []; },
      update(dt) {
        if (weg > 0) { weg -= dt; if (weg <= 0) { Object.assign(p, B.tier({ pause: .5 })); spur = []; } return; }
        B.husch(p, dt, 5.2, { zug: 16, ruhe: .75 }); if (p.pause > 0) { p.x += Math.sin(B.t * 31) * B.s * .009; p.y += Math.cos(B.t * 27) * B.s * .009; }
        spur.unshift({ x: p.x, y: p.y }); if (spur.length > 14) spur.length = 14;
      },
      zeichne(c) { if (weg > 0) return; spur.forEach((q, i) => { c.fillStyle = `rgba(255,214,80,${.16 * (1 - i / 14)})`; F.el(c, q.x, q.y, B.s * .3 * (1 - i / 18)); }); B.mal(c, p, s => F.punkt(c, s * .72, B.t), false); },
      treff(x, y) { if (weg > 0 || !B.unter([p], x, y, .42)) return; weg = .7; B.fx.ring(p.x, p.y, B.s * 1.7, '255,225,110', .6); return p; },
      ziele: () => weg > 0 ? [] : orte([p])
    };
  });

  machSpiel('kuckuck', 'nacht', B => {
    let l = [], an = null, warte = .8;
    const waehl = () => { const frei = l.filter(h => h !== an), h = frei[Math.floor(zufall(frei.length))]; an = h; h.art = ['augen', 'schwanz', 'maus'][Math.floor(zufall(3))]; h.z = 0; h.dauer = B.ende ? 4 : zufall(2.1, 3.4) * (1.25 - B.k * .55); h.erwischt = 0; PZ.ton.rascheln(1500, .1, .2); };
    return {
      neu() { const hoch = B.h > B.w, sp = hoch ? 2 : 3, ze = hoch ? 3 : 2; l = []; for (let y = 0; y < ze; y++) for (let x = 0; x < sp; x++) l.push({ x: B.w * (x + .5) / sp, y: B.h * ((y + .5) / ze * .86 + .12), f: ['#5c66c2', '#4d78c9', '#6a5db8'][(x + y * 2) % 3] }); an = null; },
      update(dt) { if (!an) { if ((warte -= dt) < 0) waehl(); return; } an.z += dt / an.dauer; if (an.erwischt > 0) an.erwischt += dt; if (an.z >= 1 || an.erwischt > .35) { an = null; warte = zufall(.35, 1.3 - B.k * .6); } },
      zeichne(c) {
        const s = B.s * 1.15; for (const h of l) {
          c.fillStyle = '#0c1334'; F.el(c, h.x, h.y, s * .78, s * .4);
          if (h === an) {
            let k = Math.min(1, Math.sin(Math.min(1, h.z) * Math.PI) * 2.4); if (h.erwischt) k *= Math.max(0, 1 - h.erwischt * 3); const g = s * B.gross;
            c.save(); c.beginPath(); c.rect(h.x - s * 1.2, h.y - s * 3, s * 2.4, s * 3 + s * .12); c.clip();
            if (h.art === 'schwanz') { c.strokeStyle = '#ffd23f'; c.lineWidth = g * .2; c.lineCap = 'round'; const sw = Math.sin(B.t * 4) * g * .3; c.beginPath(); c.moveTo(h.x, h.y + g * .5); c.quadraticCurveTo(h.x - sw, h.y - k * g * .4, h.x + sw, h.y + g * .4 - k * g * 1.35); c.stroke(); c.strokeStyle = '#f2a31b'; c.lineWidth = g * .2; c.beginPath(); c.moveTo(h.x + sw * .9, h.y + g * .5 - k * g * 1.3); c.lineTo(h.x + sw, h.y + g * .4 - k * g * 1.35); c.stroke(); }
            else if (h.art === 'maus') { c.translate(h.x, h.y + g * .75 - k * g * .95); c.rotate(-Math.PI / 2 + Math.sin(B.t * 3) * .12); F.maus(c, g * 1.05, B.t, 0, false, ['#a9cbff', '#5b93ff', '#2f6df0']); }
            else { c.fillStyle = '#05091f'; F.el(c, h.x, h.y + g * .5 - k * g * .62, g * .5, g * .46); c.translate(h.x, h.y + g * .42 - k * g * .62); F.augen(c, g * .8, B.t); }
            c.restore();
          }
          c.fillStyle = h.f; c.beginPath(); c.moveTo(h.x - s * .95, h.y + s * .06); c.quadraticCurveTo(h.x, h.y + s * .52, h.x + s * .95, h.y + s * .06); c.quadraticCurveTo(h.x + s * .9, h.y + s * .72, h.x, h.y + s * .74); c.quadraticCurveTo(h.x - s * .9, h.y + s * .72, h.x - s * .95, h.y + s * .06); c.fill();
          c.fillStyle = 'rgba(255,255,255,.12)'; F.el(c, h.x - s * .3, h.y + s * .45, s * .3, s * .08, .15);
        }
      },
      treff(x, y) { const h = an; if (!h || h.erwischt || h.z < .1 || h.z > .92 || Math.hypot(x - h.x, y - (h.y - B.s * .2)) > B.s * .85) return; h.erwischt = .001; PZ.ton.quiek(); return h; },
      ziele: () => an && !an.erwischt && an.z > .15 && an.z < .85 ? [{ x: an.x, y: an.y - B.s * .2 }] : []
    };
  });

  machSpiel('wolle', 'wohnzimmer', B => {
    let b, faden = [], zurueck = false, dreh = 0, ruhe = .6; const MAX = 230;
    return {
      neu() { b = B.tier({ x: B.w * .4, y: B.h * .5 }); faden = [{ x: -20, y: B.h * .75 }, { x: b.x, y: b.y }]; zurueck = false; },
      update(dt) {
        b.sicher -= dt; b.gr = 1.15 - .5 * faden.length / MAX;
        if (zurueck) {                                                   // Faden wieder aufwickeln
          let weg = B.s * 5.5 * dt; while (weg > 0 && faden.length > 2) { const z = faden[faden.length - 1], d = Math.hypot(z.x - b.x, z.y - b.y); if (d > weg) { b.x += (z.x - b.x) / d * weg; b.y += (z.y - b.y) / d * weg; weg = 0; } else { b.x = z.x; b.y = z.y; faden.pop(); weg -= d; } } dreh -= dt * 11; b.vx = b.vy = 0; if (faden.length <= 12) zurueck = false; return;
        }
        if ((ruhe -= dt) < 0) { const q = B.ende ? { x: B.w / 2, y: B.h / 2 } : B.ort(.15), a = Math.atan2(q.y - b.y, q.x - b.x), v = B.s * zufall(2.2, 4) * B.tempo; b.vx += Math.cos(a) * v; b.vy += Math.sin(a) * v; ruhe = zufall(1, 2.6 - B.k); }
        const k = Math.exp(-dt * 1.1); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt; const r = B.s * .45; if (b.x < r || b.x > B.w - r) { b.x = klemme(b.x, r, B.w - r); b.vx *= -.75; } if (b.y < r || b.y > B.h - r) { b.y = klemme(b.y, r, B.h - r); b.vy *= -.75; } dreh += (b.vx + b.vy * .3) * dt / (B.s * .45);
        const z = faden[faden.length - 1]; if (Math.hypot(z.x - b.x, z.y - b.y) > B.s * .13) faden.push({ x: b.x, y: b.y }); if (faden.length > MAX) zurueck = true;
      },
      zeichne(c) { const st = (w, f) => { c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(faden[0].x, faden[0].y); for (let i = 1; i < faden.length - 1; i++) c.quadraticCurveTo(faden[i].x, faden[i].y, (faden[i].x + faden[i + 1].x) / 2, (faden[i].y + faden[i + 1].y) / 2); c.lineTo(b.x, b.y); c.stroke(); }; c.lineCap = c.lineJoin = 'round'; c.save(); c.translate(2, 5); st(B.s * .05, 'rgba(90,45,10,.18)'); c.restore(); st(B.s * .05, '#2f6df0'); B.mal(c, b, s => F.wolle(c, s * 1.15, dreh), false); },
      treff(x, y) { if (!B.unter([b], x, y, .52)) return; const a = Math.hypot(b.x - x, b.y - y) > 8 ? Math.atan2(b.y - y, b.x - x) : zufall(TAU), v = B.s * 7; b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.sicher = .6; zurueck = false; if (faden.length > MAX - 30) faden.splice(1, 60); ruhe = 1.6; PZ.ton.rascheln(900, .14, .5); return b; },
      ziele: () => orte([b])
    };
  });

  machSpiel('schlange', 'wiese', B => {
    const N = 26; let k, l = [], gras = [], a = 0, zu = null;
    return {
      neu() { k = B.tier({ x: B.w * .3, y: B.h * .5 }); l = Array.from({ length: N }, (_, i) => ({ x: k.x - i * B.s * .13, y: k.y })); a = 0; zu = null; const z = PZ.saat(31); gras = Array.from({ length: 9 }, () => { const r = B.s * (.4 + z() * .2), x = z() * B.w, y = (.12 + z() * .84) * B.h; return { x, y, r, b: B.bild(r * 2, r * 2, c => { c.lineCap = 'round'; for (let i = 0; i < 15; i++) { const q = (i / 14 - .5) * 1.5; c.strokeStyle = ['#7ea83c', '#96bd4d', '#6b9434'][i % 3]; c.lineWidth = r * .09; c.beginPath(); c.moveTo(r + q * r * .5, r * 1.9); c.quadraticCurveTo(r + q * r * .6, r, r + q * r * 1.2, r * (.25 + Math.abs(q) * .7)); c.stroke(); } }) }; }); },
      update(dt) {
        k.sicher -= dt; k.flucht -= dt; if (!zu || Math.hypot(zu.x - k.x, zu.y - k.y) < B.s * .7) zu = B.ende ? { x: B.w * zufall(.3, .7), y: B.h * zufall(.3, .7) } : B.ort(.1);
        a += klemme(winkelDiff(a, Math.atan2(zu.y - k.y, zu.x - k.x)), -1, 1) * dt * 2.4; const v = B.s * (k.flucht > 0 ? 4.6 : 1.7 * B.tempo * (1 + .5 * Math.sin(B.t * .9))), q = a + Math.sin(B.t * (k.flucht > 0 ? 9 : 4.5)) * .75;
        k.x = klemme(k.x + Math.cos(q) * v * dt, B.s * .15, B.w - B.s * .15); k.y = klemme(k.y + Math.sin(q) * v * dt, B.s * .15, B.h - B.s * .15); l[0].x = k.x; l[0].y = k.y; const d = B.L * .125;
        for (let i = 1; i < N; i++) { const u = l[i - 1], p = l[i], dx = p.x - u.x, dy = p.y - u.y, m = Math.hypot(dx, dy) || 1; p.x = u.x + dx / m * d; p.y = u.y + dy / m * d; } k.a = Math.atan2(l[0].y - l[2].y, l[0].x - l[2].x);
      },
      zeichne(c) {
        const s = B.L; c.save(); if (k.sicher > 0) c.globalAlpha = .8 + .2 * Math.sin(B.t * 30); c.fillStyle = 'rgba(20,25,60,.16)'; l.forEach((p, i) => F.el(c, p.x + 3, p.y + s * .06, s * .17 * (1 - (i / N) ** 3 * .85)));
        for (let i = N - 1; i >= 0; i--) { const p = l[i], r = s * .165 * (1 - (i / N) ** 3 * .85); c.fillStyle = i % 4 === 2 ? '#ffd23f' : '#2f6df0'; F.el(c, p.x, p.y, r); }
        c.translate(k.x, k.y); c.rotate(k.a); c.strokeStyle = '#ff6f84'; c.lineWidth = s * .025; c.lineCap = 'round'; if (Math.sin(B.t * 5) > .2) { c.beginPath(); c.moveTo(s * .2, 0); c.lineTo(s * .36, 0); c.lineTo(s * .43, -s * .05); c.moveTo(s * .36, 0); c.lineTo(s * .43, s * .05); c.stroke(); }
        c.fillStyle = F.grad(c, 0, 0, s * .25, '#7db0ff', '#2f6df0'); F.el(c, s * .04, 0, s * .24, s * .19); for (const v of [-1, 1]) { c.fillStyle = '#ffe14d'; F.el(c, s * .12, v * s * .095, s * .05); c.fillStyle = '#14213f'; F.el(c, s * .135, v * s * .095, s * .026); } c.restore();
        for (const g of gras) c.drawImage(g.b, g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
      },
      treff(x, y) { if (k.sicher > 0 || !l.some(p => Math.hypot(p.x - x, p.y - y) < B.L * .2 + 20)) return; k.sicher = 1; k.flucht = 1; zu = { x: k.x > x ? B.w * .88 : B.w * .12, y: k.y > y ? B.h * .85 : B.h * .15 }; PZ.ton.zisch(); return k; },
      ziele: () => k.sicher > 0 ? [] : [{ x: l[5].x, y: l[5].y }]
    };
  });

  machSpiel('eidechse', 'steine', B => {
    let l = [], steine = [];
    const stein = b => { const f = steine.filter(q => Math.hypot(q.x - b.x, q.y - b.y) > B.s); return f[Math.floor(zufall(f.length))] || B.ort(); };
    return {
      neu() { const z = PZ.saat(8), P = B.h > B.w ? [[.25, .18], [.75, .3], [.3, .5], [.72, .66], [.28, .84]] : [[.17, .28], [.5, .2], [.83, .32], [.28, .76], [.68, .74]]; steine = P.map(([x, y]) => ({ x: x * B.w, y: y * B.h, r: B.s * (.75 + z() * .25), d: z() * 3 })); l = [0, 1].map(i => B.tier({ x: steine[i * 2].x, y: steine[i * 2].y, gr: i ? 1.05 : 1.25 })); },
      update(dt) { for (const b of l) B.husch(b, dt, 4.4, { ziel: stein, ganz: true, zug: 16, dreh: 14, ruhe: 1.5 }); B.auslese(l, dt); },
      unten(c) { for (const q of steine) { c.save(); c.translate(q.x, q.y); c.rotate(q.d); c.fillStyle = 'rgba(140,80,30,.22)'; F.el(c, q.r * .05, q.r * .1, q.r, q.r * .74); c.fillStyle = F.grad(c, 0, 0, q.r, '#fffaf0', '#eecfa0'); F.el(c, 0, 0, q.r, q.r * .74); c.restore(); } },
      zeichne(c) { for (const b of l) B.mal(c, b, s => { if (b.pause > 0) c.scale(1, 1 + Math.sin(B.t * 5) * .03); F.eidechse(c, s * 1.2, B.t + b.ph, b.lauf); }); },
      treff(x, y) { const b = B.unter(l, x, y, .5); if (b) { B.flieh(b, x, y, .45); PZ.ton.rascheln(3200, .12, .4); } return b; }, ziele: () => orte(l)
    };
  });
}
