import { randomInt } from 'node:crypto';

const BASE62_CHARS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function generateShortCode(length = 7): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = randomInt(0, BASE62_CHARS.length);
    code += BASE62_CHARS[randomIndex];
  }
  return code;
}
