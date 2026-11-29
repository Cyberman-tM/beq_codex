import { randomLine, randomReaction } from '../personality.js';
import { sendStandalone } from './respond.js';

export const leratCommand = {
  name: "le'rat",
  async execute(message) {
    await sendStandalone(message, randomReaction('le\'rat') || 'Qo\'! pongwIj \'oHbe\'!');
  },
};

export const tlhInganCommand = {
  name: 'tlhingan',
  async execute(message) {
    await sendStandalone(message, randomLine('tlhIngan') || 'maH!');
  },
};

