'use strict';
/* spiel-maus.js – die Laufspiele: Maus, Wohnungs-Maus und Zwei-Spieler-Jagd.
   Alle drei teilen sich dieselbe Beute, sie unterscheiden sich nur in der Einstellung ganz unten. */
{
  const { F, V, W, klemme, zufall, TAU, winkelDiff } = PZ;
  const BEUTE = {
    maus: { name: 'Maus', welt: 'wohnzimmer', lang: 1, tempo: 2.7, sprint: 5.6, zug: 11, dreh: 15, ton: 'quiek', verstecke: ['teppich', 'kissen', 'karton'], bild: (c, s, t, l, f) => F.maus(c, s, t, l, false, f) },
    kaefer: { name: 'Käfer', welt: 'wiese', lang: .92, tempo: 2.1, sprint: 4.4, zug: 14, dreh: 9, ton: 'zirp', verstecke: ['laub', 'pilz', 'laub'], bild: (c, s, t, l, f) => F.kaefer(c, s, t, l, f) },
    fisch: { name: 'Fisch', welt: 'teich', lang: 1.15, tempo: 2.5, sprint: 5.4, zug: 4, dreh: 6, ton: 'plopp', verstecke: ['seerose', 'blattgross', 'seerose'], bild: (c, s, t, l, f) => F.fisch(c, s, t, l, f) }
  };
  const REIHE = ['maus', 'kaefer', 'fisch'];
  const DUNKEL = ['#5a6aa8', '#1b2856', '#0e1738'];
  const FARBEN = { maus: [undefined, DUNKEL], kaefer: [undefined, DUNKEL], fisch: [undefined, ['#cfe6ff', '#8fc4ff', '#ffd23f', '#ffffff']] };
  const DREI = (w, h) => h > w ? [[.2, .2], [.8, .42], [.36, .8]] : [[.17, .24], [.84, .36], [.4, .8]];

  const laufSpiel = cfg => PZ.spiel({
    id: cfg.id,
    start(app) {
      let w = 1, h = 1, s = 100, t = 0, art = 'maus', b = BEUTE.maus, grund = null, wand = null, wandH = 0, deck = [], krumen = [], ende = false, gross = 1;
      const fx = PZ.effekte();
      const spieler = Array.from({ length: cfg.spieler || 1 }, (_, i) => ({
        i, pad: PZ.pads[i], auto: !PZ.pads[i].da, erwischt: 0, wechsel: 0, schritt: 0, ziel: { x: 0, y: 0, sicht: 0 },
        x: 0, y: 0, vx: 0, vy: 0, a: 0, lauf: 0, flucht: 0, fx: 0, fy: 0, sicher: 0, schwanz: [], ort: 'frei', loch: -1, guck: 0,
        ki: { zu: null, pause: .8 + i * .5, schnell: 1 }
      }));
      const malen = () => {
        b = BEUTE[art]; const r = s * .74; wandH = cfg.wand ? s * 1.08 : 0;
        grund = PZ.leinwand(w, h, app.dpr, c => W[cfg.welt || b.welt](c, w, h));
        const namen = cfg.verstecke || b.verstecke;
        deck = (cfg.plaetze || DREI)(w, h).map(([x, y], i) => { const n = namen[i], loch = n === 'loch'; return { n, x: x * w, y: loch ? wandH * .44 : y * h, r, wackel: 0, bild: loch ? null : PZ.leinwand(r * 2.4, r * 2.4, app.dpr, c => { c.translate(r * 1.2, r * 1.2); V[n](c, r); }) }; });
        wand = cfg.wand ? PZ.leinwand(w, wandH + s * .1, app.dpr, c => {
          c.fillStyle = 'rgba(120,64,20,.2)'; c.fillRect(0, wandH, w, s * .07);
          const g = c.createLinearGradient(0, 0, 0, wandH); g.addColorStop(0, '#9fc3cf'); g.addColorStop(1, '#b9d6dc'); c.fillStyle = g; c.fillRect(0, 0, w, wandH);
          c.fillStyle = 'rgba(255,255,255,.2)'; for (let x = s * .2; x < w; x += s * .5) c.fillRect(x, 0, s * .22, wandH * .58);
          c.fillStyle = '#fffaf0'; c.fillRect(0, wandH * .56, w, wandH * .44); c.fillStyle = '#e4d9c4'; c.fillRect(0, wandH * .56, w, wandH * .045);
          for (const d of deck) if (d.n === 'loch') { const k = (m, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(d.x - s * .4 * m, wandH); c.lineTo(d.x - s * .4 * m, wandH * .55); c.arc(d.x, wandH * .55, s * .4 * m, Math.PI, 0); c.lineTo(d.x + s * .4 * m, wandH); c.fill(); }; k(1.18, '#d8bd8e'); k(1, '#2a1b2e'); }
        }) : null;
      };
      const schwanzNeu = m => m.schwanz = Array.from({ length: 11 }, (_, i) => ({ x: m.x - Math.cos(m.a) * s * (.4 + i * .075), y: m.y - Math.sin(m.a) * s * (.4 + i * .075) }));
      const groesse = (nw, nh) => {
        const erst = !grund, aw = w, ah = h; w = nw; h = nh; s = Math.min(w, h) * (PZ.daten.wahl.groesse ? .23 : .185); krumen = []; malen();
        for (const m of spieler) { m.x = erst ? w * (.55 - m.i * .2) : m.x / aw * w; m.y = erst ? h * (.5 + m.i * .1) : m.y / ah * h; m.ort = 'frei'; m.ki.zu = null; m.ziel.x = w / 2; m.ziel.y = h / 2; schwanzNeu(m); }
      };
      const L = () => s * b.lang * gross * (1.12 - app.stufe() * .22);
      const raus = m => { if (m.ort !== 'frei') { m.ort = 'frei'; m.loch = -1; } };
      const verstecken = m => {
        if (m.ort === 'drin' && deck[m.loch].n === 'loch') {           // Tunnel: zum anderen Loch wieder heraus
          const a = deck.findIndex((d, i) => d.n === 'loch' && i !== m.loch); if (a >= 0) { m.loch = a; m.x = deck[a].x; m.y = deck[a].y; m.a = Math.PI / 2; m.vx = m.vy = 0; schwanzNeu(m); raus(m); m.ki.pause = 0; PZ.ton.rascheln(1200, .2, .3); return; }
        }
        if (m.ort !== 'frei') return raus(m);
        m.ort = 'hin'; m.loch = m.auto ? Math.floor(zufall(deck.length)) : deck.reduce((n, d, i) => Math.hypot(d.x - m.x, d.y - m.y) < Math.hypot(deck[n].x - m.x, deck[n].y - m.y) ? i : n, 0); PZ.ton.rascheln(1800, .12, .25);
      };
      const krume = (x, y) => { krumen.push({ x: klemme(x, s * .4, w - s * .4), y: klemme(y, wandH + s * .4, h - s * .4), rest: 1, da: 0 }); if (krumen.length > 6) krumen.shift(); PZ.ton.tick(); };
      const naheKrume = m => krumen.reduce((n, k) => !n || Math.hypot(k.x - m.x, k.y - m.y) < Math.hypot(n.x - m.x, n.y - m.y) ? k : n, null);

      const denken = (m, dt) => {                                       // ohne Controller: huschen, stoppen, verstecken
        const k = app.stufe(), ki = m.ki;
        if (ki.pause > 0) { ki.pause -= dt; return [0, 0, 1]; }
        if (m.ort === 'hin') return null;
        if (m.ort === 'drin') { deck[m.loch].n === 'loch' && Math.random() < .6 ? verstecken(m) : raus(m); ki.zu = null; }
        if (!ki.zu) {
          const q = naheKrume(m);
          if (q) { ki.zu = { x: q.x, y: q.y }; ki.schnell = .9; }
          else if (!ende && Math.random() < (cfg.versteckt || .17)) { verstecken(m); return null; }
          else { let x, y, n = 0; do { x = zufall(w * .1, w * .9); y = zufall(wandH + h * .08, h * .9); } while (Math.hypot(x - m.x, y - m.y) < Math.min(w, h) * .25 && ++n < 9); if (ende) { x = w * zufall(.35, .65); y = h * zufall(.4, .65); } ki.zu = { x, y }; ki.schnell = ende ? .45 : Math.random() < .35 + k * .3 ? zufall(1.25, 1.55) : zufall(.6, .95); }
        }
        const dx = ki.zu.x - m.x, dy = ki.zu.y - m.y, d = Math.hypot(dx, dy);
        if (d < s * .22 || Math.random() < dt * .35) { ki.zu = null; ki.pause = ende ? zufall(1, 2.2) : zufall(.3, 1.7 - k * .9); return [0, 0, 1]; }
        const a = Math.atan2(dy, dx) + Math.sin(t * 3.1 + m.i) * .35 * Math.min(1, d / s / 3); return [Math.cos(a), Math.sin(a), ki.schnell * (.75 + k * .45)];
      };

      const bewegen = (m, dt) => {
        const p = m.pad, ziel = m.ziel, ki = m.ki;
        if (p.neu.kreuz) { PZ.ton[b.ton](); fx.ring(m.x, m.y, s * 1.4, '47,109,240', .6); }
        if (p.neu.kreis) { m.auto = false; verstecken(m); }
        if (p.neu.quadrat) { m.auto = !m.auto; app.hinweis(m.auto ? `${b.name} läuft allein` : 'Du steuerst'); raus(m); ki.zu = null; }
        if (p.neu.dreieck && !ende) { art = REIHE[(REIHE.indexOf(art) + 1) % 3]; malen(); for (const q of spieler) { raus(q); schwanzNeu(q); q.wechsel = 1; } app.hinweis(b.name); PZ.ton[b.ton](); }
        if (p.rx || p.ry) { if (ziel.sicht <= 0) { ziel.x = m.x; ziel.y = m.y; } ziel.x = klemme(ziel.x + p.rx * dt * s * 6, 0, w); ziel.y = klemme(ziel.y + p.ry * dt * s * 6, 0, h); ziel.sicht = 2.5; }
        if (p.neu.touchpad || p.neu.r3 || p.neu.l1) ziel.sicht > 0 ? krume(ziel.x, ziel.y) : krume(m.x + Math.cos(m.a) * s * 2.2, m.y + Math.sin(m.a) * s * 2.2);
        ziel.sicht -= dt; m.wechsel = Math.max(0, m.wechsel - dt * 2.5); m.sicher -= dt;
        let zx = 0, zy = 0, v = b.tempo; const stick = Math.hypot(p.lx, p.ly); if (stick > .01) m.auto = false;
        if (m.flucht > 0) { m.flucht -= dt; zx = m.fx; zy = m.fy; v = b.sprint * 1.15; if (stick > .3) { zx = zx * .6 + p.lx * .6; zy = zy * .6 + p.ly * .6; } }
        else if (stick > .01) { raus(m); zx = p.lx; zy = p.ly; v = PZ.misch(b.tempo, b.sprint, Math.max(p.r2, p.an.r2 || p.an.l3 ? 1 : 0)) * (ende ? .6 : 1); }
        else if (m.auto) { const d = denken(m, dt); if (d) { zx = d[0]; zy = d[1]; v = b.tempo * 1.25 * d[2]; } }
        else if (krumen.length && m.ort === 'frei') { const q = naheKrume(m), dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy); if (d > s * .5 && Math.sin(t * 4.2) > -.55) { zx = dx / d; zy = dy / d; v = b.tempo * .95; } }
        if (m.ort === 'hin') {
          const d = deck[m.loch], vorn = d.n === 'loch' && Math.abs(d.x - m.x) > s * .18, dx = d.x - m.x, dy = (vorn ? wandH + s * .5 : d.y) - m.y, l = Math.hypot(dx, dy) || 1;
          if (!vorn && l < s * .2) { m.ort = 'drin'; m.guck = 0; d.wackel = 1; PZ.ton.rascheln(1400, .16, .3); if (m.auto) ki.pause = zufall(2.2, 4.5); } else { zx = dx / l; zy = dy / l; v = b.sprint * .8; }
        }
        if (m.ort === 'drin') {
          const d = deck[m.loch]; m.guck += dt; const mitte = d.n === 'loch' ? Math.PI / 2 : Math.atan2(h * .5 - d.y, w * .5 - d.x), g = Math.max(0, Math.sin(m.guck * 1.9 - 1.1)) ** .6, e = s * (.05 + g * .62), k = Math.min(1, dt * 9);
          m.x += (d.x + Math.cos(mitte) * e - m.x) * k; m.y += (d.y + Math.sin(mitte) * e - m.y) * k; m.vx = m.vy = 0; m.a += winkelDiff(m.a, mitte) * Math.min(1, dt * 6); m.lauf *= .9; if (g > .5 && Math.random() < dt * 2) d.wackel = Math.max(d.wackel, .5);
        } else {
          const k = Math.min(1, dt * b.zug); m.vx += (zx * v * s - m.vx) * k; m.vy += (zy * v * s - m.vy) * k; m.x += m.vx * dt; m.y += m.vy * dt;
          const r = s * .42, oben = wandH ? wandH + s * .3 : r; if (m.x < r || m.x > w - r) { m.x = klemme(m.x, r, w - r); m.vx *= -.2; m.fx *= -1; } if (m.y > h - r) { m.y = h - r; m.vy *= -.2; m.fy *= -1; }
          if (m.y < oben && m.ort === 'frei') { if (wandH) { m.y += Math.min(oben - m.y, s * 7 * dt); if (m.vy < 0) m.vy = 0; if (m.fy < 0) m.fy *= -1; } else { m.y = oben; m.vy *= -.2; m.fy *= -1; } }
          const g = Math.hypot(m.vx, m.vy) / s; m.lauf = klemme(g / 2.2, 0, 1); if (g > .15) m.a += winkelDiff(m.a, Math.atan2(m.vy, m.vx)) * Math.min(1, dt * b.dreh); else m.a += Math.sin(t * 2.3) * Math.sin(t * .7) * dt * .7;
          m.schritt += g * dt; if (m.schritt > 1.1 && g > 1.2) { m.schritt = 0; if (art !== 'fisch') PZ.ton.rascheln(3800, .045, .1); }
        }
        const q = L() / b.lang, sw = m.schwanz; sw[0].x = m.x - Math.cos(m.a) * q * .4; sw[0].y = m.y - Math.sin(m.a) * q * .4;
        for (let i = 1; i < sw.length; i++) { const u = sw[i - 1], n = sw[i], dx = n.x - u.x + Math.sin(t * 6 - i * .6) * q * .004, dy = n.y - u.y + Math.cos(t * 6 - i * .6) * q * .004, l = Math.hypot(dx, dy) || 1, k = q * .075 / l; n.x = u.x + dx * k; n.y = u.y + dy * k; }
        if (krumen.length && m.ort === 'frei') krumen = krumen.filter(k => { if (Math.hypot(k.x - m.x - Math.cos(m.a) * s * .4, k.y - m.y - Math.sin(m.a) * s * .4) < s * .42) { k.rest -= dt * .9; if (Math.random() < dt * 9) PZ.ton.rascheln(5200, .03, .12); if (k.rest <= 0) ki.zu = null; } return k.rest > 0; });
      };
      const update = dt => {
        t += dt; gross += ((ende ? 1.25 : 1) - gross) * Math.min(1, dt * 2); for (const m of spieler) bewegen(m, dt);
        if (spieler.length > 1) { const [a, c] = spieler, dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < s * .6 && a.ort === 'frei' && c.ort === 'frei') { const k = (s * .6 - d) * dt * 4 / d; a.x -= dx * k; a.y -= dy * k; c.x += dx * k; c.y += dy * k; } }
        krumen.forEach(k => k.da = Math.min(1, k.da + dt * 5)); deck.forEach(d => d.wackel = Math.max(0, d.wackel - dt * 1.4)); fx.update(dt);
      };
      const zeichne = c => {
        c.drawImage(grund, 0, 0, w, h);
        if ((cfg.welt || b.welt) === 'teich') PZ.wellen(c, w, h, s, t);
        for (const k of krumen) { c.save(); c.translate(k.x, k.y); c.scale(k.da, k.da); F.kruemel(c, s * .26 * (.45 + k.rest * .55)); c.restore(); }
        fx.ringeMalen(c); const l = L(), q = l / b.lang;
        for (const m of spieler) {
          c.save(); if (m.sicher > 0) c.globalAlpha = .78 + .22 * Math.sin(t * 30);
          if (art === 'maus') { c.strokeStyle = '#f2a31b'; c.lineWidth = q * .055; c.lineCap = c.lineJoin = 'round'; c.beginPath(); m.schwanz.forEach((n, i) => i ? c.lineTo(n.x, n.y) : c.moveTo(n.x, n.y)); c.stroke(); }
          c.translate(m.x, m.y); c.rotate(m.a); const g = 1 + m.wechsel * .35 * Math.sin(m.wechsel * 9); c.scale(g, g); b.bild(c, l, t + m.i, m.lauf, art === 'fisch' && cfg.fisch || FARBEN[art][m.i]); c.restore();
        }
        for (const d of deck) { if (!d.bild) continue; const r = d.r * 1.2, k = d.wackel; c.save(); c.translate(d.x, d.y); c.rotate(Math.sin(t * 26) * .035 * k); c.scale(1 + k * .03, 1 + k * .03); c.drawImage(d.bild, -r, -r, r * 2, r * 2); c.restore(); }
        if (wand) c.drawImage(wand, 0, 0, w, wandH + s * .1);
        if (wand) for (const m of spieler) if (m.ort === 'drin' && deck[m.loch].n === 'loch') { c.save(); c.translate(m.x, wandH * .66); F.augen(c, s * .36, t); c.restore(); }
        fx.funkenMalen(c);
        for (const { ziel } of spieler) if (ziel.sicht > 0) { c.globalAlpha = Math.min(1, ziel.sicht); c.strokeStyle = '#fff'; c.lineWidth = s * .035; c.setLineDash([s * .08, s * .07]); c.lineDashOffset = -t * 30; c.beginPath(); c.arc(ziel.x, ziel.y, s * .2, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }
      };
      const pfote = (x, y) => {
        const l = L(); let m = null, nah = 1e9;
        for (const q of spieler) { const d = Math.hypot(x - q.x + Math.cos(q.a) * l * .05, y - q.y + Math.sin(q.a) * l * .05); if (q.sicher <= 0 && d < l * .5 + 22 && d < nah) { nah = d; m = q; } }
        if (!m) return false;
        let a = Math.hypot(m.x - x, m.y - y) > 8 ? Math.atan2(m.y - y, m.x - x) : zufall(TAU);
        if (Math.hypot(w / 2 - m.x, h / 2 - m.y) > Math.min(w, h) * .38) a += winkelDiff(a, Math.atan2(h / 2 - m.y, w / 2 - m.x)) * .6;
        m.fx = Math.cos(a); m.fy = Math.sin(a); m.flucht = .55 + app.stufe() * .25; m.sicher = .9; m.erwischt++; raus(m); m.ki.zu = null; m.ki.pause = 0;
        PZ.ton[b.ton](); PZ.ton.fang(); PZ.vibriere(m.pad); fx.funkeln(x, y, s, ende ? 46 : 14, ende ? 1.8 : 1); return true;
      };
      return {
        update, zeichne, pfote, groesse,
        finale() { ende = true; for (const m of spieler) { m.auto = m.auto || !m.pad.da; raus(m); m.ki.zu = null; m.ki.pause = .3; } },
        padWeg() { for (const m of spieler) if (!m.pad.da) m.auto = true; },
        fazit() { if (spieler.length < 2) return ''; const [a, c] = spieler.map(m => m.erwischt); return a === c ? 'Gleichstand zwischen Hell und Dunkel.' : `${a < c ? 'Hell' : 'Dunkel'} gewinnt: ${Math.min(a, c)} zu ${Math.max(a, c)} Mal erwischt.`; },
        get lage() { const m = spieler[0]; return { x: m.x, y: m.y, a: m.a, ort: m.ort, art, auto: m.auto, krumen: krumen.length, s, v: Math.hypot(m.vx, m.vy) / s, ziele: spieler.map(q => ({ x: q.x, y: q.y })), ort2: spieler[1]?.x }; }
      };
    }
  });

  laufSpiel({ id: 'maus' });
  laufSpiel({
    id: 'wohnung', welt: 'wohnzimmer', wand: true, versteckt: .42, verstecke: ['loch', 'loch', 'teppich', 'kaese'], fisch: ['#7db0ff', '#2f6df0', '#ffd23f', '#b7d3ff'],
    plaetze: (w, h) => h > w ? [[.27, 0], [.73, 0], [.3, .5], [.68, .78]] : [[.27, 0], [.73, 0], [.24, .68], [.76, .66]]
  });
  laufSpiel({ id: 'duell', spieler: 2 });
}
