/**
 * January 2027: the paycheck calculator moves to the 2027 federal figures, while the tax return tools
 * (tips and overtime, senior, car loan interest) and the state pages stay on 2026 for the filing season.
 */
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { beforeAll, describe, expect, it } from 'vitest';
import PaycheckPage from '../pages/tools/paycheck-calculator.astro';
import SeniorPage from '../pages/tools/senior-deduction-calculator.astro';
import TipsPage from '../pages/tools/obbba-tax-calculator.astro';
import CarLoanPage from '../pages/tools/car-loan-interest-deduction-calculator.astro';
import HomePage from '../pages/index.astro';
import { calculatePaycheck } from './paycheck';
import { PAYCHECK_TAX_YEAR, RETURN_YEAR_LABEL, SITE_TAX_YEAR, STATE_RULES_NOTE } from './site';

const text = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ');

describe('which year each part of the site uses', () => {
  it('puts paychecks on 2027 and tax returns on 2026', () => {
    expect([PAYCHECK_TAX_YEAR, SITE_TAX_YEAR]).toEqual([2027, 2026]);
    expect(STATE_RULES_NOTE).toBe('Uses 2026 state rules until the state publishes 2027 figures.');
    expect(RETURN_YEAR_LABEL).toBe('For your 2026 tax return, filed in 2027.');
  });

  it('works out a 2027 paycheck by hand: $65,000 single, biweekly, no state', () => {
    const r = calculatePaycheck({
      mode: 'salary', hourlyRate: 0, hoursPerWeek: 40, overtimeHoursPerWeek: 0, annualSalary: 65_000,
      frequency: 'biweekly', filingStatus: 'single', stateCode: null,
    });
    expect(r.standardDeduction).toBe(16_600);
    expect(r.federalTax).toBeCloseTo(5_552, 6); // $1,280 + 12% × ($48,400 − $12,800)
    expect(r.netAnnual).toBeCloseTo(65_000 - 5_552 - 4_030 - 942.5, 6);
  });

  it('uses the 2027 joint figures: $120,000 married filing jointly', () => {
    const r = calculatePaycheck({
      mode: 'salary', hourlyRate: 0, hoursPerWeek: 40, overtimeHoursPerWeek: 0, annualSalary: 120_000,
      frequency: 'biweekly', filingStatus: 'mfj', stateCode: null,
    });
    expect(r.federalTax).toBeCloseTo(9_904, 6); // $86,800: $2,560 + 12% × ($86,800 − $25,600)
  });
});

describe('rendered pages', () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
  });
  const render = async (page: Parameters<AstroContainer['renderToString']>[0], path: string) =>
    text(await container.renderToString(page, { request: new Request(`https://netwagetax.com${path}`) }));

  it('titles the paycheck calculator 2027 and explains the state rules year', async () => {
    const t = await render(PaycheckPage, '/tools/paycheck-calculator/');
    expect(t).toContain('2027 paycheck calculator for hourly and salaried pay');
    expect(t).toContain('Does this calculator use 2027 state tax rates?');
    expect(t).toContain('$16,600 single, $33,200 married filing jointly, $24,925 head of household');
    expect(t).toContain('wage base of $192,300');
    expect(t).toContain('2027 paychecks · 2026 tax returns');
  });

  it.each([
    [TipsPage, '/tools/obbba-tax-calculator/'],
    [SeniorPage, '/tools/senior-deduction-calculator/'],
    [CarLoanPage, '/tools/car-loan-interest-deduction-calculator/'],
  ] as const)('labels the tax return tool %#  for the 2026 return', async (page, path) => {
    const t = await render(page, path);
    expect(t).toContain('For your 2026 tax return, filed in 2027.');
    expect(t).toMatch(/2026 (no tax on tips|senior deduction|car loan interest)/);
  });

  it('shows the 2027 figures in the home page facts', async () => {
    const t = await render(HomePage, '/');
    expect(t).toContain('Free 2027 Paycheck Calculator');
    expect(t).toContain('2027, 10% to 37%');
    expect(t).toContain('$16,600');
    expect(t).toContain('$192,300');
    expect(t).toContain('$2,095.21');
  });
});
