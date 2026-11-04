/** Post dates are authored as ISO strings so they sort as text and read unambiguously. */

const FORMAT = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric" });

/**
 * A bare year ("2020") is a date known only to the year, and prints as itself.
 *
 * It has to be caught before `new Date`: Chrome parses "2020T12:00:00Z" as January 1st,
 * where Node rejects it, so a check run in Node passed while the live site claimed a day
 * nobody knows. Matching the shape is the only test that agrees across engines.
 */
export function formatDate(iso: string): string {
  if (/^\d{4}$/.test(iso)) return iso;
  const date = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? iso : FORMAT.format(date);
}

/** The year a post is filed under, for listings that show a year rather than a day. */
export function yearOf(iso: string): string {
  return iso.slice(0, 4);
}

/** Newest first, the order a blog is read in. */
export function byNewest(a: { date: string }, b: { date: string }): number {
  return b.date.localeCompare(a.date);
}
