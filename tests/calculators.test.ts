import { describe, expect, it } from 'vitest';
import aiCatalog from '../public/.well-known/ai-catalog.json';
import atsJobsCard from '../public/.well-known/mcp/apify-ats-jobs-scraper.json';
import b2bContactsCard from '../public/.well-known/mcp/apify-b2b-contact-enricher.json';
import siteIntelCard from '../public/.well-known/mcp/apify-mcp-site-intel.json';
import shopifyWooCard from '../public/.well-known/mcp/apify-shopify-woo-scraper.json';
import sslLinksCard from '../public/.well-known/mcp/apify-ssl-broken-link-auditor.json';
import { AFFILIATE_PARTNERS, COMPANION_MICRO_TOOLS } from '../src/config/affiliates.ts';
import {
    calculateAutomationRoi,
    calculateLlmCosts,
    calculateScrapingCost,
    calculateUnitEconomics,
    decodeStateFromQuery,
    encodeStateToQuery,
    type ShareableCalcState,
} from '../src/lib/calculators.ts';

describe('calculateLlmCosts', () => {
    it('applies prompt caching and batch discounts accurately and sorts ascending', () => {
        const base = calculateLlmCosts({
            requestsPerMonth: 100_000,
            avgInputTokens: 1_000,
            avgOutputTokens: 500,
            cacheHitRate: 0,
            batchMode: false,
        });
        const discounted = calculateLlmCosts({
            requestsPerMonth: 100_000,
            avgInputTokens: 1_000,
            avgOutputTokens: 500,
            cacheHitRate: 0.5,
            batchMode: true,
        });

        expect(base.rows[0].monthlyTotal).toBeLessThanOrEqual(base.rows[base.rows.length - 1].monthlyTotal);
        expect(discounted.cheapest.monthlyTotal).toBeLessThan(base.cheapest.monthlyTotal);
        expect(discounted.cheapest.savingsVsNoDiscount).toBeGreaterThan(0);
    });

    it('handles zero workload gracefully without NaN', () => {
        const zero = calculateLlmCosts({
            requestsPerMonth: 0,
            avgInputTokens: 1000,
            avgOutputTokens: 500,
            cacheHitRate: 0.2,
            batchMode: false,
        });
        expect(zero.cheapest.monthlyTotal).toBe(0);
        expect(zero.cheapest.costPer1kRequests).toBe(0);
        expect(Number.isNaN(zero.maxSavingsPct)).toBe(false);
    });
});

describe('calculateAutomationRoi', () => {
    it('shows self-hosted n8n beating cloud per-op tools at high volume with positive ROI', () => {
        const res = calculateAutomationRoi({
            workflows: 50,
            opsPerWorkflowRun: 5_000,
            hoursSavedPerMonth: 100,
            hourlyRateUsd: 30,
        });
        expect(res.totalMonthlyOps).toBe(250_000);
        expect(res.cheapestPlatform.id).toBe('n8n-self');
        expect(res.laborValueSavedUsd).toBe(3_000);
        expect(res.cheapestPlatform.netMonthlyBenefitUsd).toBeGreaterThan(2_900);
    });
});

describe('calculateUnitEconomics', () => {
    it('computes Polar.sh fees, net profit, margin, and break-even customers', () => {
        const res = calculateUnitEconomics({
            pricePerCustomerUsd: 20,
            activeCustomers: 100,
            morProviderId: 'polar',
            llmMonthlyCostUsd: 100,
            fixedInfraUsd: 50,
        });
        // Gross MRR = 2000; Polar fees = 100 * (20 * 0.05 + 0.5) = 150; LLM = 100; fixed = 50 => Net = 1700
        expect(res.grossMrrUsd).toBe(2_000);
        expect(res.morFeesUsd).toBe(150);
        expect(res.netMonthlyProfitUsd).toBe(1_700);
        expect(res.grossMarginPct).toBe(85);
        expect(res.breakEvenCustomers).toBe(3);
    });

    it('matches Gumroad higher fee tier', () => {
        const polar = calculateUnitEconomics({
            pricePerCustomerUsd: 20,
            activeCustomers: 50,
            morProviderId: 'polar',
            llmMonthlyCostUsd: 0,
            fixedInfraUsd: 0,
        });
        const gumroad = calculateUnitEconomics({
            pricePerCustomerUsd: 20,
            activeCustomers: 50,
            morProviderId: 'gumroad',
            llmMonthlyCostUsd: 0,
            fixedInfraUsd: 0,
        });
        expect(gumroad.morFeesUsd).toBeGreaterThan(polar.morFeesUsd);
    });
});

describe('URL query state round-trip', () => {
    it('encodes and decodes calculator state cleanly', () => {
        const sample: ShareableCalcState = {
            tab: 'unit',
            req: 250_000,
            inTok: 1_500,
            outTok: 600,
            cache: 0.4,
            batch: true,
            wf: 30,
            ops: 4_000,
            hrs: 80,
            rate: 35,
            price: 29,
            cust: 120,
            mor: 'lemonsqueezy',
            infra: 65,
        };
        const qs = encodeStateToQuery(sample);
        const decoded = decodeStateFromQuery(`?${qs}`, {
            ...sample,
            tab: 'llm',
            req: 1,
            batch: false,
            mor: 'polar',
        });
        expect(decoded).toEqual(sample);
    });

    it('supports tab=scraping, wl, and rec deep-link query round-trip with safe fallback', () => {
        const base: ShareableCalcState = {
            tab: 'llm',
            req: 10,
            inTok: 100,
            outTok: 50,
            cache: 0.1,
            batch: false,
            wf: 1,
            ops: 100,
            hrs: 1,
            rate: 10,
            price: 10,
            cust: 1,
            mor: 'polar',
            infra: 0,
        };
        expect(decodeStateFromQuery('?tab=scraping', base).tab).toBe('scraping');

        const deep = decodeStateFromQuery('?tab=scraping&wl=ecommerce&rec=25000', base);
        expect(deep.tab).toBe('scraping');
        expect(deep.wl).toBe('ecommerce');
        expect(deep.rec).toBe(25_000);

        const qs = encodeStateToQuery(deep);
        expect(qs).toContain('wl=ecommerce');
        expect(qs).toContain('rec=25000');

        const badWl = decodeStateFromQuery('?tab=scraping&wl=invalid', { ...base, wl: 'contacts', rec: 10_000 });
        expect(badWl.wl).toBe('contacts');
        expect(badWl.rec).toBe(10_000);
    });
});

describe('calculateScrapingCost', () => {
    it('benchmarks HTTP+MCP PPE Actors cheaper than browser+proxy and SaaS credits', () => {
        const res = calculateScrapingCost({ monthlyRecords: 10_000, workloadType: 'contacts' });
        expect(res.cheapest.id).toBe('http-mcp');
        expect(res.cheapest.monthlyCostUsd).toBe(80);
        expect(res.savingsVsBrowserUsd).toBe(340);
        expect(res.savingsVsSaasUsd).toBe(870);
        expect(res.savingsPctVsSaas).toBe(91.58);
    });
});

describe('AFFILIATE_PARTNERS revenue guard', () => {
    it('keeps only verified https Apify referral links active and excludes placeholders', () => {
        const active = AFFILIATE_PARTNERS.filter((p) => !p.isPlaceholder);
        const placeholders = AFFILIATE_PARTNERS.filter((p) => p.isPlaceholder);

        expect(active.length).toBeGreaterThanOrEqual(6);
        for (const partner of active) {
            expect(partner.url.startsWith('https://')).toBe(true);
            expect(partner.url.includes('fpr=x69q1l')).toBe(true);
        }
        for (const placeholder of placeholders) {
            expect(active.some((p) => p.id === placeholder.id)).toBe(false);
        }
    });

    it('links all 3 standalone Hub & Spoke companion micro-tools', () => {
        expect(COMPANION_MICRO_TOOLS.length).toBe(3);
        for (const tool of COMPANION_MICRO_TOOLS) {
            expect(tool.url.startsWith('https://giangj.github.io/')).toBe(true);
        }
    });
});

describe('.well-known/ai-catalog.json manifest', () => {
    it('publishes valid ARD entries and MCP server cards for all 5 live Actors', () => {
        const cards = {
            'apify-mcp-site-intel': siteIntelCard,
            'apify-b2b-contact-enricher': b2bContactsCard,
            'apify-shopify-woo-scraper': shopifyWooCard,
            'apify-ats-jobs-scraper': atsJobsCard,
            'apify-ssl-broken-link-auditor': sslLinksCard,
        };

        expect(aiCatalog.specVersion).toBe('1.0');
        expect(aiCatalog.entries).toHaveLength(5);

        for (const entry of aiCatalog.entries) {
            expect(entry.type).toBe('application/mcp-server-card+json');
            expect(entry.representativeQueries.length).toBeGreaterThanOrEqual(2);
            const slug = entry.identifier.split(':').pop() as keyof typeof cards;
            const card = cards[slug];
            expect(card).toBeDefined();
            expect(entry.url).toBe(`https://giangj.github.io/ai-stack-calc-web/.well-known/mcp/${slug}.json`);
            expect(card.name).toBe(`io.github.giangj/${slug}`);
            expect(card.license).toBe('MIT');
            expect(card.websiteUrl.startsWith('https://giangj.github.io/ai-stack-calc-web/?tab=scraping&wl=')).toBe(true);
            expect(card.repository).toEqual({
                url: `https://github.com/giangj/${slug}`,
                source: 'github',
            });
            expect(card.remotes[0].type).toBe('streamable-http');
            expect(card.remotes[0].url).toBe(`https://mcp.apify.com/?tools=maroon_jumpstart/${slug}`);
            expect(card._meta['com.pulsemcp/remotes'][0]).toEqual({
                url: `https://mcp.apify.com/?tools=maroon_jumpstart/${slug}`,
                authentication: 'api_key',
                cost: 'free_tier',
            });
            expect(card.tools.length).toBeGreaterThanOrEqual(3);
        }
    });
});
