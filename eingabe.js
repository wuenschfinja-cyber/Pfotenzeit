'use strict';
/* eingabe.js – Controller (Gamepad API) und Tastatur als Ersatz zum Ausprobieren.
   PZ.pads[0] und PZ.pads[1] haben immer dieselben Felder, egal ob verbunden. */
{
  // Standardbelegung der Gamepad API. Das Touchpad liegt je nach System auf 17 oder gar nicht an.
  const TASTEN = { kreuz: 0, kreis: 1, quadrat: 2, dreieck: 3, l1: 4, r1: 5, l2: 6, r2: 7, create: 8, options: 9, l3: 10, r3: 11, hoch: 12, runter: 13, links: 14, rechts: 15, ps: 16, touchpad: 17 };
  const leer = () => ({ da: false, id: '', lx: 0, ly: 0, rx: 0, ry: 0, r2: 0, an: {}, neu: {}, los: {}, seit: {}, roh: null });
  PZ.pads = [leer(), leer()];
  PZ.TASTEN = TASTEN;

  const KEY = { Space: 'kreuz', KeyH: 'kreis', KeyQ: 'quadrat', KeyT: 'dreieck', KeyK: 'touchpad', KeyO: 'options', Enter: 'kreuz', Escape: 'kreis' };
  const gedrueckt = new Set();
  const tippt = e => e.target.matches?.('input');
  addEventListener('keydown', e => { if (tippt(e)) return; gedrueckt.add(e.code); if (/^Arrow|Space/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => gedrueckt.delete(e.code));
  addEventListener('blur', () => gedrueckt.clear());

  // Stick: kleine Ungenauigkeiten in der Mitte ignorieren, danach weich ansteigen
  const stick = (x, y) => { const l = Math.hypot(x, y), t = .16; if (l < t) return [0, 0]; const k = Math.min(1, (l - t) / (1 - t)) / l; return [x * k, y * k]; };

  PZ.padsLesen = jetzt => {
    let liste = [];
    try { liste = [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected !== false && g.axes.length >= 2); } catch (e) { }
    PZ.pads.forEach((p, i) => {
      const g = liste[i], an = {};
      p.roh = g || null; p.da = !!g; p.id = g ? g.id : '';
      p.lx = p.ly = p.rx = p.ry = p.r2 = 0;
      if (g) {
        [p.lx, p.ly] = stick(g.axes[0] || 0, g.axes[1] || 0);
        [p.rx, p.ry] = stick(g.axes[2] || 0, g.axes[3] || 0);
        for (const n in TASTEN) an[n] = !!g.buttons[TASTEN[n]]?.pressed;
        p.r2 = g.buttons[7]?.value || 0;
      }
      if (i === 0) {
        const k = c => gedrueckt.has(c);
        const x = k('ArrowRight') - k('ArrowLeft'), y = k('ArrowDown') - k('ArrowUp');
        if (x || y) { const l = Math.hypot(x, y); p.lx = x / l; p.ly = y / l; an.tastatur = true; }
        if (k('ShiftLeft') || k('ShiftRight')) { p.r2 = 1; an.r2 = true; }
        for (const c in KEY) if (k(c)) an[KEY[c]] = true;
      }
      p.neu = {}; p.los = {};
      for (const n in an) if (an[n] && !p.an[n]) { p.neu[n] = true; p.seit[n] = jetzt; }
      for (const n in p.an) if (p.an[n] && !an[n]) p.los[n] = true;
      p.an = an;
    });
  };
  PZ.gehalten = (p, n, jetzt) => p.an[n] ? (jetzt - p.seit[n]) / 1000 : 0;

  // Vibration: nur wenn der Browser sie anbietet
  PZ.kannVibrieren = p => !!(p.roh && p.roh.vibrationActuator && p.roh.vibrationActuator.playEffect);
  PZ.vibriere = (p, ms = 180, stark = .7) => {
    if (!PZ.kannVibrieren(p)) return;
    try { p.roh.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: stark, weakMagnitude: stark * .7 })?.catch?.(() => { }); } catch (e) { }
  };
}
