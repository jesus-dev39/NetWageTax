/** Site-wide constants shared by the legal and informational pages. */

export const SITE_DOMAIN = 'netwagetax.com';

/** Public contact address. Make sure this mailbox exists before launch. */
export const CONTACT_EMAIL = 'contact@netwagetax.com';

/** Promised reply time shown on /contact/. Keep it realistic. */
export const CONTACT_RESPONSE_TIME = 'within 3 business days';

/** Date the current Privacy Policy, Terms, and Disclaimer took effect. */
export const LEGAL_EFFECTIVE_DATE = 'September 26, 2026';

/** Last change to the Privacy Policy (section 5: no analytics, AdSense is the only third party). */
export const PRIVACY_LAST_UPDATED = 'November 16, 2026';

/** Google Search Console ownership verification (HTML tag method). */
export const GOOGLE_SITE_VERIFICATION = 'wsUBDuevEMNFehs9RrqctiaYyFcYrO5Z6jmswIbCg_0';

/** Google AdSense publisher ID, used by the account meta tag, the loader script, and AdSlot units. */
export const ADSENSE_CLIENT = 'ca-pub-2086612186107816';

/** Tax year the site's calculators and state pages describe (shown in the status strip). */
export const SITE_TAX_YEAR = 2026;

/**
 * Shown in the assumptions of the senior and car loan interest calculators until the IRS publishes
 * the final 2026 Schedule 1-A and its instructions (docs/PENDING-UPDATES.md).
 */
export const SCHEDULE_1A_DRAFT_NOTICE =
  'Based on the 2026 draft Schedule 1-A; we’ll update this page when the IRS publishes the final form and instructions.';

/** "2026-09-27" → "September 27, 2026". Noon avoids the date shifting a day in time zones west of UTC. */
export function formatLongDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * A span of dates in the house style: "October 4–29, 2026", "September 27 – October 29, 2026", or a
 * single date when both are the same day.
 */
export function formatDateRange(fromIso: string, toIso: string): string {
  if (fromIso === toIso) return formatLongDate(fromIso);
  const [a, b] = [new Date(`${fromIso}T12:00:00`), new Date(`${toIso}T12:00:00`)];
  const month = (d: Date) => d.toLocaleDateString('en-US', { month: 'long' });
  if (a.getFullYear() !== b.getFullYear()) return `${formatLongDate(fromIso)} – ${formatLongDate(toIso)}`;
  if (a.getMonth() === b.getMonth()) return `${month(a)} ${a.getDate()}–${b.getDate()}, ${b.getFullYear()}`;
  return `${month(a)} ${a.getDate()} – ${month(b)} ${b.getDate()}, ${b.getFullYear()}`;
}
