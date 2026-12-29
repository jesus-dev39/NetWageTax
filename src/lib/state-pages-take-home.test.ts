/**
 * Take-home block on the state pages (December 2026). Reference values worked out by hand:
 * 2027 federal tax, Social Security and Medicare, plus the state's 2026 income tax and payroll deductions.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { beforeAll, describe, expect, it } from 'vitest';
import StatePage from '../pages/state-taxes/[state].astro';
import { STATES, STATES_BY_CODE } from './state-tax-data';
import { neighborTakeHomeRows, payrollTable, showsJointTakeHome, takeHomeIncludes, takeHomeRows } from './state-page-content';

const text = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ');

describe('take-home figures', () => {
  it('Texas, $65,000 single: no state tax, so $65,000 − $5,552 − $4,030 − $942.50', () => {
    expect(takeHomeRows(STATES_BY_CODE.TX)[1].single.perYear).toBeCloseTo(54_475.5, 2);
  });

  it('California, $65,000: income tax $1,873.08 and SDI $845 on top (single), $518.88 and $845 (joint)', () => {
    const r = takeHomeRows(STATES_BY_CODE.CA)[1];
    expect(r.single.perYear).toBeCloseTo(65_000 - 5_552 - 4_030 - 942.5 - 1_873.08 - 845, 2);
    // Joint 2027 federal: $65,000 − $33,200 = $31,800 → $2,560 + 12% × $6,200 = $3,304.
    expect(r.mfj!.perYear).toBeCloseTo(65_000 - 3_304 - 4_030 - 942.5 - 518.88 - 845, 2);
  });

  it('shows joint columns only where the joint state tax uses the state’s own joint rules', () => {
    const joint = STATES.filter(showsJointTakeHome).map((s) => s.code).sort();
    expect(joint).toEqual(['AK', 'AZ', 'CA', 'FL', 'GA', 'MD', 'NC', 'NH', 'NV', 'NY', 'OR', 'SC', 'SD', 'TN', 'TX', 'WA', 'WV', 'WY']);
    expect(takeHomeRows(STATES_BY_CODE.OH)[0].mfj).toBeUndefined();
  });

  it('names what comes off', () => {
    expect(takeHomeIncludes(STATES_BY_CODE.TX)).toBe('federal income tax, Social Security, and Medicare');
    expect(takeHomeIncludes(STATES_BY_CODE.CA)).toBe('federal income tax, Social Security, Medicare, California income tax, and California SDI');
  });

  it('lists the payroll programs at each salary (New Jersey: UI + WF/SWF stops at $44,800)', () => {
    const nj = payrollTable(STATES_BY_CODE.NJ)!;
    const ui = nj.rows.find((r) => r.name.startsWith('UI'))!;
    expect(ui.amounts.map((a) => +a.toFixed(2))).toEqual([170, 190.4, 190.4]);
    expect(payrollTable(STATES_BY_CODE.TX)).toBeNull();
  });

  it('ranks the state and its neighbors by take-home, with the state itself in the list', () => {
    const rows = neighborTakeHomeRows(STATES_BY_CODE.CA);
    expect(rows.map((r) => r.state.code)).toEqual(['NV', 'AZ', 'CA', 'OR']);
    expect(rows.find((r) => r.isSelf)!.diff).toBe(0);
  });
});

describe('rendered state pages', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
  });
  const render = async (code: keyof typeof STATES_BY_CODE) => {
    const s = STATES_BY_CODE[code];
    return text(await container.renderToString(StatePage, { request: new Request(`https://netwagetax.com/state-taxes/${s.slug}/`), props: { s } }));
  };

  it('Texas: take-home table, no $0 example, no payroll section', async () => {
    const t = await render('TX');
    expect(t).toContain('Texas take-home pay in 2027');
    expect(t).toContain('$2,095.21');
    expect(t).not.toContain('Example: $65,000 salary');
    expect(t).not.toContain('Texas payroll deductions');
  });

  it('California: payroll section with its source, and the 2026 state rules note', async () => {
    const t = await render('CA');
    expect(t).toContain('California payroll deductions');
    expect(t).toContain('SDI 1.3% of all wages');
    expect(t).toContain('EDD: 2026 Federal and State Payroll Taxes');
    expect(t).toContain('California: uses 2026 state rules until the state publishes 2027 figures.');
  });

  it('Ohio: says why joint returns aren’t shown, and lists the neighbors with local taxes', async () => {
    const t = await render('OH');
    expect(t).toContain('Joint returns aren’t shown because our Ohio estimate uses single-filer rules');
    expect(t).toContain('Local income taxes in Ohio, Indiana, Kentucky, Michigan, and Pennsylvania aren’t included.');
  });

  it('Maryland: FAMLI from January 1, 2027', async () => {
    const t = await render('MD');
    expect(t).toContain('Maryland payroll deductions');
    expect(t).toContain('FAMLI 0.45% of wages up to $192,300');
  });

  it('doesn’t repeat a neighbor under similar states', async () => {
    const t = await render('CA');
    const similar = t.slice(t.indexOf('Similar states'), t.indexOf('All states and DC on the map'));
    for (const n of ['Nevada', 'Arizona', 'Oregon']) expect(similar).not.toContain(n);
  });
});
