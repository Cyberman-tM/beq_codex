# beq Bot

Der Bot wird von Grund auf neu und modular aufgebaut. Der aktuelle Stand ist
bewusst klein: Er meldet sich bei Discord an, beantwortet `x?ping` mit `Pong!`
und bietet die erste einfache Wörterbuchsuche. Diese Befehle sind zunächst
bewusst exakt und verzichten auf Fuzzy-Suche oder automatische Morphologie:

- `x?tlh mu' [de|en]` — Klingonisch nachschlagen
- `x?de Wort` / `x?en word` — Deutsch oder Englisch nach Klingonisch nachschlagen
- `x!mugh tlh *mu'* de` — explizite Suche mit alter Befehlssyntax
- `x!yIngu'` — Bot- und Datenbankinformationen
- `x!yIcha' prefix|verbsuffix|nounsuffix` — Präfixe und Suffixe anzeigen
- `x!le'rat` und `x!tlhIngan` — Persönlichkeitsreaktionen
- `x!help` — Übersicht der eingebauten Befehle
- `x!config lang en` — persönliche Standardsprache setzen
- `x!config kurz an` — Kurzformat aktivieren
- `x!config notes an` — boQwI'-Anmerkungen und Zusatzinfos anzeigen

`ping` bleibt ein Diagnosewerkzeug, damit eine neue Heroku-Installation leicht
geprüft werden kann. Wenn eine exakte Suche nichts findet, versucht beq noch
eine Fragment-Suche in derselben Sprache und kennzeichnet die Treffer deutlich.
Bearbeitete eigene Nachrichten werden ebenfalls verarbeitet. Dadurch kann ein
Befehl in Discord mit Cursor-Up zurückgeholt, leicht geändert und erneut
gesendet werden.

Bei gefundenen Wörtern ergänzt beq einen Link zum passenden Eintrag im
Klingonisch-Wiki. Die Seite wird nicht vorher abgerufen; ein noch nicht
vorhandener Eintrag kann daher zu einer 404-Seite führen.

Benutzereinstellungen werden derzeit nur im Arbeitsspeicher gehalten und gehen
bei einem Neustart verloren. Der Zugriff läuft über `src/preferences.js`, damit
später ein persistenter Speicher ergänzt werden kann.

## Struktur

- `src/index.js` — Einstiegspunkt; verbindet Discord mit den Modulen
- `src/config.js` — liest und prüft Umgebungsvariablen
- `../data/personality.json` — zentral gepflegte Meldungen nach Zweck
- `src/commands/` — einzelne Textbefehle, jeweils möglichst in eigener Datei
- `../Procfile` — startet auf Heroku den Worker-Prozess

Die Anwendung verwendet absichtlich nur `discord.js` als direkte Laufzeit-
Abhängigkeit. Node.js-Version und Abhängigkeiten werden im `package.json` im
Repository-Stamm festgelegt, weil Heroku diesen Stamm als App-Verzeichnis
erkennt.

## Lokaler Start

1. `npm install`
2. `.env.example` nach `.env` kopieren und `DISCORD_TOKEN` eintragen
3. `npm start`

Heroku erhält den Token als Config Var `DISCORD_TOKEN`; der Token gehört nie
ins Repository. Für den optionalen Begrüßungskanal wird `WELCOME_CHANNEL_ID`
als Config Var gesetzt.
Für eine Meldung nach jedem Neustart wird `RESTART_CHANNEL_ID` als Config Var
mit der ID eines Text-Channels gesetzt. Die Meldung weist darauf hin, dass die
persönlichen Einstellungen nach dem Neustart erneut gesetzt werden müssen.
Für Anti-Flood-Meldungen wird optional `ANTIFLOOD_ALERT_CHANNEL_ID` als
Moderatoren-Channel gesetzt. Der Bot benötigt **Moderate Members**, Zugriff auf
diesen Channel und eine ausreichend hohe Rollenposition.

## Discord-Konfiguration

Für den Diagnosebefehl muss im Discord Developer Portal der privilegierte
Intent **Message Content Intent** aktiviert werden. Beim Einladen des Bots
werden außerdem die Berechtigungen benötigt, Nachrichten zu sehen und zu
senden. Für Begrüßungen neuer Mitglieder muss zusätzlich der privilegierte
Intent **Server Members Intent** aktiviert werden.
