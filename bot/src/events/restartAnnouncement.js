/** Send a best-effort notification after the bot process has started. */
export async function announceRestart(client, restartChannelId) {
  if (!restartChannelId) return;

  const channel = await client.channels.fetch(restartChannelId);
  if (!channel?.isTextBased?.()) {
    throw new Error(`Neustartkanal nicht gefunden oder nicht textbasiert: ${restartChannelId}`);
  }

  await channel.send('🔄 beq wurde neu gestartet. Die persönlichen Einstellungen müssen gegebenenfalls erneut gesetzt werden.');
}
