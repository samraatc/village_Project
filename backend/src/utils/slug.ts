import slugify from "slugify";

export function makeSlug(input: string): string {
  return slugify(input, { lower: true, strict: true, trim: true });
}

export function uniqueSlug(input: string, suffix = ""): string {
  const base = makeSlug(input);
  const tail = suffix || Date.now().toString(36).slice(-4);
  return `${base}-${tail}`;
}
