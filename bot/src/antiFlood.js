import { PermissionFlagsBits } from 'discord.js';

export const ANTIFLOOD_WINDOW_MS = 5_000;
export const ANTIFLOOD_MAX_CHANNELS = 3;
export const ANTIFLOOD_TIMEOUT_MS = 10 * 60 * 1_000;

export class AntiFloodDetector {
  constructor({ alertChannelId = null, now = () => Date.now(), logger = console } = {}) {
    this.alertChannelId = alertChannelId;
    this.now = now;
    this.logger = logger;
    this.entries = new Map();
    this.processing = new Set();
    this.blockedUntil = new Map();
  }

  async handleMessage(message) {
    if (!message.guild || !message.author || message.author.bot) return false;
    if (!message.channel?.isTextBased?.() || !message.member) return false;
    const member = message.member;
    if (member.permissions?.has(PermissionFlagsBits.Administrator)
      || member.permissions?.has(PermissionFlagsBits.ModerateMembers)) return false;

    const key = `${message.guild.id}:${message.author.id}`;
    const timestamp = this.now();
    if (this.processing.has(key)) return false;
    if (this.blockedUntil.has(key)) {
      if (timestamp < this.blockedUntil.get(key)) return false;
      this.blockedUntil.delete(key);
    }
    const recent = (this.entries.get(key) || [])
      .filter((entry) => timestamp - entry.timestamp < ANTIFLOOD_WINDOW_MS);
    recent.push({ timestamp, channel: message.channel });
    this.entries.set(key, recent);
    const channels = [...new Map(recent.map((entry) => [entry.channel.id, entry.channel])).values()];
    if (channels.length <= ANTIFLOOD_MAX_CHANNELS) return false;

    this.processing.add(key);
    try {
      await member.timeout(ANTIFLOOD_TIMEOUT_MS, 'Anti-Flood: mehr als 3 Text-Channels innerhalb von 5 Sekunden');
      this.blockedUntil.set(key, timestamp + ANTIFLOOD_TIMEOUT_MS);
      await this.notify(message, channels);
      return true;
    } catch (error) {
      this.logger.error('[beq] Anti-Flood-Aktion fehlgeschlagen:', error);
      return false;
    } finally {
      this.entries.delete(key);
      this.processing.delete(key);
    }
  }

  async notify(message, channels) {
    if (!this.alertChannelId) {
      this.logger.warn('[beq] Anti-Flood erkannt, aber kein ANTIFLOOD_ALERT_CHANNEL_ID konfiguriert.');
      return;
    }
    const channel = await message.guild.channels.fetch(this.alertChannelId);
    if (!channel?.isTextBased?.()) throw new Error('Anti-Flood-Benachrichtigungskanal ist nicht textbasiert.');
    await channel.send([
      '**Anti-Flood-Timeout**',
      `Benutzer: ${message.author.tag || message.author.username} (${message.author.id})`,
      `Zeitpunkt: <t:${Math.floor(this.now() / 1000)}:F>`,
      `Betroffene Channels (${channels.length}): ${channels.map((item) => `<#${item.id}>`).join(', ')}`,
      'Auslöser: mehr als 3 unterschiedliche Text-Channels innerhalb von 5 Sekunden',
      'Timeout: 10 Minuten',
    ].join('\n'));
  }
}
