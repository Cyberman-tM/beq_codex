import { pingCommand } from './ping.js';
import { mughCommand, tlhCommand } from './translate.js';
import { identityCommand } from './identity.js';
import { configCommand } from './config.js';
import { helpCommand } from './help.js';
import { leratCommand, tlhInganCommand } from './personality.js';
import { affixesCommand } from './affixes.js';
import { languageShortcutCommands } from './translate.js';
import { getCommandPrefixes } from './prefixes.js';

// Neue Textbefehle werden hier registriert. Jedes Kommando bleibt in einer
// eigenen Datei, damit index.js nicht zur großen Sammeldatei anwächst.
const commands = new Map([
  [pingCommand.name, pingCommand],
  [tlhCommand.name, tlhCommand],
  [mughCommand.name, mughCommand],
  [identityCommand.name, identityCommand],
  [configCommand.name, configCommand],
  [helpCommand.name, helpCommand],
  [leratCommand.name, leratCommand],
  [tlhInganCommand.name, tlhInganCommand],
  [affixesCommand.name.toLowerCase(), affixesCommand],
  ...languageShortcutCommands.map((command) => [command.name, command]),
]);

export async function handleMessage(message, prefix) {
  const { short, full } = getCommandPrefixes(prefix);
  const prefixes = [short];
  // Keep the two command families available: x?tlh and x!mugh.
  if (prefix.endsWith('?')) {
    prefixes.push(full);
  }

  const matchingPrefix = prefixes.find((candidate) => message.content.startsWith(candidate));
  if (message.author.bot || !matchingPrefix) {
    return;
  }

  const input = message.content.slice(matchingPrefix.length).trim();
  const parts = input.split(/\s+/).filter(Boolean);
  const name = parts.shift();
  if (!name) {
    return;
  }
  const command = commands.get(name.toLowerCase());

  if (!command) {
    return;
  }

  await command.execute(message, parts, { shortPrefix: short, fullPrefix: full });
}
