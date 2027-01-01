'use strict';
/* spiel-feder.js – Federwedel: der rechte Stick schwingt die Angel, die Feder hängt an einer echten Schnur. */
{
  const { F, zufall, klemme, winkelDiff } = PZ, N = 11;
  const DINGE = [['Feder', (c, s, t) => F.feder(c, s * 1.55, t)], ['Maus', (c, s, t) => F.maus(c, s, t, .6)], ['Käfer', (c, s, t) => F.kaefer(c, s, t, .8)], ['Fisch', (c, s, t) => F.fisch(c, s, t, .5, ['#7db0ff', '#2f6df0', '#ffd23f', '#b7d3ff'])]];
  PZ.machSpiel('feder', 'wohnzimmer', B => {
    let spitze, zu, schnur = [], a = 1.5, sicher = 0, ding = 0, auto = !PZ.pads[0].da, pause = .5, hoch = false, ziel, ruck = 0;
    const ende = () => schnur[N - 1];
    return {
      neu() { spitze = { x: B.w / 2, y: B.h * .25 }; zu = { ...spitze }; ziel = { ...spitze }; schnur = Array.from({ length: N }, (_, i) => ({ x: spitze.x, y: spitze.y + i * B.s * .15, px: spitze.x, py: spitze.y + i * B.s * .15 })); },
      update(dt) {
        const p = PZ.pads[0]; let sx = p.rx, sy = p.ry; if (!sx && !sy) { sx = p.lx; sy = p.ly; } const l = Math.hypot(sx, sy); sicher -= dt; ruck = Math.max(0, ruck - dt);
        if (l > .01) auto = false; if (p.neu.quadrat) { auto = !auto; B.app.hinweis(auto ? 'Feder schwingt allein' : 'Du steuerst'); }
        if (p.neu.dreieck) { ding = (ding + 1) % DINGE.length; B.app.hinweis(DINGE[ding][0]); PZ.ton.tick(); }
        if (p.neu.kreuz) PZ.ton.zirp(); if (p.neu.kreis) { auto = false; hoch = !hoch; PZ.ton.rascheln(2500, .15, .25); }
        const W = B.w, H = B.h;
        if (auto) { hoch = false; if ((pause -= dt) < 0) { const k = B.k; ziel = B.ende ? { x: W * zufall(.35, .65), y: H * zufall(.1, .25) } : { x: W * zufall(.1, .9), y: H * zufall(-.05, .55) }; pause = zufall(.35, 1.9 - k) * (B.ende ? 1.8 : 1); } const v = Math.min(1, dt * (B.ende ? 2 : 4 + B.k * 4)); zu.x += (ziel.x - zu.x) * v; zu.y += (ziel.y - zu.y) * v; }
        else { const schnell = Math.min(1, dt * (p.r2 > .3 || p.an.l3 ? 20 : 10)); zu.x += (W * (.5 + sx * .48) - zu.x) * schnell; zu.y += ((hoch ? -B.s * 3.2 : H * (.28 + sy * .5)) - zu.y) * schnell; }
        spitze.x = zu.x; spitze.y = zu.y - (ruck > 0 ? B.s * 1.1 : 0);
        /* Schnur: Punkte fallen und werden auf gleichen Abstand gezogen */
        const f = Math.min(dt, 1 / 40), g = B.s * 13 * f * f, d = B.s * .15, br = Math.pow(.25, f);
        for (const q of schnur) { const vx = (q.x - q.px) * br, vy = (q.y - q.py) * br; q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + g; }
        for (let r = 0; r < 14; r++) { schnur[0].x = spitze.x; schnur[0].y = spitze.y; for (let i = 1; i < N; i++) { const u = schnur[i - 1], q = schnur[i], dx = q.x - u.x, dy = q.y - u.y, m = Math.hypot(dx, dy) || 1, k = (m - d) / m; if (i === 1) { q.x -= dx * k; q.y -= dy * k; } else { q.x -= dx * k * .5; q.y -= dy * k * .5; u.x += dx * k * .5; u.y += dy * k * .5; } } }
        const e = ende(); e.x = klemme(e.x, B.s * .2, W - B.s * .2); e.y = Math.min(e.y, H - B.s * .4); const u = schnur[N - 3]; a += winkelDiff(a, Math.atan2(e.y - u.y, e.x - u.x)) * Math.min(1, dt * 12);
      },
      zeichne(c) {
        const e = ende(), s = B.L, hx = B.w * .5 + (spitze.x - B.w * .5) * .3; c.lineCap = c.lineJoin = 'round';
        c.strokeStyle = '#8a5a34'; c.lineWidth = s * .085; c.beginPath(); c.moveTo(hx, -s); c.lineTo(spitze.x, spitze.y); c.stroke(); c.strokeStyle = '#c98f52'; c.lineWidth = s * .035; c.stroke();
        c.strokeStyle = '#2b3a67'; c.lineWidth = s * .022; c.beginPath(); schnur.forEach(q => c.lineTo(q.x, q.y)); c.stroke();
        c.save(); c.translate(e.x + Math.cos(a) * s * .55, e.y + Math.sin(a) * s * .55); c.fillStyle = 'rgba(90,45,10,.16)'; F.el(c, s * .12, s * .3, s * .6, s * .2); c.rotate(a + (ding ? Math.PI : 0)); if (sicher > 0) c.globalAlpha = .8 + .2 * Math.sin(B.t * 30); DINGE[ding][1](c, s, B.t); c.restore();
      },
      treff(x, y) { const e = ende(), s = B.L, cx = e.x + Math.cos(a) * s * .55, cy = e.y + Math.sin(a) * s * .55; if (sicher > 0 || Math.hypot(x - cx, y - cy) > s * .62 + 20) return; sicher = .9; ruck = .28; pause = 0; const w = Math.atan2(cy - y, cx - x); e.px = e.x - Math.cos(w) * B.s * .25; e.py = e.y + B.s * .15; PZ.ton.rascheln(2600, .12, .4); return true; },
      ziele() { const e = ende(); return [{ x: e.x + Math.cos(a) * B.L * .55, y: e.y + Math.sin(a) * B.L * .55 }]; }, padWeg() { auto = true; }
    };
  });
}
