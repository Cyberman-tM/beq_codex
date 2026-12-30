/**
 * Read-only access to the generated qawHaq SQLite database.
 *
 * The database is generated outside the bot by GitHub Actions. This module
 * deliberately contains only exact and explicit wildcard lookup; fuzzy search
 * and Klingon morphology belong in later, separately testable features.
 */

import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const databasePath = fileURLToPath(new URL('../data/qawHaq.db', import.meta.url));
const database = new DatabaseSync(databasePath, { readOnly: true });

const languages = {
  tlh: {
    name: 'Klingonisch',
    searchColumns: ['entry_name', 'search_tags', 'notes', 'notes_de'],
    definitionColumn: 'entry_name',
  },
  en: {
    name: 'Englisch',
    searchColumns: ['definition', 'search_tags', 'notes', 'notes_de'],
    definitionColumn: 'definition',
  },
  de: {
    name: 'Deutsch',
    searchColumns: ['definition_de', 'search_tags_de', 'notes_de', 'notes'],
    definitionColumn: 'definition_de',
  },
};

/**
 * Convert boQwI' inline markup to text suitable for Discord.
 *
 * boQwI' stores links and grammatical metadata in braces, for example
 * `{b:sen:nolink}`.  The old beq implementation displayed these as italic
 * text and removed the metadata.  Keeping this conversion here means every
 * consumer of the dictionary gets the same representation.
 */
export function decodeBoqwiMarkup(value) {
  if (typeof value !== 'string' || value.length === 0) {
    return value ?? '';
  }

  return value
    .replace(/:([a-zA-Z0-9]*)/g, '')
    .replace(/,nolink/g, '')
    .replace(/[{}]/g, '*');
}

function decodeEntry(entry) {
  return {
    ...entry,
    definition: decodeBoqwiMarkup(entry.definition),
    definition_de: decodeBoqwiMarkup(entry.definition_de),
    notes: decodeBoqwiMarkup(entry.notes),
    notes_de: decodeBoqwiMarkup(entry.notes_de),
    hidden_notes: decodeBoqwiMarkup(entry.hidden_notes),
  };
}

function getLanguage(code) {
  return typeof code === 'string' ? languages[code.toLowerCase()] : undefined;
}

function searchPattern(term) {
  // The old command syntax uses * as an explicit wildcard. Without a wildcard
  // the lookup remains exact, so ordinary searches do not become fuzzy.
  return term.includes('*') || term.includes('?') ? term : term;
}

function lookupWithPattern(pattern, exactTerm, sourceLanguage, limit) {
  const language = getLanguage(sourceLanguage);
  if (!language || !pattern) {
    return [];
  }

  const predicates = language.searchColumns.map((column) => `LOWER(${column}) GLOB LOWER(?)`);
  const sql = `
    SELECT _id, entry_name, part_of_speech, definition, definition_de,
           notes, notes_de, hidden_notes
    FROM mem
    WHERE ${predicates.join(' OR ')}
    ORDER BY CASE WHEN LOWER(entry_name) = LOWER(?) THEN 0 ELSE 1 END, _id
    LIMIT ?
  `;
  const parameters = [
    ...language.searchColumns.map(() => pattern),
    exactTerm,
    limit,
  ];

  return database.prepare(sql).all(...parameters).map(decodeEntry);
}

export function lookup(term, sourceLanguage = 'tlh', limit = 5) {
  if (!term) {
    return [];
  }
  return lookupWithPattern(searchPattern(term), term, sourceLanguage, limit);
}

export function lookupFragment(term, sourceLanguage = 'tlh', limit = 5) {
  if (!term) {
    return [];
  }
  return lookupWithPattern(`*${term}*`, term, sourceLanguage, limit);
}

/** Return dictionary entries tagged as Klingon prefixes or suffixes. */
export function lookupAffixes(kind, family = 'all', limit = 100) {
  if (!['prefix', 'suffix'].includes(kind)) {
    return [];
  }

  const familyPattern = family === 'verb'
    ? 'v:*'
    : family === 'noun'
      ? 'n:*'
      : '*';
  const tag = kind === 'prefix' ? 'pref' : 'suff';
  const rows = database.prepare(`
    SELECT _id, entry_name, part_of_speech, definition, definition_de
    FROM mem
    WHERE part_of_speech GLOB ? AND part_of_speech GLOB ?
    ORDER BY _id
    LIMIT ?
  `).all(`${familyPattern}`, `*${tag}*`, limit);

  return rows;
}

export function isLanguage(code) {
  return Boolean(getLanguage(code));
}

export function languageName(code) {
  return getLanguage(code)?.name ?? code;
}

export function countEntries() {
  return database.prepare('SELECT COUNT(*) AS count FROM mem').get().count;
}

