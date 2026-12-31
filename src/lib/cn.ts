/**
 * Joins class names, skipping the empty ones. Later classes don't replace
 * earlier ones, so pass only additions, not overrides.
 */
export const cn = (...classes: (string | false | null | undefined)[]) =>
  classes.filter(Boolean).join(" ");
