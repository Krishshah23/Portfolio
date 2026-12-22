/**
 * Real typography for strings that come from the shared data files: curly
 * apostrophes and quotes. Applied at render on /kitchen only, so the main site
 * keeps its own copy untouched.
 */
export function typeset(s: string) {
  return s
    .replace(/(^|[\s([{\u2014\u2013-])"/g, "$1\u201C")
    .replace(/"/g, "\u201D")
    .replace(/'/g, "\u2019");
}
