/** Human-readable name of the current bot generation. */
export const BOT_NAME = 'Codex';

/**
 * Zentrale Konfiguration des Bots.
 *
 * Umgebungsvariablen werden hier gelesen und geprüft, statt an vielen Stellen
 * direkt auf process.env zuzugreifen. Das macht die Anwendung leichter zu
 * testen und hält spätere Erweiterungen übersichtlich.
 */

export function loadConfig(env = process.env) {
  const token = env.DISCORD_TOKEN?.trim();

  if (!token) {
    throw new Error('DISCORD_TOKEN fehlt. Bitte als Heroku Config Var setzen.');
  }

  return {
    token,
    welcomeChannelId: env.WELCOME_CHANNEL_ID?.trim() || null,
    restartChannelId: env.RESTART_CHANNEL_ID?.trim() || null,
    antiFloodAlertChannelId: env.ANTIFLOOD_ALERT_CHANNEL_ID?.trim() || null,
    // Der Präfix bleibt konfigurierbar, damit Test- und Produktivinstanzen
    // bei Bedarf parallel betrieben werden können.
    commandPrefix: env.COMMAND_PREFIX?.trim() || 'x?',
  };
}
