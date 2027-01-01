'use strict';
/* spiele-liste.js – Reihenfolge im Menü und die lebendige Vorschau jeder Kachel.
   Ein neues Spiel braucht hier eine Zeile und irgendwo PZ.machSpiel('id', ...) oder PZ.spiel({ id, start }). */
{
  const { F, W, V } = PZ, T = PZ.TAU;
  // Figur an Stelle x,y mit Blickrichtung zeichnen
  const an = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
  // Figur folgt einer Bahn, Blickrichtung ergibt sich von selbst
  const bahn = (c, t, p, f) => { const [x, y] = p(t), [u, v] = p(t + .03); an(c, x, y, Math.atan2(v - y, u - x), () => f(Math.hypot(u - x, v - y))); };
  // Huschen und Stoppen: Zeit läuft ruckartig
  const husch = (t, takt = 1.6) => { const n = Math.floor(t / takt), r = t / takt - n; return n + Math.min(1, r * 2.2) ** .7; };
  const L = (id, name, gruppe, welt, vorschau) => PZ.spiel({ id, name, gruppe, welt, vorschau });

  L('maus', 'Maus', 'controller', 'wohnzimmer', (c, w, h, t, o) => {
    const m = Math.min(w, h), p = z => { const k = husch(z, 1.9); return [w * (.5 + .33 * Math.sin(k * 1.9)), h * (.5 + .27 * Math.cos(k * 2.7))]; };
    const [x, y] = p(t); if (o) { o.x = x / w; o.y = y / h; }
    const s = m * .3, [u, v] = p(t + .03), l = Math.hypot(u - x, v - y); if (l > .15) o.a = (o.a || 0) + PZ.winkelDiff(o.a || 0, Math.atan2(v - y, u - x)) * .3;
    an(c, x, y, o.a || 0, () => F.maus(c, s, t, l > .3 ? 1 : 0));
    an(c, w * .83, h * .72, 0, () => V.teppich(c, m * .25));
  });
  L('wohnung', 'Wohnungs-Maus', 'controller', 'wohnzimmer', (c, w, h, t) => {
    const m = Math.min(w, h), k = Math.sin(t * .9), x = w * .5 + k * w * .2;
    an(c, x, h * .56, Math.cos(t * .9) > 0 ? 0 : Math.PI, () => F.maus(c, m * .36, t, .8));
    an(c, w * .2, h * .58, 0, () => V.teppich(c, m * .25)); an(c, w * .82, h * .55, 0, () => V.kaese(c, m * .25));
  });
  L('feder', 'Federwedel', 'controller', 'wohnzimmer', (c, w, h, t) => {
    const m = Math.min(w, h), a = Math.sin(t * 2.1) * .8, l = h * .62, x = w * .5 + Math.sin(a) * l, y = -h * .02 + Math.cos(a) * l;
    c.strokeStyle = '#2b3a67'; c.lineWidth = 2; c.beginPath(); c.moveTo(w * .5, -5); c.quadraticCurveTo(w * .5 + Math.sin(a * .5) * l * .4, l * .5, x, y); c.stroke();
    an(c, x, y, Math.PI / 2 - a * 1.4, () => F.feder(c, m * .6, t));
  });
  L('duell', 'Zwei-Spieler-Jagd', 'controller', 'wiese', (c, w, h, t) => {
    const m = Math.min(w, h); for (const v of [0, 1.1]) bahn(c, t * 1.5 - v, z => [w * (.5 + .32 * Math.cos(z)), h * (.5 + .28 * Math.sin(z * 2) * .8)], () => F.maus(c, m * .32, t, 1, true, v ? ['#5a6aa8', '#1b2856', '#0e1738'] : undefined));
  });
  L('teich', 'Fischteich', 'allein', 'teich', (c, w, h, t) => {
    const m = Math.min(w, h); for (let i = 0; i < 3; i++) bahn(c, t * .8 + i * 2.1, z => [w * (.5 + .36 * Math.cos(z)), h * (.5 + .28 * Math.sin(z + i * .5))], () => F.fisch(c, m * .3, t + i, .5, i === 1 ? ['#8fd0ff', '#4f9df2', '#ffd23f'] : undefined));
    PZ.seerose(c, w * .88, h * .22, m * .17, 1);
  });
  L('kaefer', 'Krabbelkäfer', 'allein', 'wiese', (c, w, h, t) => {
    const m = Math.min(w, h); for (let i = 0; i < 2; i++) bahn(c, t + i * 4, z => { const k = husch(z, 1.3); return [w * (.5 + .33 * Math.sin(k * 2.2 + i)), h * (.5 + .28 * Math.cos(k * 1.7 + i * 2))]; }, l => F.kaefer(c, m * .27, t, l > .2 ? 1 : 0));
  });
  L('punkt', 'Lichtpunkt', 'allein', 'nacht', (c, w, h, t) => { const k = husch(t, 1.1); an(c, w * (.5 + .36 * Math.sin(k * 2.4)), h * (.5 + .3 * Math.cos(k * 3.1)), 0, () => F.punkt(c, Math.min(w, h) * .2, t)); });
  L('falter', 'Schmetterlinge', 'allein', 'himmel', (c, w, h, t) => {
    const m = Math.min(w, h); for (let i = 0; i < 2; i++) an(c, w * (.5 + .3 * Math.sin(t * .8 + i * 2.6)), h * (.5 + .2 * Math.cos(t * 1.3 + i * 2) + .04 * Math.sin(t * 9)), -1.3 + Math.sin(t + i) * .7, () => F.schmetterling(c, m * .36, t + i * .2));
  });
  L('kuckuck', 'Kuckuck', 'allein', 'nacht', (c, w, h, t) => {
    const m = Math.min(w, h), k = Math.max(0, Math.sin(t * 1.2)) ** .5; c.fillStyle = '#0d1538'; F.el(c, w * .42, h * .6, m * .3, m * .24);
    c.save(); c.beginPath(); c.rect(0, 0, w, h * .68); c.clip(); an(c, w * .42, h * (.84 - k * .28), 0, () => F.augen(c, m * .42, t)); c.restore();
    c.fillStyle = '#5158ad'; c.beginPath(); c.roundRect(w * .42 - m * .4, h * .66, m * .8, h * .5, m * .08); c.fill();
    c.strokeStyle = '#ffd23f'; c.lineCap = 'round'; c.lineWidth = m * .05; c.beginPath(); c.moveTo(w * .42 + m * .39, h * .9); c.quadraticCurveTo(w * .42 + m * .62, h * .9, w * .42 + m * (.6 + Math.sin(t * 3) * .07), h * .58); c.stroke();
  });
  L('blaetter', 'Blätter und Schnee', 'allein', 'herbst', (c, w, h, t) => {
    const m = Math.min(w, h); for (let i = 0; i < 7; i++) { const y = ((t * .16 + i * .149) % 1) * 1.3 - .15; an(c, w * (.08 + i * .14 + .04 * Math.sin(t * 2 + i)), h * y, Math.sin(t * 1.5 + i) * 1.1, () => i % 3 === 2 ? F.flocke(c, m * .17) : F.blatt(c, m * .24, i % 2 ? '#ffd23f' : '#ffb02e')); }
  });
  L('wolle', 'Wollknäuel', 'allein', 'wohnzimmer', (c, w, h, t) => {
    const m = Math.min(w, h), x = w * (.5 + .3 * Math.sin(t * .9)), y = h * .58; c.strokeStyle = '#2f6df0'; c.lineWidth = m * .022; c.beginPath(); c.moveTo(-5, h * .8); c.bezierCurveTo(w * .2, h * (.95 + .05 * Math.sin(t)), x - m * .4, h * .7, x, y + m * .18); c.stroke(); an(c, x, y, 0, () => F.wolle(c, m * .46, Math.sin(t * .9) * w * .3 / (m * .2)));
  });
  L('blasen', 'Seifenblasen', 'allein', 'himmel', (c, w, h, t) => {
    const m = Math.min(w, h); for (let i = 0; i < 6; i++) { const r = (t * .12 + i * .171) % 1; an(c, w * (.12 + i * .155 + .03 * Math.sin(t * 1.4 + i * 2)), h * (1.2 - r * 1.4), 0, () => F.blase(c, m * (.2 + (i * 7 % 4) * .045))); }
  });
  L('frosch', 'Froschhüpfen', 'allein', 'teich', (c, w, h, t) => {
    const m = Math.min(w, h), P = [[.2, .62], [.5, .32], [.8, .64]], folge = [0, 1, 2, 1], n = Math.floor(t / 1.4), r = PZ.klemme((t / 1.4 - n) * 2.4 - 1.2, 0, 1), a = P[folge[n % 4]], b = P[folge[(n + 1) % 4]];
    P.forEach(([x, y], i) => PZ.seerose(c, x * w, y * h, m * .2, i * 2, false)); const hop = Math.sin(r * Math.PI);
    an(c, PZ.misch(a[0], b[0], r) * w, PZ.misch(a[1], b[1], r) * h - hop * h * .12, Math.atan2((b[1] - a[1]) * h, (b[0] - a[0]) * w), () => F.frosch(c, m * (.3 + hop * .08), t, hop));
  });
  L('schlange', 'Schlange im Gras', 'allein', 'wiese', (c, w, h, t) => { bahn(c, t * .7, z => [w * (.5 + .28 * Math.cos(z)), h * (.5 + .2 * Math.sin(z))], () => F.schlange(c, Math.min(w * .6, h), t)); });
  L('libelle', 'Libelle', 'allein', 'teich', (c, w, h, t) => { PZ.seerose(c, w * .15, h * .8, Math.min(w, h) * .2, 0); const p = z => { const k = husch(z, .9); return [w * (.5 + .34 * Math.sin(k * 2.6)), h * (.45 + .28 * Math.cos(k * 3.7))]; }; bahn(c, t, p, () => F.libelle(c, Math.min(w, h) * .42, t)); });
  L('eidechse', 'Eidechse', 'allein', 'steine', (c, w, h, t) => { bahn(c, t, z => { const k = husch(z, 2); return [w * (.5 + .32 * Math.sin(k * 1.6)), h * (.5 + .27 * Math.cos(k * 2.3))]; }, l => F.eidechse(c, Math.min(w, h) * .5, t, l > .2 ? 1 : 0)); });
}
