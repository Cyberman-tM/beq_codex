import { sendStandalone } from './respond.js';

const HELP_LINES = [
  '**Übersetzung**',
  '`x?tlh <Wort> [de|en]` — Klingonisch nachschlagen',
  '`x?de <Wort>` / `x?en <Wort>` — deutsches oder englisches Wort nachschlagen',
  '`x!mugh <Quelle> <Wort> [Ziel]` — Übersetzung mit expliziten Sprachen',
  '',
  '**Persönliche Einstellungen**',
  '_Werden derzeit nur bis zum nächsten Bot-Neustart gespeichert._',
  '`x!config lang de|en` — Standardsprache setzen',
  '`x!config kurz an|aus` — Kurzformat setzen',
  '`x!config notes an|aus` — boQwI\'-Anmerkungen anzeigen',
  '`x!config show` — Einstellungen anzeigen',
  '`x!config reset` — Einstellungen zurücksetzen',
  '',
  '**Weitere Befehle**',
  '`x!yIngu\'` — Bot identifizieren',
  '`x!yIcha\' <prefix|verbsuffix|nounsuffix> [de|en] [Typ]` — Affixe anzeigen',
  '`x!le\'rat` — Persönlichkeitsreaktion',
  '`x!tlhIngan` — Klingonisch-bezogene Reaktion',
  '`x!ping` — Verbindung testen',
  '`x!help` — diese Übersicht',
].join('\n');

export const helpCommand = {
  name: 'help',
  async execute(message, _args, prefixes) {
    const shortPrefix = prefixes?.shortPrefix ?? 'x?';
    const fullPrefix = prefixes?.fullPrefix ?? 'x!';
    const help = HELP_LINES
      .replaceAll('x?', shortPrefix)
      .replaceAll('x!', fullPrefix);
    await sendStandalone(message, help);
  },
};

