/* Ablauf als Bild: zeichnet den aktuellen Ablauf als Plakat auf ein Canvas.
   Alles passiert auf dem Gerät, ohne Server und ohne fremde Bibliothek.
   Die Höhe ergibt sich aus dem Text, deshalb erst Inhalt zeichnen, dann auf Maß zuschneiden. */
(() => {
'use strict';
const B = 1080, RAND = 56, SPALTE = 150, HOCH = 4000;
const ohneEmoji = s => s.replace(/[\p{Extended_Pictographic}⃣️]/gu, '').replace(/^[#*\s]+/, '').replace(/\s+/g, ' ').trim();

function zeilen(g, text, breite) {
  const out = []; let z = '';
  for (let wort of text.split(/\s+/)) {
    if (g.measureText(z ? z + ' ' + wort : wort).width <= breite) { z = z ? z + ' ' + wort : wort; continue; }
    if (z) { out.push(z); z = ''; }
    // Einzelnes Wort breiter als die Zeile (Links, zusammengeschriebene Wörter): mitten im Wort trennen
    while (g.measureText(wort).width > breite) {
      const zeichen = [...wort]; let n = zeichen.length;
      while (n > 1 && g.measureText(zeichen.slice(0, n).join('')).width > breite) n--;
      out.push(zeichen.slice(0, n).join('')); wort = zeichen.slice(n).join('');
    }
    z = wort;
  }
  if (z) out.push(z);
  return out;
}
const laden = svg => new Promise((ok, nein) => {
  const i = new Image(); i.onload = () => ok(i); i.onerror = () => nein(new Error('Figur'));
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="336" '));
});

window.AblaufBild = { async zeichnen(sz, figuren) {
  const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim();
  const F = { bg: v('--bg'), karte: v('--surface'), rand: v('--line'), text: v('--text'), leise: v('--muted'), accent: v('--accent'), ink: v('--accent-ink'), band: v('--belt'), strich: v('--beltdash'), rot: v('--bad'), gut: v('--ok') };
  const schrift = getComputedStyle(document.body).fontFamily;
  const bild = {}; await Promise.all(Object.entries(figuren).map(async ([k, n]) => { bild[k] = await laden(n.svg); }));
  const blatt = document.createElement('canvas'); blatt.width = B; blatt.height = HOCH;
  const g = blatt.getContext('2d'); g.textBaseline = 'alphabetic';
  const font = (gr, st = 600) => { g.font = `${st} ${gr}px ${schrift}`; };
  const absatz = (text, x, y, breite, gr, st, farbe, hoehe = 1.3) => {
    font(gr, st); g.fillStyle = farbe;
    for (const z of zeilen(g, text, breite)) { y += gr * hoehe; g.fillText(z, x, y - gr * .28); }
    return y;
  };
  const hoeheVon = (text, breite, gr, st, hoehe = 1.3) => { font(gr, st); return zeilen(g, text, breite).length * gr * hoehe; };
  const kasten = (x, y, w, h, farbe) => { g.beginPath(); g.roundRect(x, y, w, h, 28); g.fillStyle = F.karte; g.fill(); g.lineWidth = 3; g.strokeStyle = farbe || F.rand; g.stroke(); };
  const marke = (n, x, y) => { g.beginPath(); g.roundRect(x, y, 48, 48, 15); g.fillStyle = F.accent; g.fill(); g.fillStyle = F.ink; font(27, 700); g.textAlign = 'center'; g.fillText(n, x + 24, y + 34); g.textAlign = 'left'; };
  const baender = [];
  const X = RAND + SPALTE, BR = B - RAND - X, MITTE = RAND + 58;

  let y = absatz('So arbeitet die Agenten-Fabrik', RAND, 48, B - 2 * RAND, 54, 700, F.text, 1.2);
  y = absatz('Ein Auftrag, acht Schritte, ein Team aus KI-Agenten', RAND, y + 2, B - 2 * RAND, 29, 500, F.leise) + 34;

  const station = (n, fig, titel, text, farbe) => {
    const b = BR - 130, h = Math.max(132, 26 + hoeheVon(titel, b, 27, 600) + 4 + hoeheVon(text, b, 34, 700) + 26);
    kasten(X, y, BR, h, farbe); marke(n, X + 26, y + 28);
    const t = absatz(titel, X + 98, y + 24, b, 27, 600, F.leise);
    absatz(text, X + 98, t + 4, b, 34, 700, F.text);
    g.drawImage(bild[fig], MITTE - 56, y + h / 2 - 63, 112, 125);
    const m = y + h / 2; y += h + 26; return m;
  };
  const a = station(1, 'julius', 'Julius gibt den Auftrag', '„' + sz.auftrag + '“');
  station(2, 'mem', 'Der Chef schaut ins Gedächtnis', ohneEmoji(sz.merk));
  const c = station(3, 'chef', 'Der Chef macht einen Plan', ohneEmoji(sz.plan));
  baender.push([MITTE, a, MITTE, c]);

  // Drei Helfer nebeneinander: gleichzeitig
  const breit = (B - 2 * RAND - 2 * 22) / 3, innen = breit - 44;
  y += 14;
  marke(4, X + 26, y); absatz('Drei Helfer arbeiten gleichzeitig', X + 98, y + 1, BR - 130, 34, 700, F.text); y += 48 + 60;
  const hoch = Math.max(...sz.teile.map(t => 132 + hoeheVon(t.tag, innen, 31, 700) + 8 + hoeheVon(ohneEmoji(t.say), innen, 26, 500) + 26));
  sz.teile.forEach((t, i) => {
    const x = RAND + i * (breit + 22), mx = x + breit / 2;
    baender.push([mx, y - 34, mx, y + hoch + 34]);
    kasten(x, y, breit, hoch, figuren['w' + i].c);
    g.drawImage(bild['w' + i], x + 18, y - 24, 125, 140);
    absatz('Helfer ' + (i + 1), x + 152, y + 34, innen - 120, 25, 600, F.leise);
    const z = absatz(t.tag, x + 22, y + 124, innen, 31, 700, F.text);
    absatz(ohneEmoji(t.say), x + 22, z + 8, innen, 26, 500, F.leise);
  });
  const ende = B - RAND - breit / 2;
  baender.push([MITTE, c, MITTE, y - 34], [MITTE, y - 34, ende, y - 34], [MITTE, y + hoch + 34, ende, y + hoch + 34]);
  const unten = y + hoch + 34; y += hoch + 68;

  const p = station(5, 'pr', 'Der Prüfer kontrolliert und findet', ohneEmoji(sz.fehlerText), F.rot);
  station(6, 'w' + sz.fehler, `Helfer ${sz.fehler + 1} bessert nach, dann wird neu geprüft`, ohneEmoji(sz.fix), F.gut);
  station(7, 'out', 'Das Ergebnis ist da', ohneEmoji(sz.ergebnis));
  const l = station(8, 'mem', 'Der Chef merkt sich fürs nächste Mal', ohneEmoji(sz.lernt).replace(/^Neu gemerkt:\s*/, ''));
  baender.push([MITTE, unten, MITTE, p], [MITTE, p, MITTE, l]);
  y = absatz('wildner-visuals.github.io/agenten-fabrik', RAND, y + 6, B - 2 * RAND, 26, 600, F.leise) + 44;

  const fertig = document.createElement('canvas'); fertig.width = B; fertig.height = Math.min(HOCH, Math.ceil(y));
  const k = fertig.getContext('2d'); k.fillStyle = F.bg; k.fillRect(0, 0, B, fertig.height); k.lineCap = 'round';
  for (const [breite, farbe, muster] of [[22, F.band, []], [5, F.strich, [3, 20]]])
    { k.lineWidth = breite; k.strokeStyle = farbe; k.setLineDash(muster); for (const [x1, y1, x2, y2] of baender) { k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); } }
  k.drawImage(blatt, 0, 0);
  return fertig;
} };

/* Vorschau-Fenster. Das Bild ist fertig, bevor man auf „Teilen“ tippt: iPhones öffnen
   das Teilen-Menü nur direkt beim Antippen, nicht nach einer Wartezeit. */
const NAME = 'Agenten-Fabrik Ablauf.png';
window.AblaufBild.zeigen = async (sz, figuren) => {
  const d = document.querySelector('#bildFenster'), img = d.querySelector('img'), info = d.querySelector('[role=status]');
  const teilen = d.querySelector('#bildTeilen'), sichern = d.querySelector('#bildSichern');
  if (d.open) return;
  teilen.hidden = true; sichern.disabled = true; img.hidden = true; info.textContent = 'Bild wird gezeichnet …'; d.showModal();
  let url;
  d.onclose = () => { if (url) setTimeout(() => URL.revokeObjectURL(url), 2000); img.removeAttribute('src'); };
  try {
    const c = await AblaufBild.zeichnen(sz, figuren);
    const blob = await new Promise((ok, nein) => c.toBlob(b => b ? ok(b) : nein(new Error('leer')), 'image/png'));
    if (!d.open) return;
    const datei = new File([blob], NAME, { type: 'image/png' });
    url = URL.createObjectURL(blob); img.src = url; img.alt = 'Ablauf als Bild: ' + sz.auftrag; img.hidden = false; info.textContent = '';
    const laden = () => { const a = document.createElement('a'); a.href = url; a.download = NAME; a.click(); info.textContent = 'Bild ist gespeichert.'; };
    sichern.disabled = false; sichern.onclick = laden;
    teilen.hidden = !(navigator.canShare && navigator.canShare({ files: [datei] }));
    sichern.classList.toggle('main', teilen.hidden);
    teilen.onclick = async () => {
      try { await navigator.share({ files: [datei], title: 'Agenten-Fabrik' }); }
      catch (e) { if (e.name !== 'AbortError') laden(); }
    };
  } catch (e) { info.textContent = 'Das Bild konnte nicht gezeichnet werden. Versuch es bitte noch einmal.'; }
};
})();
