'use strict';
/* spiele-luft-wasser.js – Fischteich, Frosch, Libelle, Schmetterlinge, Blätter und Schnee, Seifenblasen. */
{
  const { F, zufall, klemme, TAU, winkelDiff, machSpiel } = PZ;
  const orte = (B, l) => l.filter(b => b.alpha > .9 && !(b.sicher > 0) && b.x > 0 && b.x < B.w && b.y > 0 && b.y < B.h).map(b => ({ x: b.x, y: b.y }));

  machSpiel('teich', 'teich', B => {
    let l = [], blatt = [], tropfen = 1; const weiss = ['#cfe6ff', '#8fc4ff', '#ffd23f', '#ffffff'];
    return {
      neu() { l = Array.from({ length: 5 }, (_, i) => B.tier({ gr: [1.1, .95, 1.15, .8, .9][i], farbe: i % 3 === 1 ? weiss : undefined, w: zufall(TAU) })); const r = B.s * .62; blatt = [[.12, .2], [.88, .8], [.8, .14]].map(([x, y], i) => ({ x: x * B.w, y: y * B.h, r, b: B.bild(r * 2.3, r * 2.3, c => PZ.seerose(c, r * 1.15, r * 1.15, r, i * 2, i !== 2)) })); },
      update(dt) {
        for (const b of l) {
          b.sicher -= dt; if (b.flucht > 0) { b.flucht -= dt; B.fahr(b, b.fx, b.fy, 5.2, dt, 9, 10); b.w = Math.atan2(b.vy, b.vx); continue; }
          b.w += Math.sin(B.t * .7 + b.ph * 3) * dt * 1.3; const r = B.s * 1.1; if (b.x < r || b.x > B.w - r || b.y < r || b.y > B.h - r) b.w += winkelDiff(b.w, Math.atan2(B.h / 2 - b.y, B.w / 2 - b.x)) * dt * 2.2;
          for (const q of l) if (q !== b) { const d = Math.hypot(q.x - b.x, q.y - b.y); if (d < B.s * .8) b.w += winkelDiff(b.w, Math.atan2(b.y - q.y, b.x - q.x)) * dt * 1.5; }
          const schub = .6 + .8 * Math.max(0, Math.sin(B.t * .9 + b.ph)); B.fahr(b, Math.cos(b.w), Math.sin(b.w), 1.6 * schub * B.tempo, dt, 3, 6);
        }
        B.auslese(l, dt); if ((tropfen -= dt) < 0) { const q = B.ort(.05); B.fx.ring(q.x, q.y, B.s * zufall(.5, .9), '205,232,255', 1.8); tropfen = zufall(1.2, 3); }
      },
      unten(c) { PZ.wellen(c, B.w, B.h, B.s, B.t); },
      zeichne(c) { for (const b of l) B.mal(c, b, s => F.fisch(c, s * 1.1, B.t + b.ph, b.lauf, b.farbe)); for (const q of blatt) { c.save(); c.translate(q.x, q.y + Math.sin(B.t + q.x) * 3); c.rotate(Math.sin(B.t * .5 + q.y) * .05); c.drawImage(q.b, -q.r * 1.15, -q.r * 1.15, q.r * 2.3, q.r * 2.3); c.restore(); } },
      treff(x, y) { const b = B.unter(l, x, y, .52); if (b) { B.flieh(b, x, y, .6); PZ.ton.platsch(); B.fx.ring(x, y, B.s * 1.8, '220,240,255', 1); } return b; },
      daneben(x, y) { B.fx.ring(x, y, B.s * 1.5, '220,240,255', 1.3); PZ.ton.plopp(); for (const b of l) if (Math.hypot(b.x - x, b.y - y) < B.s * 1.5) { B.flieh(b, x, y, .35); b.sicher = 0; } }, ziele: () => orte(B, l)
    };
  });

  machSpiel('frosch', 'teich', B => {
    let P = [], f, von = 0, nach = 0, z = 1, warte = 1, weite = 1;
    const hopp = weit => { const l = P.map((p, i) => [i, Math.hypot(p.x - P[nach].x, p.y - P[nach].y)]).filter(q => q[0] !== nach).sort((a, b) => a[1] - b[1]); von = nach; nach = (weit ? l[l.length - 1 - Math.floor(zufall(2))] : l[Math.floor(zufall(Math.min(3, l.length)))])[0]; z = 0; weite = klemme(Math.hypot(P[von].x - P[nach].x, P[von].y - P[nach].y) / (B.s * 4.6), .34, .95) / (B.ende ? .7 : 1); warte = B.ende ? zufall(1.4, 2.4) : zufall(.6, 2.2 - B.k * 1.1); PZ.ton.quak(); };
    return {
      neu() { const O = B.h > B.w ? [[.24, .17], [.74, .26], [.3, .43], [.76, .55], [.26, .7], [.7, .84]] : [[.16, .26], [.46, .2], [.82, .28], [.24, .74], [.56, .66], [.86, .76]]; P = O.map(([x, y], i) => { const r = B.s * .68; return { x: x * B.w, y: y * B.h, r, druck: 0, b: B.bild(r * 2.3, r * 2.3, c => PZ.seerose(c, r * 1.15, r * 1.15, r, i * 1.7, false)) }; }); f = B.tier({ x: P[0].x, y: P[0].y }); von = nach = 0; z = 1; },
      update(dt) {
        f.sicher -= dt; for (const p of P) p.druck = Math.max(0, p.druck - dt * 2);
        if (z < 1) { z = Math.min(1, z + dt / weite); const a = P[von], b = P[nach]; f.x = PZ.misch(a.x, b.x, z); f.y = PZ.misch(a.y, b.y, z); f.a += winkelDiff(f.a, Math.atan2(b.y - a.y, b.x - a.x)) * Math.min(1, dt * 16); if (z === 1) { b.druck = 1; B.fx.ring(b.x, b.y, b.r * 1.9, '205,232,255', 1.2); PZ.ton.plopp(); } } else if ((warte -= dt) < 0) hopp();
      },
      unten(c) { PZ.wellen(c, B.w, B.h, B.s, B.t); },
      zeichne(c) { for (const p of P) { const k = 1 - p.druck * .07 * Math.cos(p.druck * 9), r = p.r * 1.15 * k; c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(B.t * .6 + p.x) * .04); c.drawImage(p.b, -r, -r, r * 2, r * 2); c.restore(); } const h = Math.sin(z * Math.PI); if (h > .02) { c.fillStyle = 'rgba(6,16,60,.25)'; F.el(c, f.x, f.y + B.s * .15, B.s * .35, B.s * .2); } c.save(); c.translate(0, -h * B.s * .55); B.mal(c, f, s => { const g = 1 + h * .28 + (z === 1 ? Math.sin(B.t * 4) * .015 : 0); c.scale(g, g); F.frosch(c, s, B.t, h); }); c.restore(); },
      treff(x, y) { const h = Math.sin(z * Math.PI) * B.s * .55; if (!B.unter([f], x, y + h, .5)) return; f.sicher = 1; PZ.ton.platsch(); B.fx.ring(x, y, B.s * 1.6, '220,240,255', 1); if (z === 1) hopp(true); return f; },
      daneben(x, y) { B.fx.ring(x, y, B.s * 1.2, '220,240,255', 1.2); }, ziele: () => orte(B, [f]).filter(() => z === 1)
    };
  });

  machSpiel('libelle', 'teich', B => {
    let l = [], rosen;
    return {
      neu() { l = [0, 1].map(i => B.tier({ gr: i ? 1.05 : 1.3, da: 0 })); rosen = B.bild(B.w, B.h, c => { PZ.seerose(c, B.w * .13, B.h * .82, B.s * .7, 0); PZ.seerose(c, B.w * .87, B.h * .2, B.s * .55, 2, false); PZ.seerose(c, B.w * .7, B.h * .9, B.s * .45, 4, false); }); },
      update(dt) {
        for (const b of l) {
          b.sicher -= dt; if (b.flucht > 0) { b.flucht -= dt; B.fahr(b, b.fx, b.fy, 8, dt, 20, 22); continue; }
          if (b.pause > 0) { b.pause -= dt; B.fahr(b, Math.sin(B.t * 5 + b.ph) * .5, Math.cos(B.t * 4 + b.ph) * .5, .5, dt, 9, 3); if (b.pause <= 0) { let w = zufall(TAU); if (Math.hypot(b.x - B.w / 2, b.y - B.h / 2) > Math.min(B.w, B.h) * .33) w = Math.atan2(B.h / 2 - b.y, B.w / 2 - b.x) + zufall(-.8, .8); b.zx = Math.cos(w); b.zy = Math.sin(w); b.da = zufall(.18, .42); b.ecken = Math.floor(zufall(1, 4)); } continue; }   // schwebt
          b.da -= dt; B.fahr(b, b.zx, b.zy, 7 * B.tempo, dt, 22, 24);                                                                        // schießt geradeaus, knickt ab
          if (b.da < 0) { if (--b.ecken > 0) { const w = Math.atan2(b.zy, b.zx) + zufall(1.1, 2.4) * (Math.random() < .5 ? -1 : 1); b.zx = Math.cos(w); b.zy = Math.sin(w); b.da = zufall(.14, .32); } else b.pause = B.ende ? zufall(1.2, 2.2) : zufall(.5, 1.9 - B.k); }
        }
        B.auslese(l, dt);
      },
      unten(c) { PZ.wellen(c, B.w, B.h, B.s, B.t); c.drawImage(rosen, 0, 0, B.w, B.h); },
      zeichne(c) { c.fillStyle = 'rgba(6,16,60,.2)'; for (const b of l) F.el(c, b.x + B.s * .1, b.y + B.s * .4, B.s * .32, B.s * .1); for (const b of l) B.mal(c, b, s => F.libelle(c, s, B.t + b.ph)); },
      treff(x, y) { const b = B.unter(l, x, y); if (b) { B.flieh(b, x, y, .3); PZ.ton.zirp(); } return b; }, daneben(x, y) { B.fx.ring(x, y, B.s * 1.1, '220,240,255', 1.1); }, ziele: () => orte(B, l)
    };
  });

  machSpiel('falter', 'himmel', B => {
    let l = [], bl = [], blumen;
    return {
      neu() {
        bl = (B.h > B.w ? [[.22, .82], [.74, .9], [.5, .66]] : [[.16, .8], [.5, .88], [.84, .76]]).map(([x, y]) => ({ x: x * B.w, y: y * B.h })); l = Array.from({ length: 4 }, (_, i) => B.tier({ gr: [1.1, .95, 1.2, .85][i], a: -1.57 }));
        blumen = B.bild(B.w, B.h, c => { for (const q of bl) { const r = B.s * .42; c.strokeStyle = '#4f9a7c'; c.lineWidth = r * .16; c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x + r * .3, (q.y + B.h) / 2, q.x, B.h + 20); c.stroke(); c.fillStyle = '#eef3ff'; for (let i = 0; i < 10; i++) { c.save(); c.translate(q.x, q.y); c.rotate(i * TAU / 10); F.el(c, r * .62, 0, r * .42, r * .2); c.restore(); } c.fillStyle = '#f2a31b'; F.el(c, q.x, q.y, r * .3); } });
      },
      update(dt) {
        for (const b of l) {
          b.sicher -= dt; if (b.sitzt > 0) { b.sitzt -= dt; b.vx *= .8; b.vy *= .8; b.zu = null; continue; }
          if (!b.zu) { const q = Math.random() < .35 && !B.ende ? bl[Math.floor(zufall(3))] : null; b.zu = q ? { x: q.x, y: q.y - B.s * .05, blume: true } : B.ende ? { x: B.w * zufall(.35, .65), y: B.h * zufall(.35, .6) } : B.ort(.12); }
          if (b.flucht > 0) b.flucht -= dt; const dx = b.zu.x - b.x, dy = b.zu.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < B.s * .2) { if (b.zu.blume) b.sitzt = zufall(1.2, 2.8); b.zu = null; continue; }
          const nah = Math.min(1, d / B.s), v = b.flucht > 0 ? 4.2 : 1.9 * B.tempo; let fx = dx / d, fy = dy / d; if (b.flucht > 0) { fx = b.fx; fy = b.fy; } fx += Math.sin(B.t * 3.1 + b.ph * 5) * .8 * nah; fy += Math.cos(B.t * 4.3 + b.ph * 7) * .9 * nah;      // Flatterbahn
          const a = b.a; B.fahr(b, fx, fy, v, dt, 5, 0); b.a = a + winkelDiff(a, Math.atan2(b.vy - B.s * 1.2, b.vx)) * Math.min(1, dt * 5);
        }
        B.auslese(l, dt);
      },
      unten(c) { c.drawImage(blumen, 0, 0, B.w, B.h); },
      zeichne(c) { l.forEach((b, i) => B.mal(c, b, s => { const h = Math.sin(B.t * 9 + b.ph) * s * .04 * (b.sitzt > 0 ? 0 : 1); c.translate(h, 0); F.schmetterling(c, s * 1.05, b.sitzt > 0 ? B.t * .22 + b.ph : B.t + b.ph, i % 2 ? ['#ffffff', '#f2a31b'] : undefined); })); },
      treff(x, y) { const b = B.unter(l, x, y); if (b) { b.sitzt = 0; B.flieh(b, x, y, .7); PZ.ton.rascheln(5200, .1, .25); } return b; }, ziele: () => orte(B, l)
    };
  });

  machSpiel('blaetter', 'herbst', B => {
    let l = [], neu = 0, n = 0;
    const fall = y => ({ ...B.tier({ x: zufall(B.w * .06, B.w * .94), y: y ?? -B.s * .7, gr: zufall(.7, 1.05) }), blatt: n++ % 5 < 3, f: ['#ffd23f', '#ffb02e', '#ffe27a'][n % 3], v: zufall(.7, 1.15), dreh: zufall(-1, 1), stoss: 0 });
    return {
      neu() { l = Array.from({ length: 6 }, (_, i) => fall(B.h * i / 7)); },
      update(dt) {
        const wind = Math.sin(B.t * .35) * .5; for (const b of l) { b.sicher -= dt; const p = B.t * 1.7 + b.ph * 4; b.x += (Math.sin(p) * (b.blatt ? 1.5 : .6) + wind) * B.s * dt + b.vx * dt; b.y += (b.v * B.tempo * (b.blatt ? 1.15 + Math.cos(p * 2) * .5 : 1)) * B.s * dt + b.vy * dt; b.vx *= Math.exp(-dt * 2.5); b.vy *= Math.exp(-dt * 2.5); b.a = b.blatt ? Math.sin(p) * .9 + b.ph : b.a + b.dreh * dt; if (b.weg) { b.a += B.t * 9; b.alpha -= dt * 1.9; } if (b.x < -B.s) b.x = B.w + B.s * .8; if (b.x > B.w + B.s) b.x = -B.s * .8; if (B.ende && b === l[0] && b.y > B.h * .75) b.v = .05; }
        l = l.filter(b => b.alpha > 0 && b.y < B.h + B.s); if ((neu -= dt) < 0 && l.length < (B.ende ? 1 : 9)) { l.push(fall()); neu = zufall(.4, 1.1); }
      },
      zeichne(c) { for (const b of l) B.mal(c, b, s => b.blatt ? F.blatt(c, s * 1.15, b.f) : F.flocke(c, s * .95)); },
      treff(x, y) { const b = B.unter(l, x, y, .48); if (!b || b.weg) return; b.weg = true; b.sicher = 9; const a = Math.atan2(b.y - y, b.x - x); b.vx = Math.cos(a) * B.s * 4; b.vy = Math.sin(a) * B.s * 4; b.blatt ? PZ.ton.rascheln(3600, .14, .5) : PZ.ton.glitzer(); return b; }, ziele: () => orte(B, l)
    };
  });

  machSpiel('blasen', 'himmel', B => {
    let l = [], neu = 0;
    const blase = y => B.tier({ x: zufall(B.w * .08, B.w * .92), y: y ?? B.h + B.s, gr: B.ende ? 1.5 : zufall(.7, 1.5), v: zufall(.6, 1.1) });
    return {
      farben: ['#ffe884', '#ffffff', '#bfe0ff'],
      neu() { l = Array.from({ length: 6 }, (_, i) => blase(B.h * (i + .5) / 6)); },
      update(dt) { for (const b of l) { b.x += Math.sin(B.t * 1.1 + b.ph * 4) * B.s * .45 * dt; b.y -= b.v * B.tempo * B.s * dt * (B.ende && b.y < B.h * .5 ? .1 : 1); } l = l.filter(b => b.y > -B.s * 1.2); if ((neu -= dt) < 0 && l.length < (B.ende ? 2 : 9)) { l.push(blase()); neu = zufall(.4, 1.3); } },
      zeichne(c) { for (const b of l) B.mal(c, b, s => { const k = Math.sin(B.t * 3 + b.ph) * .035; c.scale(1 + k, 1 - k); F.blase(c, s); }, false); },
      treff(x, y) { const b = B.unter(l, x, y, .5, 14); if (!b) return; l.splice(l.indexOf(b), 1); B.fx.ring(b.x, b.y, B.L * b.gr * .8, '255,240,170', .45); PZ.ton.popp(); return b; }, ziele: () => orte(B, l)
    };
  });
}
