import { LLM_MODELS, MOR_PROVIDERS, type LlmModelPrice, type MorProvider } from '../data/pricing.ts';

export type CalcTab = 'llm' | 'automation' | 'unit' | 'scraping';

export type ScrapingWorkloadType = 'site-audit' | 'contacts' | 'ecommerce' | 'jobs' | 'ssl-links';

export interface ScrapingCostInput {
    monthlyRecords: number;
    workloadType: ScrapingWorkloadType;
}

export interface ScrapingCostRow {
    id: 'http-mcp' | 'headless-proxy' | 'saas-credits';
    name: string;
    pricePer1kUsd: number;
    monthlyCostUsd: number;
    note: string;
}

export interface ScrapingCostResult {
    rows: ScrapingCostRow[];
    cheapest: ScrapingCostRow;
    savingsVsBrowserUsd: number;
    savingsVsSaasUsd: number;
    savingsPctVsSaas: number;
}

export interface LlmCalcInput {
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    cacheHitRate: number; // 0..1
    batchMode: boolean;
}

export interface LlmModelCostRow {
    model: LlmModelPrice;
    monthlyInputCost: number;
    monthlyOutputCost: number;
    monthlyTotal: number;
    yearlyTotal: number;
    costPer1kRequests: number;
    savingsVsNoDiscount: number;
}

export interface LlmCalcResult {
    rows: LlmModelCostRow[];
    cheapest: LlmModelCostRow;
    mostExpensive: LlmModelCostRow;
    maxSavingsPct: number;
    totalInputTokensM: number;
    totalOutputTokensM: number;
}

export interface AutomationRoiInput {
    workflows: number;
    opsPerWorkflowRun: number;
    hoursSavedPerMonth: number;
    hourlyRateUsd: number;
}

export interface AutomationPlatformEstimate {
    id: string;
    name: string;
    monthlyCostUsd: number;
    pricingNote: string;
    netMonthlyBenefitUsd: number;
    roiPct: number;
}

export interface AutomationRoiResult {
    totalMonthlyOps: number;
    laborValueSavedUsd: number;
    estimates: AutomationPlatformEstimate[];
    cheapestPlatform: AutomationPlatformEstimate;
}

export interface UnitEconomicsInput {
    pricePerCustomerUsd: number;
    activeCustomers: number;
    morProviderId: string;
    llmMonthlyCostUsd: number;
    fixedInfraUsd: number;
}

export interface UnitEconomicsResult {
    mor: MorProvider;
    grossMrrUsd: number;
    morFeesUsd: number;
    totalVariableCostUsd: number;
    netMonthlyProfitUsd: number;
    grossMarginPct: number;
    contributionPerCustomerUsd: number;
    breakEvenCustomers: number | null;
}

export interface ShareableCalcState {
    tab: CalcTab;
    req: number;
    inTok: number;
    outTok: number;
    cache: number;
    batch: boolean;
    wf: number;
    ops: number;
    hrs: number;
    rate: number;
    price: number;
    cust: number;
    mor: string;
    infra: number;
    wl?: ScrapingWorkloadType;
    rec?: number;
}

function round2(v: number): number {
    return Math.round(v * 100) / 100;
}

function round4(v: number): number {
    return Math.round(v * 10_000) / 10_000;
}

export function calculateLlmCosts(
    input: LlmCalcInput,
    models: LlmModelPrice[] = LLM_MODELS,
): LlmCalcResult {
    const requests = Math.max(0, input.requestsPerMonth);
    const inTokens = Math.max(0, input.avgInputTokens);
    const outTokens = Math.max(0, input.avgOutputTokens);
    const cacheRate = Math.min(1, Math.max(0, input.cacheHitRate));

    const totalInputTokensM = (requests * inTokens) / 1_000_000;
    const totalOutputTokensM = (requests * outTokens) / 1_000_000;

    const rows: LlmModelCostRow[] = models
        .map((model) => {
            const uncachedInputCost = totalInputTokensM * model.inputPer1M;
            const rawOutputCost = totalOutputTokensM * model.outputPer1M;
            const effectiveInputFactor = 1 - cacheRate + cacheRate * model.cachedInputMultiplier;
            const batchFactor = input.batchMode && model.supportsBatch50 ? 0.5 : 1;

            const monthlyInputCost = uncachedInputCost * effectiveInputFactor * batchFactor;
            const monthlyOutputCost = rawOutputCost * batchFactor;
            const monthlyTotal = monthlyInputCost + monthlyOutputCost;
            const baselineTotal = uncachedInputCost + rawOutputCost;
            const savingsVsNoDiscount = Math.max(0, baselineTotal - monthlyTotal);
            const costPer1kRequests = requests > 0 ? (monthlyTotal / requests) * 1_000 : 0;

            return {
                model,
                monthlyInputCost: round2(monthlyInputCost),
                monthlyOutputCost: round2(monthlyOutputCost),
                monthlyTotal: round2(monthlyTotal),
                yearlyTotal: round2(monthlyTotal * 12),
                costPer1kRequests: round4(costPer1kRequests),
                savingsVsNoDiscount: round2(savingsVsNoDiscount),
            };
        })
        .sort((a, b) => a.monthlyTotal - b.monthlyTotal);

    const cheapest = rows[0];
    const mostExpensive = rows[rows.length - 1];
    const maxSavingsPct =
        mostExpensive && mostExpensive.monthlyTotal > 0
            ? round2(((mostExpensive.monthlyTotal - cheapest.monthlyTotal) / mostExpensive.monthlyTotal) * 100)
            : 0;

    return {
        rows,
        cheapest,
        mostExpensive,
        maxSavingsPct,
        totalInputTokensM: round2(totalInputTokensM),
        totalOutputTokensM: round2(totalOutputTokensM),
    };
}

export function calculateAutomationRoi(input: AutomationRoiInput): AutomationRoiResult {
    const workflows = Math.max(0, Math.round(input.workflows));
    const opsPerWorkflowRun = Math.max(0, Math.round(input.opsPerWorkflowRun));
    const totalMonthlyOps = workflows * opsPerWorkflowRun;
    const laborValueSavedUsd = Math.max(0, input.hoursSavedPerMonth) * Math.max(0, input.hourlyRateUsd);

    // Self-hosted n8n scales by VPS capacity rather than per-op billing
    const n8nSelfCost = totalMonthlyOps <= 100_000 ? 6 : totalMonthlyOps <= 500_000 ? 12 : totalMonthlyOps <= 1_500_000 ? 24 : 48;
    // n8n Cloud scales by workflow executions (~$24 starter up to ~$120+ growth)
    const n8nCloudCost = totalMonthlyOps <= 25_000 ? 24 : totalMonthlyOps <= 100_000 ? 60 : Math.ceil(totalMonthlyOps / 50_000) * 35;
    // Make charges per operation (~$10.59 / 10k ops, better bulk rate at higher tiers)
    const makeCost = totalMonthlyOps === 0 ? 0 : Math.max(9, Math.ceil(totalMonthlyOps / 10_000) * 9.5);
    // Zapier charges per task (significantly higher at scale)
    const zapierCost = totalMonthlyOps === 0 ? 0 : Math.max(20, Math.ceil(totalMonthlyOps / 1_500) * 19.99);
    // Apify compute + actor usage planning estimate for data-heavy pipelines
    const apifyCost = totalMonthlyOps === 0 ? 0 : Math.max(19, Math.round((totalMonthlyOps / 100_000) * 29));

    const defs: Array<{ id: string; name: string; monthlyCostUsd: number; pricingNote: string }> = [
        {
            id: 'n8n-self',
            name: 'n8n (Self-Hosted VPS)',
            monthlyCostUsd: round2(n8nSelfCost),
            pricingNote: 'Fixed VPS cost — best margin at scale',
        },
        {
            id: 'n8n-cloud',
            name: 'n8n Cloud',
            monthlyCostUsd: round2(n8nCloudCost),
            pricingNote: 'Managed executions without server ops',
        },
        {
            id: 'apify',
            name: 'Apify (Compute Plan Est.)',
            monthlyCostUsd: round2(apifyCost),
            pricingNote: 'Optimized for scraping & MCP Actor pipelines',
        },
        {
            id: 'make',
            name: 'Make.com',
            monthlyCostUsd: round2(makeCost),
            pricingNote: 'Per-operation visual builder',
        },
        {
            id: 'zapier',
            name: 'Zapier',
            monthlyCostUsd: round2(zapierCost),
            pricingNote: 'Per-task cloud pricing (highest at volume)',
        },
    ];

    const estimates: AutomationPlatformEstimate[] = defs
        .map((d) => {
            const netMonthlyBenefitUsd = laborValueSavedUsd - d.monthlyCostUsd;
            const roiPct = d.monthlyCostUsd > 0 ? (netMonthlyBenefitUsd / d.monthlyCostUsd) * 100 : 0;
            return {
                ...d,
                netMonthlyBenefitUsd: round2(netMonthlyBenefitUsd),
                roiPct: round2(roiPct),
            };
        })
        .sort((a, b) => a.monthlyCostUsd - b.monthlyCostUsd);

    return {
        totalMonthlyOps,
        laborValueSavedUsd: round2(laborValueSavedUsd),
        estimates,
        cheapestPlatform: estimates[0],
    };
}

export function calculateUnitEconomics(
    input: UnitEconomicsInput,
    providers: MorProvider[] = MOR_PROVIDERS,
): UnitEconomicsResult {
    const mor = providers.find((p) => p.id === input.morProviderId) ?? providers[0];
    const price = Math.max(0, input.pricePerCustomerUsd);
    const customers = Math.max(0, Math.round(input.activeCustomers));
    const llmCost = Math.max(0, input.llmMonthlyCostUsd);
    const fixedInfra = Math.max(0, input.fixedInfraUsd);

    const grossMrrUsd = price * customers;
    const morFeesUsd = customers > 0 ? customers * (price * mor.percentFee + mor.fixedFeeUsd) : 0;
    const totalVariableCostUsd = morFeesUsd + llmCost;
    const netMonthlyProfitUsd = grossMrrUsd - totalVariableCostUsd - fixedInfra;
    const grossMarginPct = grossMrrUsd > 0 ? (netMonthlyProfitUsd / grossMrrUsd) * 100 : 0;

    const avgLlmPerCustomer = customers > 0 ? llmCost / customers : 0;
    const contributionPerCustomerUsd = price - (price * mor.percentFee + mor.fixedFeeUsd) - avgLlmPerCustomer;
    const breakEvenCustomers =
        contributionPerCustomerUsd > 0 ? Math.ceil(fixedInfra / contributionPerCustomerUsd) : null;

    return {
        mor,
        grossMrrUsd: round2(grossMrrUsd),
        morFeesUsd: round2(morFeesUsd),
        totalVariableCostUsd: round2(totalVariableCostUsd),
        netMonthlyProfitUsd: round2(netMonthlyProfitUsd),
        grossMarginPct: round2(grossMarginPct),
        contributionPerCustomerUsd: round2(contributionPerCustomerUsd),
        breakEvenCustomers,
    };
}

export function encodeStateToQuery(state: ShareableCalcState): string {
    const params = new URLSearchParams();
    params.set('tab', state.tab);
    params.set('req', String(state.req));
    params.set('in', String(state.inTok));
    params.set('out', String(state.outTok));
    params.set('cache', String(Math.round(state.cache * 100)));
    params.set('batch', state.batch ? '1' : '0');
    params.set('wf', String(state.wf));
    params.set('ops', String(state.ops));
    params.set('hrs', String(state.hrs));
    params.set('rate', String(state.rate));
    params.set('price', String(state.price));
    params.set('cust', String(state.cust));
    params.set('mor', state.mor);
    params.set('infra', String(state.infra));
    if (state.wl !== undefined) {
        params.set('wl', state.wl);
    }
    if (state.rec !== undefined) {
        params.set('rec', String(Math.max(0, Math.round(state.rec))));
    }
    return params.toString();
}

const VALID_WORKLOADS: ScrapingWorkloadType[] = [
    'site-audit',
    'contacts',
    'ecommerce',
    'jobs',
    'ssl-links',
];

export function decodeStateFromQuery(
    search: string,
    defaults: ShareableCalcState,
): ShareableCalcState {
    const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
    const num = (key: string, fallback: number): number => {
        const raw = params.get(key);
        if (raw === null) return fallback;
        const parsed = Number(raw);
        return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
    };
    const rawTab = params.get('tab');
    const tab: CalcTab =
        rawTab === 'llm' || rawTab === 'automation' || rawTab === 'unit' || rawTab === 'scraping'
            ? rawTab
            : defaults.tab;

    const rawCache = params.get('cache');
    const cache =
        rawCache !== null && Number.isFinite(Number(rawCache))
            ? Math.min(1, Math.max(0, Number(rawCache) / 100))
            : defaults.cache;

    const rawWl = params.get('wl');
    const wl: ScrapingWorkloadType | undefined =
        rawWl !== null && (VALID_WORKLOADS as string[]).includes(rawWl)
            ? (rawWl as ScrapingWorkloadType)
            : defaults.wl;

    const rec =
        params.get('rec') !== null
            ? num('rec', defaults.rec ?? 10_000)
            : defaults.rec;

    const decoded: ShareableCalcState = {
        tab,
        req: num('req', defaults.req),
        inTok: num('in', defaults.inTok),
        outTok: num('out', defaults.outTok),
        cache,
        batch: params.get('batch') !== null ? params.get('batch') === '1' : defaults.batch,
        wf: num('wf', defaults.wf),
        ops: num('ops', defaults.ops),
        hrs: num('hrs', defaults.hrs),
        rate: num('rate', defaults.rate),
        price: num('price', defaults.price),
        cust: num('cust', defaults.cust),
        mor: params.get('mor') || defaults.mor,
        infra: num('infra', defaults.infra),
    };

    if (wl !== undefined) decoded.wl = wl;
    if (rec !== undefined) decoded.rec = rec;

    return decoded;
}

const SCRAPING_RATE_TABLE: Record<ScrapingWorkloadType, { httpMcp: number; browserProxy: number; saasCredits: number }> = {
    'site-audit': { httpMcp: 10, browserProxy: 32, saasCredits: 55 },
    contacts: { httpMcp: 8, browserProxy: 42, saasCredits: 95 },
    ecommerce: { httpMcp: 1, browserProxy: 24, saasCredits: 35 },
    jobs: { httpMcp: 2, browserProxy: 28, saasCredits: 45 },
    'ssl-links': { httpMcp: 3, browserProxy: 24, saasCredits: 40 },
};

export function calculateScrapingCost(input: ScrapingCostInput): ScrapingCostResult {
    const records = Math.max(0, input.monthlyRecords);
    const thousands = records / 1_000;
    const rates = SCRAPING_RATE_TABLE[input.workloadType];

    const rows: ScrapingCostRow[] = [
        {
            id: 'http-mcp',
            name: 'Lightweight HTTP + MCP Actor (PPE)',
            pricePer1kUsd: rates.httpMcp,
            monthlyCostUsd: round2(thousands * rates.httpMcp),
            note: 'Pay-per-event, zero-charge-on-error',
        },
        {
            id: 'headless-proxy',
            name: 'Headless Browser + Residential Proxy',
            pricePer1kUsd: rates.browserProxy,
            monthlyCostUsd: round2(thousands * rates.browserProxy),
            note: 'Playwright compute + rotating proxy GBs',
        },
        {
            id: 'saas-credits',
            name: 'Enterprise SaaS Credits',
            pricePer1kUsd: rates.saasCredits,
            monthlyCostUsd: round2(thousands * rates.saasCredits),
            note: 'Credit packs & annual seat minimums',
        },
    ];

    const savingsVsBrowserUsd = round2(Math.max(0, rows[1].monthlyCostUsd - rows[0].monthlyCostUsd));
    const savingsVsSaasUsd = round2(Math.max(0, rows[2].monthlyCostUsd - rows[0].monthlyCostUsd));
    const savingsPctVsSaas =
        rows[2].monthlyCostUsd > 0 ? round2((savingsVsSaasUsd / rows[2].monthlyCostUsd) * 100) : 0;

    return {
        rows,
        cheapest: rows[0],
        savingsVsBrowserUsd,
        savingsVsSaasUsd,
        savingsPctVsSaas,
    };
}
