/**
 * Build a link to the Klingon Language Wiki without making a network request.
 *
 * The wiki uses FOSwiki topic names rather than the dictionary spelling in
 * every case: topic names start with an uppercase letter, lowercase q is
 * represented by k, uppercase Q by q, and the Klingon apostrophe by '-'.
 * Spaces are represented as underscores for multi-word entries.
 */

function wikiPageName(word) {
  let page = word
    .trim()
    .replace(/[’‘]/g, "'")
    .replaceAll('q', 'k')
    .replaceAll('Q', 'q')
    .replaceAll("'", '-')
    .replace(/\s+/g, '_');

  // FOSwiki topic names are conventionally capitalized at their first
  // alphabetic character, while leading punctuation (for example -) stays.
  page = page.replace(/^([^A-Za-z]*)([a-z])/, (_match, prefix, first) => `${prefix}${first.toUpperCase()}`);
  return page;
}

export function wikiLanguage(sourceLanguage, targetLanguage) {
  if (targetLanguage === 'de' || targetLanguage === 'en') {
    return targetLanguage;
  }
  if (sourceLanguage === 'de' || sourceLanguage === 'en') {
    return sourceLanguage;
  }
  return null;
}

export function wikiLink(entryName, sourceLanguage, targetLanguage) {
  const language = wikiLanguage(sourceLanguage, targetLanguage);
  if (!language || !entryName?.trim()) {
    return null;
  }

  const section = language === 'de' ? 'Wort' : 'Word';
  const pageName = wikiPageName(entryName);
  return `https://klingon.wiki/${section}/${encodeURIComponent(pageName)}`;
}

