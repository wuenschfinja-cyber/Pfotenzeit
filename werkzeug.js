'use strict';
/* werkzeug.js – gemeinsames Gerüst für Spiele.
   PZ.machSpiel(id, welt, B => ({ neu, update, zeichne, treff, daneben }))
     neu()          Tiere verteilen (auch nach dem Drehen des iPads)
     update(dt)     bewegen
     zeichne(c)     malen, Hintergrund ist schon da
     treff(x, y)    gibt das getroffene Ding zurück, sonst nichts
     daneben(x, y)  Pfote ging daneben
   B enthält Maße und Helfer, siehe unten. */
{
  const { klemme, zufall, TAU, winkelDiff } = PZ;
  PZ.stern = (c, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, e = i % 2 ? r * .5 : r; c.lineTo(Math.cos(a) * e, Math.sin(a) * e); } c.fill(); };
  PZ.leinwand = (b, h, d, mal) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(b * d)); k.height = Math.max(1, Math.ceil(h * d)); const x = k.getContext('2d'); x.scale(d, d); mal(x); return k; };

  PZ.effekte = () => {
    let funken = [], ringe = [];
    return {
      funkeln(x, y, s, n, gross = 1, farben = ['#ffd23f', '#2f6df0', '#ffffff']) { for (let i = 0; i < n; i++) { const a = zufall(TAU), v = zufall(.8, 3) * s * gross; funken.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 0, d: zufall(.5, 1), g: s * zufall(.05, .12) * gross, f: farben[i % farben.length], r: zufall(TAU) }); } if (funken.length > 160) funken.splice(0, funken.length - 160); },
      ring(x, y, r, f = '255,255,255', d = 1.1) { ringe.push({ x, y, r, f, d, z: 0 }); if (ringe.length > 24) ringe.shift(); },
      update(dt) { for (const f of funken) { f.z += dt / f.d; f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - dt * 3; f.vy *= 1 - dt * 3; f.r += dt * 4; } funken = funken.filter(f => f.z < 1); for (const r of ringe) r.z += dt / r.d; ringe = ringe.filter(r => r.z < 1); },
      ringeMalen(c) { for (const r of ringe) { c.strokeStyle = `rgba(${r.f},${.6 * (1 - r.z)})`; c.lineWidth = Math.max(2, r.r * .05 * (1 - r.z * .5)); c.beginPath(); c.arc(r.x, r.y, r.r * (.15 + .85 * r.z), 0, TAU); c.stroke(); } },
      funkenMalen(c) { for (const f of funken) { c.save(); c.globalAlpha = 1 - f.z ** 2; c.translate(f.x, f.y); c.rotate(f.r); c.fillStyle = f.f; PZ.stern(c, f.g * (1 - f.z * .5)); c.restore(); } }
    };
  };

  PZ.machSpiel = (id, welt, bauplan) => PZ.spiel({
    id,
    start(app) {
      const fx = PZ.effekte(); let grund = null;
      const B = {
        w: 1, h: 1, s: 100, t: 0, ende: false, gross: 1, app, fx,
        get k() { return app.stufe(); },                                            // 0 leicht … 1 flink
        get tempo() { return B.ende ? .45 : .75 + app.stufe() * .5; },
        get L() { return B.s * B.gross * (1.12 - app.stufe() * .22); },             // Länge der Beute
        ort(r = .12) { return { x: zufall(B.w * r, B.w * (1 - r)), y: zufall(B.h * r, B.h * (1 - r)) }; },
        tier(o = {}) { return { ...B.ort(), a: zufall(TAU), vx: 0, vy: 0, sicher: 0, flucht: 0, pause: zufall(.2, 1.4), zu: null, lauf: 0, gr: 1, alpha: 1, ph: zufall(9), ...o }; },
        /* beschleunigen, drehen, am Rand bleiben */
        fahr(b, zx, zy, v, dt, zug = 11, dreh = 12) {
          const s = B.s, k = Math.min(1, dt * zug); b.vx += (zx * v * s - b.vx) * k; b.vy += (zy * v * s - b.vy) * k; b.x += b.vx * dt; b.y += b.vy * dt;
          const r = s * .4; if (b.x < r || b.x > B.w - r) { b.x = klemme(b.x, r, B.w - r); b.vx *= -.3; b.fx *= -1; } if (b.y < r || b.y > B.h - r) { b.y = klemme(b.y, r, B.h - r); b.vy *= -.3; b.fy *= -1; }
          const g = Math.hypot(b.vx, b.vy) / s; b.lauf = klemme(g / 2, 0, 1); if (g > .12) b.a += winkelDiff(b.a, Math.atan2(b.vy, b.vx)) * Math.min(1, dt * dreh);
        },
        /* huschen, stoppen, weiterhuschen */
        husch(b, dt, v = 3, o = {}) {
          b.sicher -= dt;
          if (b.flucht > 0) { b.flucht -= dt; return B.fahr(b, b.fx, b.fy, v * 1.7, dt, 14, 16); }
          if (b.pause > 0) { b.pause -= dt; b.a += Math.sin(B.t * 2.3 + b.ph) * dt * .5; return B.fahr(b, 0, 0, 0, dt, o.zug || 12); }
          if (!b.zu) { b.zu = o.ziel ? o.ziel(b) : B.ende ? { x: B.w * zufall(.3, .7), y: B.h * zufall(.3, .7) } : B.ort(.09); b.v = zufall(.65, 1.35); }
          const dx = b.zu.x - b.x, dy = b.zu.y - b.y, d = Math.hypot(dx, dy);
          if (d < B.s * .25 || (!o.ganz && Math.random() < dt * .5)) { b.zu = null; b.pause = B.ende ? zufall(.9, 2) : zufall(.3, 1.9 - B.k) * (o.ruhe || 1); return; }
          const a = Math.atan2(dy, dx) + Math.sin(B.t * 3 + b.ph) * .3 * Math.min(1, d / B.s / 3); B.fahr(b, Math.cos(a), Math.sin(a), v * b.v * B.tempo, dt, o.zug, o.dreh);
        },
        flieh(b, x, y, dauer = .55) {
          let a = Math.hypot(b.x - x, b.y - y) > 8 ? Math.atan2(b.y - y, b.x - x) : zufall(TAU);
          if (Math.hypot(B.w / 2 - b.x, B.h / 2 - b.y) > Math.min(B.w, B.h) * .38) a += winkelDiff(a, Math.atan2(B.h / 2 - b.y, B.w / 2 - b.x)) * .6;
          b.fx = Math.cos(a); b.fy = Math.sin(a); b.flucht = dauer; b.sicher = .9; b.zu = null; b.pause = 0;
        },
        /* nächstes Tier unter der Pfote */
        unter(liste, x, y, weit = .5, plus = 22) { let n = null, m = 1e9; for (const b of liste) { if (b.sicher > 0 || b.alpha < .9) continue; const d = Math.hypot(b.x - x, b.y - y); if (d < B.L * b.gr * weit + plus && d < m) { m = d; n = b; } } return n; },
        /* zum Schluss bleibt ein einziges Tier übrig */
        auslese(liste, dt) { if (!B.ende || liste.length < 2) return; liste.forEach((b, i) => { if (i) b.alpha -= dt * 1.4; }); for (let i = liste.length - 1; i > 0; i--) if (liste[i].alpha <= 0) liste.splice(i, 1); },
        mal(c, b, f, dreh = true) { c.save(); c.globalAlpha = klemme(b.alpha, 0, 1) * (b.sicher > 0 ? .8 + .2 * Math.sin(B.t * 30) : 1); c.translate(b.x, b.y); if (dreh) c.rotate(b.a); f(B.L * b.gr); c.restore(); },
        bild: (bw, bh, f) => PZ.leinwand(bw, bh, app.dpr, f)
      };
      const S = bauplan(B);
      return {
        groesse(w, h) { B.w = w; B.h = h; B.s = Math.min(w, h) * (PZ.daten.wahl.groesse ? .23 : .185); grund = B.bild(w, h, c => PZ.W[welt](c, w, h)); S.neu(); },
        update(dt) { B.t += dt; B.gross += ((B.ende ? 1.3 : 1) - B.gross) * Math.min(1, dt * 2); S.update(dt); fx.update(dt); },
        zeichne(c) { c.drawImage(grund, 0, 0, B.w, B.h); S.unten?.(c); fx.ringeMalen(c); S.zeichne(c); fx.funkenMalen(c); },
        pfote(x, y, neu) {
          const b = S.treff(x, y);
          if (b) { PZ.ton.fang(); PZ.vibriere(PZ.pads[0]); fx.funkeln(x, y, B.s, B.ende ? 46 : 13, B.ende ? 1.8 : 1, S.farben); return true; }
          if (neu) S.daneben?.(x, y); return false;
        },
        finale() { B.ende = true; S.finale?.(); },
        padWeg() { S.padWeg?.(); },
        get lage() { return { ziele: S.ziele(), s: B.s }; }
      };
    }
  });
}
