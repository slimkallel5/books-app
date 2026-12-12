/** The only shape `bookUpsertSchema.slug` accepts: lowercase letters, digits and dashes. */
export const SLUG_PATTERN = /^[a-z0-9-]+$/;

export const SLUG_RULE_MESSAGE = 'Use lowercase letters, digits and dashes only';

// Arabic titles are common in this catalogue. Without transliteration every
// one of them collapses to the bare digits it contains (or to an empty slug),
// so two Arabic books collide on the same slug.
const ARABIC_LATIN: Record<string, string> = {
  'ء': '', 'آ': 'a', 'أ': 'a', 'إ': 'i', 'ؤ': 'w', 'ئ': 'y', 'ا': 'a', 'ٱ': 'a',
  'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'dh',
  'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z',
  'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
  'ه': 'h', 'و': 'w', 'ى': 'a', 'ي': 'y', 'ة': 'a',
  'پ': 'p', 'چ': 'ch', 'ژ': 'zh', 'گ': 'g', 'ک': 'k', 'ی': 'y', 'ہ': 'h',
  // Harakat are combining marks and carry no sound of their own.
  'ً': '', 'ٌ': '', 'ٍ': '', 'َ': '', 'ُ': '', 'ِ': '', 'ّ': '', 'ْ': '', 'ٰ': '',
};
for (let digit = 0; digit < 10; digit += 1) {
  ARABIC_LATIN[String.fromCharCode(0x0660 + digit)] = String(digit); // Arabic-Indic
  ARABIC_LATIN[String.fromCharCode(0x06f0 + digit)] = String(digit); // extended (Persian)
}

function transliterate(value: string): string {
  return Array.from(value, (char) => ARABIC_LATIN[char] ?? char).join('');
}

/**
 * Turn arbitrary text into a slug. With `trim: false` a trailing dash is kept so
 * a slug can be typed live (e.g. `maths-` on the way to `maths-1`).
 */
export function slugify(value: string, options: { trim?: boolean } = {}): string {
  const { trim = true } = options;
  const slug = transliterate(value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '');
  return (trim ? slug.replace(/-+$/, '') : slug).slice(0, 120);
}
