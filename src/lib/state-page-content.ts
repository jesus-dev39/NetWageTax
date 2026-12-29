/**
 * state-page-content.ts
 * Copy for the /state-taxes/[state]/ pages, built only from state-tax-data.ts.
 * Every sentence depends on the state's own numbers (rates, exempt amount,
 * rankings, neighbors), so pages differ in substance, not just in the name.
 */
import { formatUSD } from '../components/CurrencyInput';
import {
  calculateStateIncomeTax,
  GRADUATED_REFERENCE_WAGE,
  STATES,
  singleRatesWarning,
  STATES_BY_CODE,
  type StateTaxInfo,
} from './state-tax-data';
import { calculatePaycheck } from './paycheck';
import { payrollRuleFor, statePayrollDeductions } from './state-payroll-deductions';
import type { TipsOvertimeTreatment } from './state-tips-overtime';
import { SENIOR_PARAMS_BY_YEAR } from './obbba-params';
import { SITE_TAX_YEAR } from './site';

export const EXAMPLE_WAGE = GRADUATED_REFERENCE_WAGE;

export const pct = (r: number) => `${+(r * 100).toFixed(2)}%`;

export const exampleTax = (s: StateTaxInfo) => calculateStateIncomeTax(EXAMPLE_WAGE, s.code);

function ordinal(n: number): string {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

/** "3rd-lowest" / "3rd-lowest (tied)"; rank 1 reads "lowest". */
function rankLabel(value: number, all: number[], direction: 'lowest' | 'highest'): string {
  const better = all.filter((v) => (direction === 'lowest' ? v < value : v > value)).length;
  const tied = all.filter((v) => v === value).length > 1;
  const place = better === 0 ? direction : `${ordinal(better + 1)}-${direction}`;
  return tied ? `${place} (tied)` : place;
}

export const STRUCTURE_NAME: Record<StateTaxInfo['structure'], string> = {
  none: 'No income tax on wages',
  flat: 'Flat tax',
  graduated: 'Progressive brackets',
};

/** Longest <title> we use; search results cut longer ones. */
export const MAX_TITLE_LENGTH = 60;

/**
 * Page <title>. The layout appends "| NetWageTax", except for states with no tax on wages: their
 * title answers the search question ("Does Texas have a state income tax?") and is returned complete,
 * shortened when needed to fit MAX_TITLE_LENGTH, so the page passes appendSiteName={false}.
 */
export function pageTitle(s: StateTaxInfo): string {
  if (s.structure === 'none') {
    const q = `Does ${s.name} Have a State Income Tax? No`;
    const candidates = [`${q} (2026 Guide) | NetWageTax`, `${q} (2026) | NetWageTax`, `${q} (2026 Guide)`, `${q} (2026)`];
    return candidates.find((c) => c.length <= MAX_TITLE_LENGTH) ?? candidates[candidates.length - 1];
  }
  if (s.structure === 'flat') return `${s.name} Income Tax 2026: ${pct(s.estimateRate)} Flat Rate & Calculator`;
  return `${s.name} Income Tax 2026: Rates, Brackets & Calculator`;
}

export function metaDescription(s: StateTaxInfo): string {
  const tax = formatUSD(exampleTax(s));
  if (s.structure === 'none') {
    const extra = NO_WAGE_TAX_EXTRA[s.code];
    return extra
      ? `No. ${s.name} doesn’t tax wages in 2026. ${extra.short} See what you still pay and estimate your take-home pay.`
      : `No. ${s.name} doesn’t tax wages in 2026. See what you still pay (federal income tax, Social Security, and Medicare) and estimate your take-home pay.`;
  }
  if (s.structure === 'flat') {
    return `${s.name} taxes wages at a flat ${pct(s.estimateRate)} in 2026. A single filer earning $65,000 owes about ${tax} in state income tax. See the math, compare neighbors, and run the calculator.`;
  }
  const [lo, hi] = s.bracketRange!;
  return `${s.name} income tax rates run from ${pct(lo)} to ${pct(hi)} in 2026. Estimated state tax on $65,000 of wages (single): about ${tax}. Compare neighbors and run the calculator.`;
}

/** States with no tax on wages that still tax (or recently taxed) some other income. */
const NO_WAGE_TAX_EXTRA: Partial<Record<StateTaxInfo['code'], { short: string }>> = {
  WA: { short: 'It taxes only long-term capital gains above a large exemption.' },
  NH: { short: 'It repealed its Interest and Dividends Tax starting in 2025.' },
};

/** "Does [State] have a state income tax?" for the FAQ (and FAQPage data) on no-wage-tax pages. Plain text. */
export function noIncomeTaxFaq(s: StateTaxInfo): { question: string; answer: string[] } | undefined {
  if (s.structure !== 'none') return undefined;
  return {
    question: `Does ${s.name} have a state income tax?`,
    answer: [
      // Some notes open with "No tax on wages.", which the first sentence already says.
      `No. ${s.name} doesn’t tax wages, so no state income tax is withheld from your paycheck in 2026. ${s.note.replace(/^No tax on wages\. /, '')}`,
      `You still pay federal income tax, Social Security, and Medicare on your wages. The paycheck calculator with ${s.name} selected shows your take-home pay after those.`,
    ],
  };
}

/** Opening paragraph under the H1. */
export function leadParagraph(s: StateTaxInfo): string {
  const tax = exampleTax(s);
  const eff = pct(tax / EXAMPLE_WAGE);
  if (s.structure === 'none') {
    const extra = NO_WAGE_TAX_EXTRA[s.code];
    return `No, ${s.name} doesn’t have a state income tax on wages. A single filer earning ${formatUSD(EXAMPLE_WAGE)} owes ${formatUSD(0)} in ${s.name} income tax for 2026.${extra ? ` ${extra.short}` : ''}`;
  }
  if (s.structure === 'flat') {
    const base =
      s.exemptAmount > 0
        ? `after roughly ${formatUSD(s.exemptAmount)} of income that goes untaxed`
        : 'with no standard deduction or personal exemption in our model';
    return `${s.name} taxes wages at a single ${pct(s.estimateRate)} rate ${base}. A single filer earning ${formatUSD(EXAMPLE_WAGE)} owes an estimated ${formatUSD(tax)} for 2026, an effective rate of ${eff}.`;
  }
  const [lo, hi] = s.bracketRange!;
  if (s.bracketEngine) {
    return `${s.name} uses progressive brackets, with rates from ${pct(lo)} to ${pct(hi)}. For a single filer earning ${formatUSD(EXAMPLE_WAGE)}, the 2026 tax worked out bracket by bracket is ${formatUSD(tax)}, about ${eff} of wages.`;
  }
  return `${s.name} uses progressive brackets, with rates from ${pct(lo)} to ${pct(hi)}. For a single filer earning ${formatUSD(EXAMPLE_WAGE)}, our simplified 2026 estimate is ${formatUSD(tax)}, about ${eff} of wages.`;
}

/** Where the state sits nationally and within its own structure. */
export function rankingSentences(s: StateTaxInfo): string[] {
  if (s.structure === 'none') {
    const others = STATES.filter((x) => x.structure === 'none' && x.code !== s.code).map((x) => x.name);
    return [`${s.name} is one of ${others.length + 1} states with no tax on wages, along with ${listJoin(others)}.`];
  }
  const taxing = STATES.filter((x) => x.structure !== 'none');
  const out = [
    `At ${formatUSD(EXAMPLE_WAGE)} of wages, that is the ${rankLabel(exampleTax(s), taxing.map(exampleTax), 'lowest')} estimated bill of the ${taxing.length} jurisdictions (including DC) that tax wages.`,
  ];
  const peers = STATES.filter((x) => x.structure === s.structure);
  if (s.structure === 'flat') {
    out.push(`Its ${pct(s.estimateRate)} rate is the ${rankLabel(s.estimateRate, peers.map((x) => x.estimateRate), 'lowest')} of the ${peers.length} flat-tax states.`);
  } else {
    const top = s.bracketRange![1];
    out.push(`Its top rate of ${pct(top)} is the ${rankLabel(top, peers.map((x) => x.bracketRange![1]), 'highest')} among the ${peers.length} jurisdictions with progressive brackets.`);
  }
  return out;
}

export interface NeighborRow {
  state: StateTaxInfo;
  tax: number;
  /** Neighbor's estimated tax minus this state's, at the example wage. */
  diff: number;
}

export function neighborRows(s: StateTaxInfo): NeighborRow[] {
  const own = exampleTax(s);
  return s.neighbors
    .map((c) => STATES_BY_CODE[c])
    .map((state) => ({ state, tax: exampleTax(state), diff: exampleTax(state) - own }))
    .sort((a, b) => a.tax - b.tax || a.state.name.localeCompare(b.state.name));
}

export function neighborSummary(s: StateTaxInfo): string {
  const rows = neighborRows(s);
  if (rows.length === 0) {
    return `${s.name} shares no land border with another state, so there is no cross-border commute to compare.`;
  }
  const own = exampleTax(s);
  const cheaper = rows.filter((r) => r.tax < own).map((r) => r.state.name);
  const pricier = rows.filter((r) => r.tax > own).map((r) => r.state.name);
  const same = rows.filter((r) => r.tax === own).map((r) => r.state.name);
  const parts: string[] = [];
  if (s.structure === 'none') {
    if (same.length) parts.push(`${listJoin(same)} ${same.length > 1 ? 'also have' : 'also has'} no tax on wages.`);
    if (pricier.length) {
      const max = rows[rows.length - 1];
      parts.push(`Across the border in ${listJoin(pricier)}, the same ${formatUSD(EXAMPLE_WAGE)} salary would owe up to ${formatUSD(max.tax)} (${max.state.name}).`);
    }
    return parts.join(' ');
  }
  if (cheaper.length) parts.push(`Workers in ${listJoin(cheaper)} would owe less on the same salary.`);
  if (pricier.length) parts.push(`${listJoin(pricier)} would charge more.`);
  if (same.length) parts.push(`${listJoin(same)} would charge about the same.`);
  if (!cheaper.length) parts.unshift(`${s.name} has the lowest estimated bill among its neighbors.`);
  if (!pricier.length) parts.unshift(`${s.name} has the highest estimated bill among its neighbors.`);
  return parts.join(' ');
}

/** How the state treats the federal tips and overtime deduction (state-tips-overtime.ts). */
export function tipsOvertimeStatus(s: StateTaxInfo): TipsOvertimeTreatment {
  return s.tipsOvertime.treatment;
}

/**
 * What the state does with tips and overtime and what our estimate subtracts, for the state tax row
 * of the tips & overtime calculator and its exports. `stateDeduction` is the amount the estimate
 * took off (state-tips-overtime-subtraction.ts). Undefined for states with no tax on wages.
 */
export function stateTipsOvertimeNote(s: StateTaxInfo, stateDeduction = 0): string | undefined {
  const lead = stateDeduction > 0 ? `Includes your ${formatUSD(stateDeduction)} state deduction.` : '';
  let body: string;
  switch (tipsOvertimeStatus(s)) {
    case 'no-wage-tax':
      return undefined;
    case 'follows':
      body = `${s.name} follows the federal tips and overtime deduction.`;
      break;
    case 'tips-only':
      body = `${s.name} follows the federal deduction for tips only, so it taxes overtime.`;
      break;
    case 'own':
      body = s.tipsOvertime.calculatorNote ?? `${s.name} has its own break instead of the federal deduction.`;
      break;
    case 'does-not-follow':
      body = `${s.name} doesn’t follow the federal deduction, so it taxes tips and overtime.`;
      break;
    case 'unconfirmed':
      body = `${s.tipsOvertime.detail} Our estimate doesn’t subtract anything.`;
      break;
  }
  return lead ? `${lead} ${body}` : body;
}

export interface CalculatorLink {
  href: string;
  title: string;
  body: string;
}

/** Car loan interest deduction: states known not to allow it on the state return. */
const CAR_LOAN_STATE_NOTE: Partial<Record<StateTaxInfo['code'], string>> = {
  OR: 'Oregon doesn’t allow it on the state return (SB 1507, 2026).',
};

/** "Calculators for [State]" on each state page: the two state-aware calculators, then the two federal-only ones. */
export function stateCalculatorLinks(s: StateTaxInfo): CalculatorLink[] {
  const noWageTax = s.structure === 'none';
  const car = CAR_LOAN_STATE_NOTE[s.code];
  return [
    {
      href: `/tools/paycheck-calculator/?state=${s.code}#calculator`,
      title: 'Paycheck calculator',
      body: noWageTax
        ? `Take-home pay after federal income tax, Social Security, and Medicare, with ${s.name} selected: no state income tax to withhold.`
        : `Take-home pay after federal income tax, Social Security, Medicare, and ${s.name} income tax, with ${s.name} selected.`,
    },
    {
      href: `/tools/obbba-tax-calculator/?state=${s.code}#calculator`,
      title: 'Tips and overtime calculator',
      body: noWageTax
        ? `Your federal deduction for qualified tips and overtime, with ${s.name} selected. The savings are federal only, since ${s.name} doesn’t tax wages.`
        : `Your federal deduction for qualified tips and overtime, with ${s.name} selected and its state rules applied to the ${s.name} estimate.`,
    },
    {
      href: '/tools/senior-deduction-calculator/',
      title: 'Senior deduction calculator',
      body: `A federal deduction of up to ${formatUSD(SENIOR_PARAMS_BY_YEAR[SITE_TAX_YEAR].amountPerPerson)} for each person 65 or older, after the income phase-out.`,
    },
    {
      href: '/tools/car-loan-interest-deduction-calculator/',
      title: 'Car loan interest calculator',
      body: `A federal deduction for interest on a loan for a new, U.S.-assembled vehicle.${car ? ` ${car}` : ''}`,
    },
  ];
}

function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

// ---------------------------------------------------------------------------
// Take-home pay block (December 2026): figures that differ from state to state, worked out with the
// paycheck calculator, instead of text that repeats across pages.
// ---------------------------------------------------------------------------

/** Salaries in the take-home table. */
export const TAKE_HOME_WAGES = [40_000, 65_000, 100_000] as const;

/** Pay frequency of the take-home table (the paycheck calculator's default). */
export const TAKE_HOME_FREQUENCY = 'biweekly' as const;

function paycheckFor(s: StateTaxInfo, wage: number, filingStatus: 'single' | 'mfj') {
  return calculatePaycheck({
    mode: 'salary', hourlyRate: 0, hoursPerWeek: 40, overtimeHoursPerWeek: 0, annualSalary: wage,
    frequency: TAKE_HOME_FREQUENCY, filingStatus, stateCode: s.code,
  });
}

/**
 * Joint columns only where the state tax for a joint return is worked out with the state's own joint
 * rules: the bracket-engine states and the states with no tax on wages. Elsewhere the estimate uses
 * single-filer rules for every status, so a joint figure would be misleading.
 */
export function showsJointTakeHome(s: StateTaxInfo): boolean {
  return s.structure === 'none' || singleRatesWarning(s.code, 'mfj') === undefined;
}

export interface TakeHomeRow {
  wage: number;
  single: { perPaycheck: number; perYear: number };
  mfj?: { perPaycheck: number; perYear: number };
}

export function takeHomeRows(s: StateTaxInfo): TakeHomeRow[] {
  const joint = showsJointTakeHome(s);
  return TAKE_HOME_WAGES.map((wage) => {
    const single = paycheckFor(s, wage, 'single');
    const mfj = joint ? paycheckFor(s, wage, 'mfj') : undefined;
    return {
      wage,
      single: { perPaycheck: single.netPerPeriod, perYear: single.netAnnual },
      ...(mfj ? { mfj: { perPaycheck: mfj.netPerPeriod, perYear: mfj.netAnnual } } : {}),
    };
  });
}

/** What the take-home figures subtract, in words: "federal income tax, Social Security, Medicare, California income tax, and California SDI". */
export function takeHomeIncludes(s: StateTaxInfo): string {
  const items = ['federal income tax', 'Social Security', 'Medicare'];
  if (s.structure !== 'none') items.push(`${s.name} income tax`);
  const payroll = payrollRuleFor(s.code);
  if (payroll && payroll.programs.length > 0) items.push(payroll.label);
  return listJoin(items);
}

export interface PayrollTableRow {
  name: string;
  detail: string;
  amounts: number[];
}

/** The state's employee payroll deductions at each take-home salary; null when there are none. */
export function payrollTable(s: StateTaxInfo): { label: string; rows: PayrollTableRow[]; note: string } | null {
  const at = TAKE_HOME_WAGES.map((w) => statePayrollDeductions(s.code, w));
  const first = at[0];
  if (!first) return null;
  return {
    label: first.label,
    rows: first.lines.map((l, i) => ({ name: l.name, detail: l.detail, amounts: at.map((d) => d!.lines[i].amount) })),
    note: first.note,
  };
}

export interface NeighborTakeHomeRow {
  state: StateTaxInfo;
  takeHome: number;
  /** Neighbor's take-home minus this state's, single filer at the example wage. */
  diff: number;
  isSelf: boolean;
}

/** This state and its neighbors, by take-home pay at the example wage (single filer), highest first. */
export function neighborTakeHomeRows(s: StateTaxInfo): NeighborTakeHomeRow[] {
  const own = paycheckFor(s, EXAMPLE_WAGE, 'single').netAnnual;
  return [s.code, ...s.neighbors]
    .map((c) => STATES_BY_CODE[c])
    .map((state) => {
      const takeHome = state.code === s.code ? own : paycheckFor(state, EXAMPLE_WAGE, 'single').netAnnual;
      return { state, takeHome, diff: takeHome - own, isSelf: state.code === s.code };
    })
    .sort((a, b) => b.takeHome - a.takeHome || a.state.name.localeCompare(b.state.name));
}

/** Neighbors with local income taxes, for the note under the comparison. */
export function neighborsWithLocalTax(s: StateTaxInfo): StateTaxInfo[] {
  return [s.code, ...s.neighbors].map((c) => STATES_BY_CODE[c]).filter((x) => Boolean(x.localTaxNote));
}
