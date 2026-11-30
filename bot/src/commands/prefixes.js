/**
 * Der konfigurierte Kurzpräfix (normalerweise ? oder x?) gehört zur
 * Übersetzung. Der korrespondierende Vollpräfix (normalerweise ! oder x!)
 * wird für übrige Befehle verwendet.
 */
export function getCommandPrefixes(prefix = 'x?') {
  const short = prefix;
  const full = prefix.endsWith('?')
    ? `${prefix.slice(0, -1)}!`
    : prefix;
  return { short, full };
}

