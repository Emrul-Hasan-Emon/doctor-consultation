import { randomInt } from 'node:crypto';

/** No I, O, 0 or 1: they look alike when read aloud or off a screen. */
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ACCESS_KEY_LENGTH = 6;

export function generateAccessKey(): string {
  let key = '';
  for (let i = 0; i < ACCESS_KEY_LENGTH; i++) {
    key += ALPHABET[randomInt(ALPHABET.length)];
  }
  return key;
}

/** What a person typed, made ready to compare: no spaces, upper case. */
export const cleanAccessKey = (text: string) =>
  text.replace(/[\s-]/g, '').toUpperCase();

export const isAccessKey = (text: string) =>
  new RegExp(`^[${ALPHABET}]{${ACCESS_KEY_LENGTH}}$`).test(text);
