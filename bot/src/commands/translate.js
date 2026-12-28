import { isLanguage, languageName, lookup, lookupFragment } from '../dictionary.js';
import { describePartOfSpeech } from '../partOfSpeech.js';
import { preferenceStore } from '../preferences.js';
import { wikiLink } from '../wiki.js';
import { sendStandalone } from './respond.js';

const MAX_RESULTS = 5;
const MAX_MESSAGE_LENGTH = 1900;

function valueOrFallback(value, fallback = '—') {
  return value?.trim() || fallback;
}

function translationValue(entry, targetLanguage) {
  if (targetLanguage === 'tlh') {
    return entry.entry_name;
  }
  if (targetLanguage === 'de') {
    return valueOrFallback(entry.definition_de, entry.definition);
  }
  return valueOrFallback(entry.definition);
}

function noteLines(entry, targetLanguage, showNotes) {
  if (!showNotes) {
    return [];
  }
  const notes = targetLanguage === 'de' ? valueOrFallback(entry.notes_de, '') : valueOrFallback(entry.notes, '');
  const lines = [];
  if (notes) {
    lines.push(`*${targetLanguage === 'de' ? 'Anmerkung' : 'Note'}: ${notes}*`);
  }
  if (entry.hidden_notes?.trim()) {
    lines.push(`*${targetLanguage === 'de' ? 'Zusatzinfo' : 'Additional information'}: ${entry.hidden_notes.trim()}*`);
  }
  return lines;
}

function formatEntry(entry, sourceLanguage, targetLanguage, short = false, includeWikiLink = true, showNotes = false) {
  const link = includeWikiLink
    ? wikiLink(entry.entry_name, sourceLanguage, targetLanguage)
    : null;
  const informationLabel = targetLanguage === 'de' ? 'Weitere Informationen:' : 'More information:';

  if (short) {
    const lines = [`**${entry.entry_name}** — ${translationValue(entry, targetLanguage)}`];
    if (link) {
      lines.push('', informationLabel, `[Klingonisch-Wiki](${link})`);
    }
    lines.push(...noteLines(entry, targetLanguage, showNotes));
    return lines.join('\n');
  }

  const outputLanguage = targetLanguage === 'en' ? 'en' : 'de';
  const partOfSpeech = describePartOfSpeech(entry.part_of_speech, outputLanguage);
  const inlineDetail = partOfSpeech.inlineDetails.length > 0
    ? ` (${partOfSpeech.inlineDetails.join(' · ')})`
    : '';
  const title = `**${partOfSpeech.label}**${inlineDetail}: ${entry.entry_name}`;
  const trailingDetails = partOfSpeech.details.length > 0
    ? `*${partOfSpeech.details.join(' · ')}*`
    : '';
  const lines = [
    title,
    `${targetLanguage.toUpperCase()}: ${translationValue(entry, targetLanguage)}`,
  ];
  if (trailingDetails) {
    lines.push(trailingDetails);
  }
  lines.push(...noteLines(entry, targetLanguage, showNotes));
  if (link) {
    lines.push('', informationLabel, `[Klingonisch-Wiki](${link})`);
  }
  return lines.join('\n');
}

function formatResults(term, sourceLanguage, targetLanguage, results, fragment = false, short = false, showNotes = false) {
  if (results.length === 0) {
    return `Keine Treffer für \`${term}\` in ${languageName(sourceLanguage)}.`;
  }

  const header = fragment
    ? `**Keine exakte Übereinstimmung. Fragmenttreffer für \`${term}\` (${results.length})**`
    : `**${results.length} Treffer für \`${term}\`**`;
  const body = results
    .map((entry, index) => formatEntry(
      entry,
      sourceLanguage,
      targetLanguage,
      short,
      index === results.length - 1,
      showNotes,
    ))
    .join('\n\n');
  const message = `${header}\n\n${body}`;
  return message.length <= MAX_MESSAGE_LENGTH
    ? message
    : `${message.slice(0, MAX_MESSAGE_LENGTH - 1)}…`;
}

/**
 * ?tlh <word> — short Klingon lookup, kept compatible with the old bot.
 */
export const tlhCommand = {
  name: 'tlh',
  async execute(message, args, prefixes) {
    const preferences = await preferenceStore.get(message.author.id);
    const shortPrefix = prefixes?.shortPrefix ?? 'x?';
    const possibleTarget = args.at(-1)?.toLowerCase();
    const hasExplicitTarget = isLanguage(possibleTarget) && possibleTarget !== 'tlh';
    const targetLanguage = hasExplicitTarget ? possibleTarget : preferences.language;
    const term = args.slice(0, hasExplicitTarget ? -1 : undefined).join(' ').trim();
    if (!term) {
      await sendStandalone(message, `Verwendung: \`${shortPrefix}tlh <Wort> [de|en]\``);
      return;
    }

    let results = lookup(term, 'tlh', MAX_RESULTS);
    let fragment = false;
    if (results.length === 0) {
      results = lookupFragment(term, 'tlh', MAX_RESULTS);
      fragment = results.length > 0;
    }

    // Do not use message.reply here: Discord resolves a reply by message ID,
    // so editing the original command would also change the old reply preview.
    await sendStandalone(message, formatResults(term, 'tlh', targetLanguage, results, fragment, preferences.short, preferences.showNotes));
  },
};

/**
 * !mugh <source> <search term> <target> — basic explicit translation lookup.
 *
 * The target language selects the displayed definition. The command does not
 * infer morphology or perform fuzzy matching.
 */
export const mughCommand = {
  name: 'mugh',
  async execute(message, args, prefixes) {
    const preferences = await preferenceStore.get(message.author.id);
    const fullPrefix = prefixes?.fullPrefix ?? 'x!';
    if (args.length < 2) {
      await sendStandalone(message, `Verwendung: \`${fullPrefix}mugh <tlh|de|en> <Suchbegriff> [de|en|tlh]\``);
      return;
    }

    const sourceLanguage = args[0].toLowerCase();
    const possibleTarget = args.at(-1).toLowerCase();
    const hasExplicitTarget = isLanguage(possibleTarget);
    const targetLanguage = hasExplicitTarget ? possibleTarget : preferences.language;
    const term = args.slice(1, hasExplicitTarget ? -1 : undefined).join(' ').trim();

    if (!isLanguage(sourceLanguage) || !isLanguage(targetLanguage) || !term) {
      await sendStandalone(message, 'Sprachen müssen `tlh`, `de` oder `en` sein.');
      return;
    }

    let results = lookup(term, sourceLanguage, MAX_RESULTS);
    let fragment = false;
    if (results.length === 0) {
      results = lookupFragment(term, sourceLanguage, MAX_RESULTS);
      fragment = results.length > 0;
    }

    await sendStandalone(message, formatResults(term, sourceLanguage, targetLanguage, results, fragment, preferences.short, preferences.showNotes));
  },
};

/** ?de and ?en — old shorthand for looking up a word in that source language. */
export const languageShortcutCommands = ['de', 'en'].map((sourceLanguage) => ({
  name: sourceLanguage,
  async execute(message, args, prefixes) {
    // In the old bot ?de/?en meant "translate into Klingon", regardless of
    // the user's normal output-language preference.
    await mughCommand.execute(message, [sourceLanguage, ...args, 'tlh'], prefixes);
  },
}));
