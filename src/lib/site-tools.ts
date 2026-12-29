/**
 * site-tools.ts
 * The site's tools and guides: one list for the footer "Tools" group and the About page's
 * "Our tools" section, so a new tool shows up in both. `about` is the About page blurb.
 */

import { SITE_TAX_YEAR } from './site';
import { STATES } from './state-tax-data';

export interface SiteTool {
  href: string;
  /** Footer link text and About page link text. */
  label: string;
  /** About page description, after the link. */
  about: string;
}

export const SITE_TOOLS: SiteTool[] = [
  {
    href: '/tools/paycheck-calculator/',
    label: 'Paycheck calculator',
    about:
      'take-home pay per paycheck for hourly or salaried work, after federal income tax, Social Security, Medicare, and state income tax.',
  },
  {
    href: '/tools/obbba-tax-calculator/',
    label: 'Tips and overtime calculator',
    about: `the ${SITE_TAX_YEAR} federal deductions for qualified tips and overtime under the One Big Beautiful Bill Act, and what they save you in federal income tax.`,
  },
  {
    href: '/tools/senior-deduction-calculator/',
    label: 'Senior deduction calculator',
    about: 'the extra deduction for people 65 and older, after the income phase-out, and what it saves you in federal income tax.',
  },
  {
    href: '/tools/car-loan-interest-deduction-calculator/',
    label: 'Car loan interest calculator',
    about: 'the deduction for interest on a loan for a new vehicle assembled in the United States, with the requirements to check.',
  },
  {
    href: '/state-taxes/',
    label: 'Income tax by state',
    about: `${STATES.length} pages, one for every state and the District of Columbia, with its rates and a worked example.`,
  },
  {
    href: '/guides/which-states-tax-tips-and-overtime/',
    label: 'Tips and overtime by state',
    about: 'whether each state follows the federal tips and overtime deductions, with the official source for each one.',
  },
  {
    href: '/guides/w2-box-12-guide/',
    label: 'W-2 Box 12 codes',
    about: 'what each Box 12 code means, including the new codes TA, TP, and TT, and which ones change your tax return.',
  },
  {
    href: '/guides/2027-tax-brackets/',
    label: '2027 tax brackets',
    about: 'the IRS figures for tax year 2027: brackets, standard deductions, and how they compare with 2026.',
  },
];
