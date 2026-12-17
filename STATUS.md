# Agenten-Fabrik

Erklär-App: zeigt als animierte Fabrik, wie KI-Agenten zusammenarbeiten (Chef plant, Helfer arbeiten parallel, Prüfer kontrolliert, Gedächtnis).
Live: https://wildner-visuals.github.io/agenten-fabrik/ (seit 9. Dezember 2026)
Bausteine: hilfe.js, zoomsperre.js. Push bewusst weggelassen (reine Zeige-App, keine Daten). Kein Service Worker, kein Neuigkeiten-Fenster.

## Stand 17. Dezember 2026: Ausbau, zwei Features, neue Optik

**Neu**
- `quiz.js`: Quiz am Ende, 6 von 11 Fragen je Runde, Antworten gemischt, sofort Erklärung, am Ende Fehler zum Nachlesen. Warum: Man merkt, ob man den Ablauf verstanden hat. Jede Antwort steht in den Erzähltexten der App; wer dort etwas ändert, muss die Fragen mitziehen.
- `bild.js`: aktueller Ablauf als Plakat (PNG, 1080 px breit), auch mit eigener Aufgabe. Teilen-Menü, sonst Speichern. Warum ein Vorschau-Fenster: iPhones öffnen das Teilen-Menü nur direkt beim Antippen, das Bild muss also vorher fertig sein.

**Behoben**
- „Nochmal“ nach einer eigenen Aufgabe spielte das Kochbuch-Beispiel ab.
- Pause hielt nur die Kisten an, Bänder, Roboter und Zahnräder liefen weiter.
- Auf dem Handy verdeckte der Erklärtext die Helfer. Die Bühne hat hochkant jetzt drei statt fünf Reihen.
- Lange eigene Aufgaben ragten oben aus der Halle. Sprechblasen sind breiter und bleiben im Rahmen, auch nach dem Drehen.
- Die Halle konnte in sich verrutschen und schnitt dann die Telegram-Nachricht ab (`overflow:clip`).
- Bei eigener Aufgabe „wusste“ der Chef nur eine Frage. Fortschrittspunkte waren am Ende leer. Liegende Kisten saßen nach dem Drehen falsch.

**Optik und warum**
- Gelb-Orange raus, dafür Warnwesten-Grün: Julius mag kein Gelb-Orange, und Grün passt zu Helm und Weste. Rosa Helfer ist jetzt Koralle.
- Heller Modus als „Tagschicht“, dunkler als „Nachtschicht“, je nach Handy-Einstellung.
- Google-Schriften entfernt: Sie luden bei jedem Besuch von einem fremden Server. Auf Apple-Geräten kommt die runde Systemschrift.
- Eigenes Symbol (`icon.svg`, `icon-180.png`) statt Emoji.
- Vorbilder verglichen: msuzann3.github.io/AgentOrch (Rollen und Ablauf Schritt für Schritt) und screensdesign.com zu Quiz-Rückmeldungen. Übernommen nur das Prinzip „Deine Antwort“ und „Richtig wäre“ als Text, nicht allein über Farbe.

**Offen**
- Nicht am echten iPhone getestet (Teilen-Menü, runde Schrift).
- Handy quer: Der Erklärtext steht unter der Bühne, man muss scrollen.

Test: `Apps/_gemeinsam/pruefen/t/fabrik.mjs hell|dunkel|desktop`
