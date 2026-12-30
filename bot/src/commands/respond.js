import { MessageFlags } from 'discord.js';

/**
 * Send a standalone bot message.
 *
 * This is intentionally not a reply: edited source messages must not alter
 * the context preview of earlier translation results.
 */
export function sendStandalone(message, content) {
  return message.channel.send({
    content,
    // Translation results may contain external wiki links. Suppress previews
    // and notifications globally: beq replies remain visible in the channel,
    // but routine lookups do not interrupt members with a sound or push alert.
    flags: MessageFlags.SuppressEmbeds | MessageFlags.SuppressNotifications,
  });
}
