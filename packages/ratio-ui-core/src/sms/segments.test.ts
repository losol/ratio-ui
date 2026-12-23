// ratio-ui · design system for knowledge sharing
// SPDX-FileCopyrightText: 2026 Losol AS
// SPDX-License-Identifier: MPL-2.0

import { describe, expect, it } from 'vitest';
import { smsSegments } from './segments';

describe('smsSegments encoding', () => {
  it('is GSM-7 for plain text', () => {
    expect(smsSegments('Hello world').encoding).toBe('GSM-7');
  });

  it('keeps Norwegian and other GSM-7 letters in GSM-7', () => {
    const info = smsSegments('Æ Ø Å æ ø å é Ä Ö Ü ñ ß £ § ¿');
    expect(info.encoding).toBe('GSM-7');
    expect(info.characters).toBe(29);
  });

  it('switches to UCS-2 for an emoji', () => {
    expect(smsSegments('Takk 🙂').encoding).toBe('UCS-2');
  });

  it('switches to UCS-2 for letters outside the GSM set', () => {
    expect(smsSegments('ç').encoding).toBe('UCS-2'); // only capital Ç is GSM-7
    expect(smsSegments('Łódź').encoding).toBe('UCS-2');
    expect(smsSegments('“quoted”').encoding).toBe('UCS-2');
  });

  it('counts newlines and carriage returns as GSM-7', () => {
    expect(smsSegments('a\r\nb')).toMatchObject({ encoding: 'GSM-7', characters: 4 });
  });
});

describe('smsSegments characters', () => {
  it('counts each extension character as two', () => {
    for (const char of ['{', '}', '[', ']', '~', '\\', '^', '|', '€', '\f']) {
      expect(smsSegments(char)).toMatchObject({ encoding: 'GSM-7', characters: 2 });
    }
  });

  it('counts an emoji as two UTF-16 units', () => {
    expect(smsSegments('🙂').characters).toBe(2);
    expect(smsSegments('a🙂').characters).toBe(3);
  });

  it('counts extension characters as one each once the text is UCS-2', () => {
    expect(smsSegments('€🙂')).toMatchObject({ encoding: 'UCS-2', characters: 3 });
  });
});

describe('smsSegments segments', () => {
  it('is empty for an empty text', () => {
    expect(smsSegments('')).toEqual({
      encoding: 'GSM-7',
      characters: 0,
      segments: 0,
      perSegment: 160,
      remainingInSegment: 160,
    });
  });

  it('fits 160 GSM-7 characters in one message', () => {
    expect(smsSegments('a'.repeat(160))).toEqual({
      encoding: 'GSM-7',
      characters: 160,
      segments: 1,
      perSegment: 160,
      remainingInSegment: 0,
    });
  });

  it('splits 161 GSM-7 characters into two segments of 153', () => {
    expect(smsSegments('a'.repeat(161))).toEqual({
      encoding: 'GSM-7',
      characters: 161,
      segments: 2,
      perSegment: 153,
      remainingInSegment: 145,
    });
  });

  it('needs a third segment past 306 GSM-7 characters', () => {
    expect(smsSegments('a'.repeat(306))).toMatchObject({ segments: 2, remainingInSegment: 0 });
    expect(smsSegments('a'.repeat(307))).toMatchObject({ segments: 3, remainingInSegment: 152 });
  });

  it('fits 70 UCS-2 units in one message, then splits by 67', () => {
    const text = (n: number) => `🙂${'a'.repeat(n - 2)}`;
    expect(smsSegments(text(70))).toMatchObject({
      encoding: 'UCS-2',
      characters: 70,
      segments: 1,
      perSegment: 70,
      remainingInSegment: 0,
    });
    expect(smsSegments(text(71))).toMatchObject({
      characters: 71,
      segments: 2,
      perSegment: 67,
      remainingInSegment: 63,
    });
    expect(smsSegments(text(134))).toMatchObject({ segments: 2, remainingInSegment: 0 });
    expect(smsSegments(text(135))).toMatchObject({ segments: 3 });
  });

  it('pushes an extension character that would straddle segments into the next', () => {
    // 152 + '€' (2) does not fit 153, so the second segment starts with it.
    const info = smsSegments(`${'a'.repeat(152)}€${'a'.repeat(10)}`);
    expect(info.characters).toBe(164);
    expect(info.segments).toBe(2);
    expect(info.remainingInSegment).toBe(153 - 12);
  });

  it('pushes an emoji that would straddle segments into the next', () => {
    const info = smsSegments(`${'a'.repeat(66)}🙂${'a'.repeat(5)}`);
    expect(info.characters).toBe(73);
    expect(info.segments).toBe(2);
    expect(info.remainingInSegment).toBe(67 - 7);
  });

  it('counts a 160-character text with one extension character as two segments', () => {
    expect(smsSegments(`${'a'.repeat(159)}€`)).toMatchObject({ characters: 161, segments: 2 });
  });
});
