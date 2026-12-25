import test from 'node:test';
import assert from 'node:assert/strict';
import { AntiFloodDetector, ANTIFLOOD_TIMEOUT_MS } from './antiFlood.js';

function message(user = 'u', channel = 'a', time = 0, permissions = []) {
  const member = {
    permissions: { has: (permission) => permissions.includes(permission) },
    timeout: async () => { member.timedOut = true; },
  };
  return {
    guild: { id: 'g', channels: { fetch: async () => null } },
    author: { id: user, username: user, bot: false }, member,
    channel: { id: channel, isTextBased: () => true }, time,
  };
}

test('four different channels trigger one timeout, repeated messages do not retrigger', async () => {
  let now = 0;
  const detector = new AntiFloodDetector({ now: () => now, logger: { warn() {}, error() {} } });
  const messages = ['a', 'b', 'c', 'd'].map((channel) => message('u', channel));
  for (const item of messages.slice(0, 3)) await detector.handleMessage(item);
  assert.equal(await detector.handleMessage(messages[3]), true);
  assert.equal(messages[3].member.timedOut, true);
  assert.equal(await detector.handleMessage(message('u', 'e')), false);
  assert.equal(ANTIFLOOD_TIMEOUT_MS, 600000);
});

test('same channel and different users do not reach the threshold', async () => {
  const detector = new AntiFloodDetector({ logger: { warn() {}, error() {} } });
  for (const channel of ['a', 'a', 'a']) assert.equal(await detector.handleMessage(message('u', channel)), false);
  for (const channel of ['a', 'b', 'c']) assert.equal(await detector.handleMessage(message('v', channel)), false);
});

test('messages older than the window are ignored', async () => {
  let now = 0;
  const detector = new AntiFloodDetector({ now: () => now, logger: { warn() {}, error() {} } });
  for (const channel of ['a', 'b', 'c']) await detector.handleMessage(message('u', channel));
  now = 5001;
  assert.equal(await detector.handleMessage(message('u', 'd')), false);
});
