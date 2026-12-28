# beq_codex

Die neue gemeinsame Heimat für beq und seine Begleit-Webseite.

## Struktur

- `bot/` — der neue Discord-Bot
- `website/` — die statische Begleit-Webseite für GitHub Pages

Die Webseite ist bewusst ohne JavaScript-Abhängigkeiten aufgebaut. Sie erklärt den geplanten Übersetzungskern, die Discord-Funktionen und die späteren Erweiterungen.

Der Bot wird über `npm start` bzw. den Heroku-Worker in der `Procfile` gestartet. Seine direkte Laufzeitabhängigkeit ist zunächst nur `discord.js`.

## Veröffentlichung

Die Begleit-Webseite wird über GitHub Actions als GitHub-Pages-Projektseite veröffentlicht. Der Workflow liegt unter `.github/workflows/pages.yml` und stellt ausschließlich den Inhalt von `website/` bereit.

## Historisches Repository

Das separate Repository `beq` (lokal: `beq - discord bot`) ist der alte beq-Bot und wurde auf GitHub archiviert. Es gehört nicht mehr zum aktiven Projekt und soll bei künftigen Änderungen nicht als Grundlage verwendet werden. Die aktive Weiterentwicklung findet ausschließlich in diesem Repository (`beq_codex`) statt.
