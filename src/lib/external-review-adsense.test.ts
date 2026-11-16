/**
 * External review before reapplying to AdSense (branch fix/external-review-adsense):
 * one tool list for the footer and /about/, the privacy policy names the only third party,
 * tax-agency sources for the no-income-tax states, and the exact MFS wording.
 */
import { existsSync, readFileSync } from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer } from '@astrojs/react/container-renderer';
import { beforeAll, describe, expect, it } from 'vitest';
import About from '../pages/about.astro';
import Privacy from '../pages/privacy.astro';
import { SITE_TOOLS } from './site-tools';
import { SENIOR_MFS_NOTE } from './senior-deduction';
import { TIPS_OVERTIME_RULES } from './state-tips-overtime';

const toText = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;|&#x27;/g, '’').replace(/\s+/g, ' ');

let about = '';
let privacy = '';
beforeAll(async () => {
  const container = await AstroContainer.create({ renderers: await loadRenderers([getContainerRenderer()]) });
  about = await container.renderToString(About, { request: new Request('https://netwagetax.com/about/') });
  privacy = await container.renderToString(Privacy, { request: new Request('https://netwagetax.com/privacy/') });
});

describe('site tools list', () => {
  it('has the 8 tools and guides, each with a page', () => {
    expect(SITE_TOOLS).toHaveLength(8);
    for (const { href } of SITE_TOOLS) {
      const base = `src/pages${href.replace(/\/$/, '')}`;
      expect(existsSync(`${base}.astro`) || existsSync(`${base}/index.astro`), href).toBe(true);
    }
  });

  it('lists every tool in the /about/ "Our tools" section and in the footer', () => {
    const section = about.slice(about.indexOf('id="tools"'), about.indexOf('id="principles"'));
    const footer = about.slice(about.indexOf('<footer'));
    for (const { href, label } of SITE_TOOLS) {
      expect(section).toContain(`href="${href}"`);
      expect(section).toContain(label);
      expect(footer).toContain(`href="${href}"`);
    }
  });
});

describe('privacy policy', () => {
  it('says there is no analytics and names AdSense as the only third-party script', () => {
    const text = toText(privacy);
    expect(text).not.toMatch(/may use (privacy-respecting )?analytics/i);
    expect(text).toContain('doesn’t use any analytics service');
    expect(text).toContain('The only third-party code the Site loads is the Google AdSense script');
  });

  it('BaseLayout loads no third-party script other than AdSense', () => {
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    const external = [...layout.matchAll(/src=\{?[`'"](https?:\/\/[^/`'"]+)/g)].map((m) => m[1]);
    expect(external).toEqual(['https://pagead2.googlesyndication.com']);
  });
});

describe('tips and overtime sources', () => {
  it('cites the tax agency for Wyoming and Alaska', () => {
    expect(TIPS_OVERTIME_RULES.WY.sources.map((s) => new URL(s.url).host)).toEqual(['revenue.wyo.gov']);
    expect(TIPS_OVERTIME_RULES.AK.sources.map((s) => new URL(s.url).host)).toEqual(['www.tax.alaska.gov']);
  });

  it('cites the March 2026 FTB analysis and the April 2026 Assembly analysis of AB 1550', () => {
    const urls = TIPS_OVERTIME_RULES.CA.sources.map((s) => s.url);
    expect(urls).toContain('https://www.ftb.ca.gov/tax-pros/law/legislation/2025-2026/AB1550-031626.pdf');
    expect(urls).toContain('https://arev.assembly.ca.gov/media/986');
  });
});

describe('married filing separately wording', () => {
  it('uses the exact sentence', () => {
    expect(SENIOR_MFS_NOTE).toBe('Married couples must file jointly to claim the deduction; married filing separately can’t claim it.');
  });
});
