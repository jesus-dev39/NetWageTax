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

/**
 * Tax year of the tax-return tools and the state pages: the tips and overtime, senior, and car loan
 * interest calculators estimate the 2026 return (filed January–April 2027), and the state pages describe
 * each state's 2026 rules. Move to 2027 after the filing season (MAINTENANCE.md §3.2).
 */
export const SITE_TAX_YEAR = 2026;

/**
 * Tax year of the paycheck calculator and the home page estimate: paychecks paid in 2027 use the 2027
 * federal brackets, standard deduction and Social Security wage base. State income tax and state payroll
 * deductions still use each state's 2026 rules until the states publish 2027 figures (STATE_RULES_NOTE).
 */
export const PAYCHECK_TAX_YEAR = 2027 as const;

/** Shown next to the state figures of the paycheck calculator while it is a year ahead of the state data. */
export const STATE_RULES_NOTE =
  PAYCHECK_TAX_YEAR > SITE_TAX_YEAR
    ? `Uses ${SITE_TAX_YEAR} state rules until the state publishes ${PAYCHECK_TAX_YEAR} figures.`
    : undefined;

/** Line under the tax-return tools' headings while the paycheck calculator is a year ahead. */
export const RETURN_YEAR_LABEL = `For your ${SITE_TAX_YEAR} tax return, filed in ${SITE_TAX_YEAR + 1}.`;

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
