import { defaultPreferences, preferenceStore } from '../preferences.js';
import { sendStandalone } from './respond.js';

function preferenceText(preferences) {
  return [
    `Zielsprache: ${preferences.language}`,
    `Kurzformat: ${preferences.short ? 'an' : 'aus'}`,
    `Anmerkungen: ${preferences.showNotes ? 'an' : 'aus'}`,
  ].join('\n');
}

/**
 * x!config — manage per-user defaults. These currently reset on restart.
 */
export const configCommand = {
  name: 'config',
  async execute(message, args, prefixes) {
    const userId = message.author.id;
    const fullPrefix = prefixes?.fullPrefix ?? 'x!';
    const action = args[0]?.toLowerCase() ?? 'show';

    if (action === 'show' || action === 'anzeigen') {
      await sendStandalone(message, `Deine beq-Einstellungen:\n${preferenceText(await preferenceStore.get(userId))}`);
      return;
    }

    if (action === 'reset' || action === 'zuruecksetzen') {
      await sendStandalone(message, `Einstellungen zurückgesetzt.\n${preferenceText(await preferenceStore.reset(userId))}`);
      return;
    }

    if (action === 'lang' || action === 'language' || action === 'sprache') {
      const language = args[1]?.toLowerCase();
      if (!['de', 'en'].includes(language)) {
        await sendStandalone(message, `Verwendung: \`${fullPrefix}config lang de|en\``);
        return;
      }
      const preferences = await preferenceStore.set(userId, { language });
      await sendStandalone(message, `Zielsprache gesetzt.\n${preferenceText(preferences)}`);
      return;
    }

    if (action === 'short' || action === 'kurz') {
      const value = args[1]?.toLowerCase();
      if (!['on', 'off', 'an', 'aus'].includes(value)) {
        await sendStandalone(message, `Verwendung: \`${fullPrefix}config kurz an|aus\``);
        return;
      }
      const preferences = await preferenceStore.set(userId, { short: value === 'on' || value === 'an' });
      await sendStandalone(message, `Kurzformat gesetzt.\n${preferenceText(preferences)}`);
      return;
    }

    if (action === 'notes' || action === 'anmerkungen' || action === 'notizen') {
      const value = args[1]?.toLowerCase();
      if (!['on', 'off', 'an', 'aus'].includes(value)) {
        await sendStandalone(message, `Verwendung: \`${fullPrefix}config notes an|aus\``);
        return;
      }
      const preferences = await preferenceStore.set(userId, { showNotes: value === 'on' || value === 'an' });
      await sendStandalone(message, `Anmerkungen ${preferences.showNotes ? 'aktiviert' : 'deaktiviert'}.\n${preferenceText(preferences)}`);
      return;
    }

    await sendStandalone(
      message,
      [
        'Verwendung:',
        `\`${fullPrefix}config lang de|en\``,
        `\`${fullPrefix}config kurz an|aus\``,
        `\`${fullPrefix}config notes an|aus\``,
        `\`${fullPrefix}config show\``,
        `\`${fullPrefix}config reset\``,
        `Standardwerte: Sprache ${defaultPreferences.language}, Kurzformat aus, Anmerkungen aus`,
      ].join('\n'),
    );
  },
};
