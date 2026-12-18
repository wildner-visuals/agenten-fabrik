/* Endkontrolle: kurzes Quiz zum Inhalt der App.
   Jede richtige Antwort steht wörtlich oder sinngemäß in den Erzähltexten oder bei „Wer macht was?“.
   Wird dort etwas geändert, hier mitziehen. Erste Antwort = richtig, gemischt wird beim Anzeigen. */
(() => {
'use strict';
const JE_RUNDE = 6;
const FRAGEN = [
  { f: 'Was macht der Chef, bevor er einen Plan macht?',
    a: ['Er liest im Gedächtnis nach', 'Er prüft das fertige Ergebnis', 'Er schickt eine Nachricht aufs Handy'],
    w: 'Er schaut zuerst nach, was schon bekannt ist. So musst du nicht jedes Mal alles neu erklären.' },
  { f: 'Warum geht es mit mehreren Helfern schneller?',
    a: ['Sie arbeiten gleichzeitig', 'Sie lassen die Prüfung weg', 'Sie machen alle dieselbe Aufgabe'],
    w: 'Jeder Helfer bekommt ein eigenes Teil, und alle arbeiten parallel. Geprüft wird trotzdem.' },
  { f: 'Der Prüfer findet einen Fehler. Was passiert dann?',
    a: ['Das Teil geht zurück zum Helfer', 'Der ganze Auftrag wird abgebrochen', 'Das Teil wird trotzdem ausgeliefert'],
    w: 'Das Teil wird verbessert und danach noch einmal geprüft. Erst dann geht es weiter.' },
  { f: 'Wofür stehen die Kisten auf den Förderbändern?',
    a: ['Für Aufgaben', 'Für KI-Agenten', 'Für Werkzeuge'],
    w: 'Die Roboter sind die Agenten, die Kisten sind die Aufgaben, die zwischen ihnen wandern.' },
  { f: 'Was ist ein Helfer in der Fabrik?',
    a: ['Ein eigener KI-Agent mit Werkzeugen', 'Ein Ordner voller Notizen', 'Ein Mensch, der mittippt'],
    w: 'Jeder Helfer ist ein eigener Agent. Seine Werkzeuge sind zum Beispiel Internet, Dateien und Programmieren.' },
  { f: 'Wann wird das Gedächtnis benutzt?',
    a: ['Vorher zum Lesen, hinterher zum Ergänzen', 'Nur wenn ein Fehler passiert ist', 'Nur beim allerersten Auftrag'],
    w: 'Am Anfang liest der Chef nach. Am Ende kommt das Gelernte dazu und hilft beim nächsten Auftrag.' },
  { f: 'Wie heißt der Chef in der Fachsprache?',
    a: ['Orchestrator', 'Sub-Agent', 'Prüf-Agent'],
    w: 'Wie ein Dirigent im Orchester: Er plant und verteilt die Arbeit. Die Helfer heißen Sub-Agenten.' },
  { f: 'Was macht der Chef mit einer großen Aufgabe?',
    a: ['Er zerlegt sie in kleine Teile', 'Er gibt sie komplett an einen Helfer', 'Er schickt sie direkt zum Prüfer'],
    w: 'Jedes kleine Teil bekommt ein eigener Helfer. Darum können alle gleichzeitig loslegen.' },
  { f: 'Welche Reihenfolge stimmt?',
    a: ['Planen, arbeiten, prüfen, ausliefern', 'Arbeiten, planen, ausliefern, prüfen', 'Prüfen, planen, arbeiten, ausliefern'],
    w: 'Erst der Plan, dann die Arbeit. Kein Teil geht raus, bevor der Prüfer es angesehen hat.' },
  { f: 'Was stimmt über Fehler im Agenten-Team?',
    a: ['Durch die Prüfung werden es weniger', 'Es kann gar keine geben', 'Um Fehler kümmert sich niemand'],
    w: 'Auch Helfer machen Fehler, im Beispiel war es so. Ein eigener Prüfer hilft, sie vorher zu finden.' },
  { f: 'Was bekommst du am Ende?',
    a: ['Das Ergebnis und eine kurze Nachricht', 'Drei Teile zum Selbst-Zusammensetzen', 'Nur den Plan vom Chef'],
    w: 'Die geprüften Teile werden zusammengesetzt. Dazu kommt eine kurze Nachricht aufs Handy.' },
];
const mischen = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const neu = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

window.Quiz = { start(ziel, figur) {
  let runde = [], nr = 0, stand = [], zuletzt = [], wiederholung = false;
  const kopf = (titel, text) => {
    const k = neu('div', 'qkopf'), bild = neu('div', 'mini'), t = neu('div');
    bild.innerHTML = figur; t.append(neu('div', 'of', titel), neu('h4', '', text)); k.append(bild, t); return k;
  };
  const band = () => {
    const b = neu('div', 'qband'); b.setAttribute('role', 'img');
    b.setAttribute('aria-label', `${stand.filter(x => x).length} richtig, ${stand.length} von ${runde.length} beantwortet`);
    runde.forEach((_, i) => b.append(neu('i', i < stand.length ? (stand[i] ? 'ja' : 'nein') : i === nr ? 'jetzt' : '', i < stand.length ? (stand[i] ? '✓' : '✕') : i + 1)));
    return b;
  };
  const knopf = (text, tun, haupt = true) => { const b = neu('button', 'btn' + (haupt ? ' main' : ''), text); b.type = 'button'; b.onclick = tun; return b; };

  // Bester Stand bleibt im Browser gespeichert (nur auf diesem Gerät)
  const BEST_KEY = 'agenten.quiz.best';
  const bester = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY) || 'null'); } catch (e) { return null; } };
  function merke(n, alle) {
    const b = bester();
    if (!b || n / alle > b.n / b.alle) { try { localStorage.setItem(BEST_KEY, JSON.stringify({ n, alle })); } catch (e) { /* kein Speicher, nicht schlimm */ } }
  }
  function anfang() {
    const b = bester();
    ziel.replaceChildren(kopf('Endkontrolle', 'Hast du die Fabrik verstanden?'),
      neu('p', '', `${JE_RUNDE} kurze Fragen, nach jeder Antwort kommt sofort die Erklärung.`),
      ...(b ? [neu('p', '', `Dein bester Stand: ${b.n} von ${b.alle} richtig.`)] : []), knopf('Quiz starten', los));
  }
  function los() {
    // Erst Fragen nehmen, die in der letzten Runde nicht dran waren, damit „nochmal“ nicht gleich ist
    const frisch = mischen(FRAGEN.filter(q => !zuletzt.includes(q))), alt = mischen(zuletzt);
    runde = mischen([...frisch, ...alt].slice(0, JE_RUNDE)); zuletzt = runde; nr = 0; stand = []; wiederholung = false; frage();
  }
  function frage() {
    const q = runde[nr], liste = neu('div', 'qantworten'), echo = neu('div', 'qecho'); echo.setAttribute('role', 'status');
    const h = kopf(`Frage ${nr + 1} von ${runde.length}`, q.f);
    let leiste = band();
    mischen(q.a).forEach(text => {
      const b = neu('button', 'qa'); b.type = 'button'; b.append(neu('span', '', text), neu('b')); b.dataset.richtig = text === q.a[0] ? 1 : 0;
      b.onclick = () => {
        const gut = text === q.a[0]; stand.push(gut);
        liste.querySelectorAll('button').forEach(x => { x.disabled = true;
          if (x.dataset.richtig === '1') { x.classList.add('ja'); x.lastChild.textContent = '✓'; x.firstChild.prepend(neu('small', '', x === b ? 'Deine Antwort, richtig' : 'Richtig wäre')); } else if (x === b) { x.classList.add('nein'); x.lastChild.textContent = '✕'; x.firstChild.prepend(neu('small', '', 'Deine Antwort')); } });
        const l = band(); leiste.replaceWith(l); leiste = l;
        echo.className = 'qecho ' + (gut ? 'ja' : 'nein');
        echo.append(neu('b', '', gut ? 'Richtig!' : 'Nicht ganz.'), neu('p', '', q.w));
        const w = knopf(nr + 1 < runde.length ? 'Nächste Frage' : 'Ergebnis ansehen', () => { nr++; nr < runde.length ? frage() : ende(); });
        ziel.append(w); w.focus({ preventScroll: true });
        const unten = w.getBoundingClientRect().bottom - innerHeight + 16; if (unten > 0) scrollBy({ top: unten, behavior: 'smooth' });
      };
      liste.append(b);
    });
    ziel.replaceChildren(leiste, h, liste, echo);
    sichtbar(h.querySelector('h4'));
  }
  function sichtbar(h) { h.tabIndex = -1; h.focus({ preventScroll: true }); if (ziel.getBoundingClientRect().top < 0) ziel.scrollIntoView({ block: 'start' }); }
  function ende() {
    const n = stand.filter(x => x).length, alle = runde.length;
    const satz = n === alle ? 'Alles geprüft, alles richtig. Du könntest hier Chef sein.'
      : n >= alle / 2 ? 'Gut aufgepasst! Ein paar Teile gehen noch einmal zurück.'
      : 'Schau der Fabrik noch einmal zu, dann klappt es besser.';
    if (!wiederholung) merke(n, alle);
    const h = kopf('Ergebnis', `${n} von ${alle} richtig`), teile = [band(), h, neu('p', '', satz)];
    const falsch = runde.filter((_, i) => !stand[i]);
    if (falsch.length) {
      const l = neu('ul', 'qnach');
      falsch.forEach(q => { const li = neu('li'); li.append(neu('span', '', q.f), neu('b', '', q.a[0])); l.append(li); });
      teile.push(neu('div', 'of', 'Zum Nachlesen'), l);
    }
    // Nur die falsch beantworteten Fragen noch einmal, wenn es welche gab
    const nurFalsche = falsch.length ? [knopf('Nur die falschen wiederholen', () => { runde = [...falsch]; nr = 0; stand = []; wiederholung = true; frage(); })] : [];
    ziel.replaceChildren(...teile, ...nurFalsche, knopf('Nochmal spielen', los)); sichtbar(h.querySelector('h4'));
  }
  anfang();
  return { los };
} };
})();
