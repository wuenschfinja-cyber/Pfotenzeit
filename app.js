'use strict';
/* app.js – Menü, Spielablauf, Sperre, Pause, Statistik. */
{
  const $ = i => document.getElementById(i), { daten, klemme } = PZ, FINALE = 40, HALTEN = 3;
  const leinwand = $('feld'), ctx = leinwand.getContext('2d', { alpha: false });
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ansicht = 'menue', spiel = null, lauf = null, gesperrt = false, zeit = 0, finaleSeit = 0, schlussSeit = 0, fangZahl = 0;
  let w = 1, h = 1, dpr = 1, vorher = 0, bilder = 0, bildZeit = 0, rate = 0, optionsGenutzt = false, warDa = false;

  /* ---------- Kachelwand ---------- */
  const kacheln = [];
  const machKachel = s => {
    const k = document.createElement('button'); k.className = 'kachel' + (s.id === 'maus' ? ' gross' : ''); k.dataset.id = s.id;
    k.innerHTML = '<canvas></canvas><span class="schild"><b></b><i></i></span>';
    k.querySelector('b').textContent = s.name; k.querySelector('i').textContent = s.id === 'maus' ? 'Spielen' : '';
    k.onclick = () => spielStart(s);
    $(s.gruppe === 'controller' ? 'wand1' : 'wand2').append(k);
    const c = k.querySelector('canvas'), e = { s, k, c, x: c.getContext('2d'), w: 0, h: 0, sicht: true, grund: null, o: {}, phase: kacheln.length * 1.7 };
    new ResizeObserver(() => {
      e.w = c.clientWidth; e.h = c.clientHeight; if (!e.w || !e.h) return; const d = Math.min(2, devicePixelRatio || 1);
      c.width = e.w * d; c.height = e.h * d; e.x.setTransform(d, 0, 0, d, 0, 0);
      const g = document.createElement('canvas'); g.width = c.width; g.height = c.height; const q = g.getContext('2d'); q.scale(d, d); PZ.W[s.welt](q, e.w, e.h); e.grund = g;
    }).observe(c);
    new IntersectionObserver(l => e.sicht = l[l.length - 1].isIntersecting, { rootMargin: '60px' }).observe(k);
    kacheln.push(e);
  };
  PZ.spiele.forEach(machKachel);
  const held = kacheln.find(e => e.s.id === 'maus');
  held.k.before($('katze').parentNode.removeChild($('katze'))); { const r = document.createElement('div'); r.className = 'held'; held.k.before(r); r.append($('katze'), held.k); }

  let malAb = 0;
  const vorschauen = (t, dt) => {
    malAb += dt; if (malAb < 1 / 62) return; malAb = 0;            // Vorschau höchstens 60 Bilder, das Spiel bis 120
    for (const e of kacheln) {
      if (!e.sicht || !e.grund) continue; e.x.drawImage(e.grund, 0, 0, e.w, e.h); e.x.save(); e.s.vorschau(e.x, e.w, e.h, ruhig ? e.phase : t + e.phase, e.o); e.x.restore();
    }
    const bx = ((held.o.x ?? .5) - .72) * 9, by = ((held.o.y ?? .5)) * 6;   // Katze schaut der Maus hinterher
    for (const p of document.querySelectorAll('.pupille')) p.setAttribute('transform', `translate(${klemme(bx, -5, 5).toFixed(2)} ${klemme(by, 0, 5).toFixed(2)})`);
  };
  const TIPP = { maus: 'Linker Stick läuft, Kreis versteckt', wohnung: 'Kreis versteckt. Im Mauseloch nochmal Kreis: Tunnel', feder: 'Rechter Stick schwingt, Dreieck wechselt', duell: 'Hell ist Controller 1, Dunkel ist Controller 2' };

  /* ---------- Hinweis ---------- */
  let hinweisAus = 0;
  const hinweis = text => { $('hinweis').textContent = text; $('hinweis').classList.add('an'); clearTimeout(hinweisAus); hinweisAus = setTimeout(() => $('hinweis').classList.remove('an'), 2200); };

  /* ---------- Spielfeld ---------- */
  const messen = () => {
    const nw = $('spiel').clientWidth, nh = $('spiel').clientHeight; if (!nw || !nh) return;
    w = nw; h = nh; dpr = Math.min(2, devicePixelRatio || 1); leinwand.width = Math.round(w * dpr); leinwand.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    api.dpr = dpr; lauf?.groesse(w, h);
  };
  const api = { dpr: 1, stufe: () => finaleSeit ? 0 : PZ.spielDaten(spiel.id).stufe, hinweis };
  const zeige = a => { ansicht = a; document.body.dataset.ansicht = a; };

  const spielStart = s => {
    schliessen(); spiel = s; zeit = finaleSeit = schlussSeit = fangZahl = 0; pfoten.clear(); schlag = null;
    zeige('spiel'); lauf = null; messen(); lauf = s.start(api); lauf.groesse(w, h); PZ.wach.an(); PZ.ton.wecken(); sperren(false, true);
    try { navigator.storage?.persist?.(); } catch (e) { }
    setTimeout(tonHinweis, 2600);
    hinweis(s.gruppe !== 'controller' ? s.name : PZ.pads[0].da ? TIPP[s.id] : 'Läuft allein, bis du einen Controller verbindest');
  };
  const tonHinweis = () => { if (ansicht === 'spiel' && daten.wahl.ton && !PZ.ton.bereit) hinweis('Für Ton einmal kurz aufs Display tippen'); };
  const zumMenue = () => { PZ.speichernJetzt(); const zuletzt = kacheln.find(e => e.s === spiel); lauf = null; spiel = null; sperren(false, true); PZ.wach.aus(); zeige('menue'); fokus((zuletzt || held).k); };
  const schluss = () => { if (!schlussSeit) { schlussSeit = .001; PZ.ton.abschluss(); } };
  const pause = () => {
    zeige('pause'); PZ.speichernJetzt(); PZ.wach.aus(); const n = daten.wahl.name.trim();
    $('pausetitel').textContent = n ? `${n} macht Pause` : 'Pause für kleine Pfoten';
    $('pausetext').textContent = `${fangZahl === 1 ? '1 Fang' : fangZahl + ' Fänge'} in ${Math.max(1, Math.round(zeit / 60))} Min. ${lauf?.fazit?.() || ''} Gib ihr jetzt ein Leckerli, dann endet die Jagd mit echter Beute.`;
  };

  /* ---------- Sperre ---------- */
  const sperren = (an, leise) => { gesperrt = an; document.body.classList.toggle('gesperrt', an); $('schloss').setAttribute('aria-label', an ? 'Gesperrt. Zum Entsperren 3 Sekunden halten' : 'Bildschirm sperren'); if (!leise) { hinweis(an ? (daten.wahl.sperre === 'alles' ? 'Gesperrt: Nur der Controller steuert' : 'Gesperrt: Nur Pfotentreffer zählen') : 'Entsperrt'); PZ.ton.tick(); } };

  /* Knöpfe, die 3 Sekunden gehalten werden müssen */
  const halter = [];
  const halten = (el, fertigDann, darf = () => true, kurz) => {
    const o = { el, finger: null, seit: 0, aus() { this.finger = null; this.seit = 0; el.style.setProperty('--ring', 0); el.classList.remove('haelt'); } };
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (kurz && kurz()) return; if (o.finger !== null || !darf()) return; o.finger = e.pointerId; o.seit = performance.now(); el.classList.add('haelt'); });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === o.finger) { if (n === 'pointerup') hinweis('3 Sekunden gedrückt halten'); o.aus(); } });
    addEventListener('pointermove', e => { if (e.pointerId !== o.finger) return; const r = el.getBoundingClientRect(), z = 24; if (e.clientX < r.left - z || e.clientX > r.right + z || e.clientY < r.top - z || e.clientY > r.bottom + z) o.aus(); });
    o.pruef = jetzt => { if (o.finger === null) return; const r = (jetzt - o.seit) / 1000 / HALTEN; el.style.setProperty('--ring', Math.min(1, r)); if (r >= 1) { o.aus(); fertigDann(); } };
    halter.push(o);
  };
  let geradeGesperrt = 0;
  halten($('schloss'), () => sperren(false), () => gesperrt, () => { if (!gesperrt) { sperren(true); geradeGesperrt = performance.now(); return true; } });
  halten($('zumenue'), zumMenue, () => !gesperrt);
  halten($('nochmal'), () => spielStart(spiel), () => !gesperrt);
  halten($('pausemenue'), zumMenue, () => !gesperrt);

  /* ---------- Pfoten: beliebig viele gleichzeitig ---------- */
  const pfoten = new Map(); let schlag = null;
  const spalte = (x, y) => Math.min(PZ.ZEILEN - 1, Math.floor(y / h * PZ.ZEILEN)) * PZ.SPALTEN + Math.min(PZ.SPALTEN - 1, Math.floor(x / w * PZ.SPALTEN));
  const fang = () => {
    fangZahl++; PZ.tag().treffer++; PZ.spielDaten(spiel.id).treffer++;
    if (schlag) schlag.traf = true; PZ.speichern(); if (finaleSeit) schluss();
  };
  const sperreZu = () => gesperrt && daten.wahl.sperre === 'alles';
  leinwand.addEventListener('pointerdown', e => {
    e.preventDefault(); if (ansicht !== 'spiel' || !lauf || sperreZu() || schlussSeit) return;
    const x = klemme(e.clientX, 0, w - 1), y = klemme(e.clientY, 0, h - 1); pfoten.set(e.pointerId, { x, y });
    daten.karte[spalte(x, y)]++;
    if (!schlag) schlag = { bis: performance.now() + 320, traf: false };    // mehrere Ballen = ein Pfotenhieb
    if (lauf.pfote(x, y, true)) fang();
  });
  leinwand.addEventListener('pointermove', e => {
    if (!pfoten.has(e.pointerId) || ansicht !== 'spiel' || !lauf || sperreZu() || schlussSeit) return;
    if (lauf.pfote(e.clientX, e.clientY)) { if (!schlag) schlag = { bis: performance.now() + 320, traf: false }; fang(); }
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => pfoten.delete(e.pointerId));
  const schlagWerten = jetzt => {
    if (!schlag || jetzt < schlag.bis) return; const d = PZ.spielDaten(spiel.id); PZ.tag().versuche++;
    d.stufe = klemme(d.stufe + (schlag.traf ? .05 : -.035), 0, 1);          // pendelt sich bei gut 40 % Treffern ein
    schlag = null; PZ.speichern();
  };
  // iPad-Gesten der Seite (Zoomen, Scrollen, Lupe, Menüs) abschalten
  for (const n of ['touchstart', 'touchmove', 'touchend']) for (const id of ['spiel', 'pause']) $(id).addEventListener(n, e => e.cancelable && e.preventDefault(), { passive: false });
  for (const n of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(n, e => { if (!e.target.matches?.('input')) e.preventDefault(); }, { passive: false });

  /* ---------- Menü mit dem Controller ---------- */
  let wieder = 0;
  const fokus = el => { el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  const ziele = () => { const d = document.querySelector('.blatt.offen'); return [...(d || $('menue')).querySelectorAll('button,input')].filter(e => e.offsetParent); };
  const schritt = (dx, dy) => {
    const a = document.activeElement, l = ziele(); if (!l.includes(a)) return fokus(document.querySelector('.blatt.offen') ? l[0] : held.k);
    const r = a.getBoundingClientRect(), mx = r.left + r.width / 2, my = r.top + r.height / 2; let best = null, wert = 1e9;
    for (const z of l) { if (z === a) continue; const q = z.getBoundingClientRect(), x = klemme(mx, q.left, q.right) - mx, y = klemme(my, q.top, q.bottom) - my, vor = (q.left + q.width / 2 - mx) * dx + (q.top + q.height / 2 - my) * dy; if (vor < 8) continue; const entlang = Math.abs(x * dx + y * dy), quer = Math.abs(x * dy + y * dx); if (dx && quer > r.height) continue; const k = entlang + quer * 2.5; if (k < wert) { wert = k; best = z; } }
    if (best) { fokus(best); PZ.ton.tick(); }
  };
  const menuePad = (p, jetzt) => {
    const x = p.an.links ? -1 : p.an.rechts ? 1 : Math.abs(p.lx) > .55 ? Math.sign(p.lx) : 0, y = x ? 0 : p.an.hoch ? -1 : p.an.runter ? 1 : Math.abs(p.ly) > .55 ? Math.sign(p.ly) : 0;
    if (x || y) { if (jetzt > wieder) { const erst = wieder === 0; schritt(x, y); wieder = jetzt + (erst ? 380 : 170); document.body.classList.add('padfokus'); } } else wieder = 0;
    const a = document.activeElement;
    if (p.neu.kreuz && p.roh && ziele().includes(a)) a.click();
    if (p.neu.kreis) schliessen();
  };
  addEventListener('pointerdown', () => document.body.classList.remove('padfokus'), true);

  /* ---------- Blätter: Statistik und Einstellungen ---------- */
  const oeffnen = id => { schliessen(); $(id).classList.add('offen'); if (id === 'statistik') statistik(); else wahlZeigen(); fokus($(id).querySelector('button')); };
  const schliessen = () => { for (const b of document.querySelectorAll('.blatt.offen')) { b.classList.remove('offen'); fokus($(b.id === 'statistik' ? 'zurstatistik' : 'zurwahl')); } };
  $('zurstatistik').onclick = () => oeffnen('statistik'); $('zurwahl').onclick = () => oeffnen('wahl');
  for (const b of document.querySelectorAll('.zu')) b.onclick = schliessen;
  for (const b of document.querySelectorAll('.blatt')) b.addEventListener('pointerdown', e => { if (e.target === b) schliessen(); });

  const statistik = () => {
    const n = daten.wahl.name.trim(), heute = PZ.tag(); $('stattitel').textContent = n ? `So jagt ${n}` : 'So jagt deine Katze';
    $('heute').textContent = heute.treffer; $('quote').textContent = heute.versuche ? Math.round(Math.min(1, heute.treffer / heute.versuche) * 100) + ' %' : '–';
    const lieb = Object.entries(daten.spiele).filter(([, v]) => v.sekunden > 20).sort((a, b) => b[1].sekunden - a[1].sekunden)[0];
    $('liebling').textContent = lieb ? PZ.spiele.find(s => s.id === lieb[0])?.name : '–';
    const tage = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - 6 + i); return [d, daten.tage[PZ.heute(d)]?.treffer || 0]; }), max = Math.max(1, ...tage.map(x => x[1]));
    $('woche').innerHTML = tage.map(([d, v], i) => `<div><span>${v || ''}</span><em style="height:${v ? Math.max(6, v / max * 100) : 2}%"${i === 6 ? ' class="h"' : ''}></em><small>${i === 6 ? 'Heute' : d.toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '')}</small></div>`).join('');
    const c = $('karte'), d = 2, b = c.clientWidth, k = b * .75, x = c.getContext('2d'), m = Math.max(...daten.karte); c.width = b * d; c.height = k * d; x.scale(d, d); x.fillStyle = '#16306b'; x.fillRect(0, 0, b, k); $('karteleer').hidden = m > 0; if (!m) return;
    x.globalCompositeOperation = 'lighter'; const zw = b / PZ.SPALTEN, zh = k / PZ.ZEILEN;
    daten.karte.forEach((v, i) => { if (!v) return; const px = (i % PZ.SPALTEN + .5) * zw, py = (Math.floor(i / PZ.SPALTEN) + .5) * zh, r = zw * 2.1, s = Math.sqrt(v / m), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,196,44,${.2 + s * .7})`); g.addColorStop(1, 'rgba(255,150,30,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); });
  };
  const wahlZeigen = () => {
    for (const b of document.querySelectorAll('[data-wahl]')) { const wert = JSON.parse(b.dataset.wert); b.setAttribute('aria-pressed', (b.dataset.wahl === 'tonweg' ? PZ.ton.weg() : daten.wahl[b.dataset.wahl]) === wert); }
    $('name').value = daten.wahl.name;
  };
  for (const b of document.querySelectorAll('[data-wahl]')) b.onclick = () => { daten.wahl[b.dataset.wahl] = JSON.parse(b.dataset.wert); PZ.speichern(); wahlZeigen(); PZ.ton.wecken(); if (/^ton/.test(b.dataset.wahl)) setTimeout(() => PZ.ton.quiek(), 350); else PZ.ton.tick(); };
  $('name').oninput = e => { daten.wahl.name = e.target.value.slice(0, 24); PZ.speichern(); };
  let sicherSeit = 0;
  $('loeschen').onclick = e => { if (performance.now() - sicherSeit > 4000) { sicherSeit = performance.now(); e.target.textContent = 'Wirklich? Nochmal tippen'; setTimeout(() => e.target.textContent = 'Statistik löschen', 4000); return; } daten.tage = {}; daten.spiele = {}; daten.karte.fill(0); PZ.speichernJetzt(); e.target.textContent = 'Gelöscht'; sicherSeit = 0; };
  const NAMEN = { kreuz: 'X', kreis: 'Kreis', quadrat: 'Quadrat', dreieck: 'Dreieck', l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2', create: 'Create', options: 'Options', l3: 'L3', r3: 'R3', hoch: 'Hoch', runter: 'Runter', links: 'Links', rechts: 'Rechts', ps: 'PS', touchpad: 'Touchpad' };
  const padTest = () => {
    const p = PZ.pads[0], an = Object.keys(NAMEN).filter(n => p.an[n]).map(n => NAMEN[n]);
    $('padinfo').textContent = p.da ? (an.length ? 'Gedrückt: ' + an.join(', ') : `Verbunden${PZ.pads[1].da ? ' (2 Controller)' : ''}. Drück eine Taste zum Testen.`) : 'Kein Controller erkannt. Verbinde ihn in den iPad-Einstellungen unter Bluetooth und drück dann hier X.';
    $('padl').style.transform = `translate(${p.lx * 16}px,${p.ly * 16}px)`; $('padr').style.transform = `translate(${p.rx * 16}px,${p.ry * 16}px)`; $('r2').style.width = p.r2 * 100 + '%';
    $('technik').textContent = `Version ${PZ.VERSION}. Ton: ${PZ.ton.lage}. Bildrate: ${rate} pro Sekunde. Vibration: ${p.da ? (PZ.kannVibrieren(p) ? 'möglich' : 'vom Browser nicht unterstützt') : 'erst mit Controller prüfbar'}. ${'wakeLock' in navigator ? 'Bildschirm bleibt beim Spielen an.' : 'Dieser Browser kann den Bildschirm nicht anlassen.'}`;
  };

  /* ---------- Hauptschleife ---------- */
  const tick = jetzt => {
    requestAnimationFrame(tick); const dt = Math.min(.05, (jetzt - vorher) / 1000 || 0); vorher = jetzt;
    bilder++; if (jetzt - bildZeit > 1000) { rate = Math.round(bilder * 1000 / (jetzt - bildZeit)); bilder = 0; bildZeit = jetzt; }
    PZ.padsLesen(jetzt); const p = PZ.pads[0];
    if (p.da !== warDa) { warDa = p.da; $('padstatus').classList.toggle('an', p.da); $('padstatus').lastChild.textContent = p.da ? 'Controller bereit' : 'Kein Controller'; if (!p.da) { lauf?.padWeg?.(); } if (ansicht === 'spiel') hinweis(p.da ? 'Controller verbunden' : 'Controller getrennt'); }
    for (const o of halter) o.pruef(jetzt);

    if (ansicht === 'menue') { vorschauen(jetzt / 1000, dt); menuePad(p, jetzt); if ($('wahl').classList.contains('offen')) padTest(); return; }

    /* Options: kurz = sperren/entsperren, 3 Sekunden = Menü */
    const o = PZ.gehalten(p, 'options', jetzt);
    if (p.neu.options) optionsGenutzt = false;
    $('zumenue').style.setProperty('--ring', o > .5 ? Math.min(1, o / HALTEN) : halter[1].finger !== null ? $('zumenue').style.getPropertyValue('--ring') : 0);
    if (o >= HALTEN && !optionsGenutzt) { optionsGenutzt = true; return zumMenue(); }
    if (p.los.options && !optionsGenutzt && jetzt - p.seit.options < 700) sperren(!gesperrt);

    if (ansicht === 'pause') { if (p.neu.kreuz) spielStart(spiel); else if (p.neu.kreis) zumMenue(); schlafBild(jetzt / 1000); return; }

    zeit += dt; PZ.spielDaten(spiel.id).sekunden += dt; schlagWerten(jetzt);
    const dauer = daten.wahl.minuten * 60;
    if (!finaleSeit && zeit >= dauer) { finaleSeit = zeit; lauf.finale(); hinweis('Letzter Fang'); }
    if (finaleSeit && zeit - finaleSeit > FINALE) schluss();
    if (schlussSeit) { schlussSeit += dt; if (schlussSeit > 2.6) return pause(); }
    lauf.update(schlussSeit ? dt * .35 : dt); lauf.zeichne(ctx);
    if (schlussSeit) { ctx.fillStyle = `rgba(29,42,99,${klemme((schlussSeit - 1.4) / 1.2, 0, 1)})`; ctx.fillRect(0, 0, w, h); }
  };
  const schlafBild = t => { const k = 1 + Math.sin(t * 1.3) * .018; $('schlaf').style.transform = `scale(${2 - k},${k})`; };

  let messAus = 0;
  new ResizeObserver(() => { clearTimeout(messAus); messAus = setTimeout(messen, 90); }).observe($('spiel'));
  addEventListener('pagehide', PZ.speichernJetzt); document.addEventListener('visibilitychange', () => { if (document.hidden) { PZ.speichernJetzt(); pfoten.clear(); halter.forEach(o => o.aus()); } vorher = performance.now(); });
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') try {
    // Neue Fassung fertig geladen: einmal neu starten, aber nie mitten im Spiel
    const schon = !!navigator.serviceWorker.controller; let neu = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (schon && !neu && ansicht === 'menue') { neu = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js').catch(() => { });
  } catch (e) { }
  PZ.app = { spielStart, zumMenue, get lage() { return { ansicht, gesperrt, zeit, fangZahl, rate, spiel: lauf?.lage }; }, vorspulen(s) { zeit += s; } };
  requestAnimationFrame(tick);
}
