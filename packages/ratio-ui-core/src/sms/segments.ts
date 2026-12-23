// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

/** How an SMS is encoded: GSM 03.38 7-bit when every character allows, else UCS-2. */
export type SmsEncoding = 'GSM-7' | 'UCS-2';

/** The length of a message as an SMS, from `smsSegments`. */
export interface SmsSegments {
  encoding: SmsEncoding;
  /**
   * Units counted against the limit: septets for GSM-7 (an extension
   * character such as `€` counts 2), UTF-16 code units for UCS-2 (an emoji
   * counts 2).
   */
  characters: number;
  /** Messages the text is sent as. 0 for an empty text. */
  segments: number;
  /** Room in one segment: 160 or 70 for a single message, 153 or 67 when concatenated. */
  perSegment: number;
  /** Room left in the last segment before the text needs another one. */
  remainingInSegment: number;
}

// GSM 03.38 basic character set (the escape code itself excluded).
const GSM_BASIC = new Set(
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?' +
    '¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà',
);

// The extension table: each is sent as escape + character, two septets.
const GSM_EXTENSION = new Set('\f^{}\\[~]|€');

const LIMITS: Record<SmsEncoding, { single: number; multi: number }> = {
  'GSM-7': { single: 160, multi: 153 },
  'UCS-2': { single: 70, multi: 67 },
};

/** Units each character takes, or `undefined` when the text cannot be GSM-7. */
function gsmUnits(chars: string[]): number[] | undefined {
  const units: number[] = [];
  for (const char of chars) {
    if (GSM_BASIC.has(char)) units.push(1);
    else if (GSM_EXTENSION.has(char)) units.push(2);
    else return undefined;
  }
  return units;
}

/**
 * The encoding, length and segment count of `text` sent as an SMS.
 *
 * A text that fits one message gets 160 GSM-7 or 70 UCS-2 units; a longer
 * one is split into segments of 153 or 67, because each carries a header.
 * A character is never split across two segments (an extension pair, a
 * surrogate pair), so a segment may end with a unit unused.
 *
 * @example
 * smsSegments('Hei på deg!'); // { encoding: 'GSM-7', characters: 11, segments: 1, perSegment: 160, remainingInSegment: 149 }
 */
export function smsSegments(text: string): SmsSegments {
  const chars = Array.from(text);
  const gsm = gsmUnits(chars);
  const encoding: SmsEncoding = gsm ? 'GSM-7' : 'UCS-2';
  const units = gsm ?? chars.map((char) => char.length);
  const characters = units.reduce((sum, n) => sum + n, 0);
  const { single, multi } = LIMITS[encoding];

  if (characters <= single) {
    return {
      encoding,
      characters,
      segments: characters === 0 ? 0 : 1,
      perSegment: single,
      remainingInSegment: single - characters,
    };
  }

  let segments = 1;
  let used = 0;
  for (const n of units) {
    if (used + n > multi) {
      segments += 1;
      used = 0;
    }
    used += n;
  }
  return { encoding, characters, segments, perSegment: multi, remainingInSegment: multi - used };
}
