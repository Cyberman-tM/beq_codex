import { lookupAffixes } from '../dictionary.js';
import { sendStandalone } from './respond.js';

const MAX_MESSAGE_LENGTH = 1900;

function normalizeType(value) {
  const type = value?.toLowerCase();
  if (['prefix', 'prefixes', 'mohaq'].includes(type)) return { kind: 'prefix', family: 'all' };
  if (['verbsuffix', 'verb-suffix', 'vs', 'dip-mojaq'].includes(type)) return { kind: 'suffix', family: 'verb' };
  if (['nounsuffix', 'noun-suffix', 'ns', 'wot-mojaq'].includes(type)) return { kind: 'suffix', family: 'noun' };
  return null;
}

function formatAffix(row, language) {
  const definition = language === 'en' ? row.definition : (row.definition_de || row.definition);
  return `**${row.entry_name}** — ${definition || '—'}`;
}

export const affixesCommand = {
  name: "yIcha'",
  async execute(message, args, prefixes) {
    const type = normalizeType(args[0]);
    if (!type) {
      const fullPrefix = prefixes?.fullPrefix ?? 'x!';
      await sendStandalone(message, `Verwendung: \`${fullPrefix}yIcha' prefix|verbsuffix|nounsuffix [de|en] [Typ]\``);
      return;
    }

    const language = ['de', 'en'].includes(args[1]?.toLowerCase()) ? args[1].toLowerCase() : 'en';
    const rows = lookupAffixes(type.kind, type.family).filter((row) => !/^\d+$/.test(row.entry_name));
    const requestedType = args.find((value) => /^[1-9]$|^R$/i.test(value));
    const filtered = requestedType
      ? rows.filter((row) => new RegExp(`(?:type ${requestedType})\\b`, 'i').test(row.definition || ''))
      : rows;
    const title = type.kind === 'prefix' ? 'Präfixe' : type.family === 'verb' ? 'Verb-Suffixe' : 'Nomen-Suffixe';
    const body = filtered.map((row) => formatAffix(row, language)).join('\n');
    const content = `${title} (${filtered.length})\n${body || 'Keine Treffer.'}`;
    await sendStandalone(message, content.length <= MAX_MESSAGE_LENGTH ? content : `${content.slice(0, MAX_MESSAGE_LENGTH - 1)}…`);
  },
};

