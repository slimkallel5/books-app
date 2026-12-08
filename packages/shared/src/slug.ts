/** The only shape `bookUpsertSchema.slug` accepts: lowercase letters, digits and dashes. */
export const SLUG_PATTERN = /^[a-z0-9-]+$/;

export const SLUG_RULE_MESSAGE = 'Use lowercase letters, digits and dashes only';

/**
 * Turn arbitrary text into a slug. With `trim: false` a trailing dash is kept so
 * a slug can be typed live (e.g. `maths-` on the way to `maths-1`).
 */
export function slugify(value: string, options: { trim?: boolean } = {}): string {
  const { trim = true } = options;
  const slug = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+/, '');
  return (trim ? slug.replace(/-+$/, '') : slug).slice(0, 120);
}
