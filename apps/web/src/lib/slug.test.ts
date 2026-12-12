import { describe, expect, it } from 'vitest';
import { slugify } from '@maktaba/shared';

describe('slugify', () => {
  it('transliterates Arabic titles instead of dropping them', () => {
    expect(slugify('الوسام في قواعد اللغة سنة 4')).toBe('alwsam-fy-qwaad-allgha-sna-4');
  });

  it('keeps two Arabic titles from collapsing to the same numeric slug', () => {
    const first = slugify('الوسام في قواعد اللغة سنة 4');
    const second = slugify('الرياضيات سنة 4');
    expect(first).not.toBe(second);
    expect(first).not.toBe('4');
    expect(second).not.toBe('4');
  });

  it('maps Arabic-Indic digits to ASCII', () => {
    expect(slugify('كتاب ٤')).toBe('ktab-4');
  });

  it('leaves Latin text unchanged', () => {
    expect(slugify('Maths 1')).toBe('maths-1');
  });

  it('keeps a trailing dash while typing', () => {
    expect(slugify('maths-', { trim: false })).toBe('maths-');
    expect(slugify('maths-')).toBe('maths');
  });
});
