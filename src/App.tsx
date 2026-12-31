import { useEffect, useMemo, useState } from 'react';
import { AffiliateStrip } from './components/AffiliateStrip.tsx';
import { AutomationRoiTab } from './components/AutomationRoiTab.tsx';
import { LlmCostTab } from './components/LlmCostTab.tsx';
import { ScrapingCostTab } from './components/ScrapingCostTab.tsx';
import { UnitEconomicsTab } from './components/UnitEconomicsTab.tsx';
import { COMPANION_MICRO_TOOLS } from './config/affiliates.ts';
import { PRICING_UPDATED_AT, SCENARIO_PRESETS } from './data/pricing.ts';
import {
    calculateAutomationRoi,
    calculateLlmCosts,
    calculateScrapingCost,
    calculateUnitEconomics,
    decodeStateFromQuery,
    encodeStateToQuery,
    type CalcTab,
    type ScrapingCostInput,
    type ShareableCalcState,
} from './lib/calculators.ts';

const DEFAULT_STATE: ShareableCalcState = {
    tab: 'llm',
    req: SCENARIO_PRESETS[0].requestsPerMonth,
    inTok: SCENARIO_PRESETS[0].avgInputTokens,
    outTok: SCENARIO_PRESETS[0].avgOutputTokens,
    cache: SCENARIO_PRESETS[0].cacheHitRate,
    batch: SCENARIO_PRESETS[0].batchMode,
    wf: SCENARIO_PRESETS[0].workflows,
    ops: SCENARIO_PRESETS[0].opsPerWorkflowRun,
    hrs: SCENARIO_PRESETS[0].hoursSavedPerMonth,
    rate: SCENARIO_PRESETS[0].hourlyRateUsd,
    price: SCENARIO_PRESETS[0].pricePerCustomerUsd,
    cust: SCENARIO_PRESETS[0].activeCustomers,
    mor: 'polar',
    infra: SCENARIO_PRESETS[0].fixedInfraUsd,
    wl: 'contacts',
    rec: 10_000,
};

export function App() {
    const [state, setState] = useState<ShareableCalcState>(() =>
        decodeStateFromQuery(window.location.search, DEFAULT_STATE),
    );
    const [customLlmOverride, setCustomLlmOverride] = useState<number | null>(null);
    const [dark, setDark] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    }, [dark]);

    const llmResult = useMemo(
        () =>
            calculateLlmCosts({
                requestsPerMonth: state.req,
                avgInputTokens: state.inTok,
                avgOutputTokens: state.outTok,
                cacheHitRate: state.cache,
                batchMode: state.batch,
            }),
        [state.req, state.inTok, state.outTok, state.cache, state.batch],
    );

    const automationResult = useMemo(
        () =>
            calculateAutomationRoi({
                workflows: state.wf,
                opsPerWorkflowRun: state.ops,
                hoursSavedPerMonth: state.hrs,
                hourlyRateUsd: state.rate,
            }),
        [state.wf, state.ops, state.hrs, state.rate],
    );

    const scrapingInput: ScrapingCostInput = useMemo(
        () => ({
            workloadType: state.wl ?? 'contacts',
            monthlyRecords: state.rec ?? 10_000,
        }),
        [state.wl, state.rec],
    );

    const scrapingResult = useMemo(
        () => calculateScrapingCost(scrapingInput),
        [scrapingInput],
    );

    const effectiveLlmCost = customLlmOverride ?? llmResult.cheapest.monthlyTotal;

    const unitResult = useMemo(
        () =>
            calculateUnitEconomics({
                pricePerCustomerUsd: state.price,
                activeCustomers: state.cust,
                morProviderId: state.mor,
                llmMonthlyCostUsd: effectiveLlmCost,
                fixedInfraUsd: state.infra,
            }),
        [state.price, state.cust, state.mor, effectiveLlmCost, state.infra],
    );

    const applyPreset = (presetId: string) => {
        const p = SCENARIO_PRESETS.find((x) => x.id === presetId);
        if (!p) return;
        setCustomLlmOverride(null);
        setState((prev) => ({
            ...prev,
            req: p.requestsPerMonth,
            inTok: p.avgInputTokens,
            outTok: p.avgOutputTokens,
            cache: p.cacheHitRate,
            batch: p.batchMode,
            wf: p.workflows,
            ops: p.opsPerWorkflowRun,
            hrs: p.hoursSavedPerMonth,
            rate: p.hourlyRateUsd,
            price: p.pricePerCustomerUsd,
            cust: p.activeCustomers,
            infra: p.fixedInfraUsd,
        }));
    };

    const copyShareUrl = async () => {
        const qs = encodeStateToQuery(state);
        const url = `${window.location.origin}${window.location.pathname}?${qs}`;
        window.history.replaceState(null, '', `?${qs}`);
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        }
    };

    const setTab = (tab: CalcTab) => setState((prev) => ({ ...prev, tab }));

    return (
        <div className="shell">
            <header className="hero">
                <div>
                    <span className="pill">FinOps Reference · Updated {PRICING_UPDATED_AT}</span>
                    <h1>AI Stack Cost &amp; Automation ROI Calculator</h1>
                    <p className="subtitle">
                        Compare LLM token pricing with caching &amp; batch discounts, benchmark n8n vs Make vs Zapier vs Apify, and model Micro-SaaS margin after Merchant of Record fees
                    </p>
                </div>
                <div className="header-actions">
                    <button type="button" className="btn-secondary" onClick={copyShareUrl}>
                        {copied ? 'Link copied' : 'Copy share link'}
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setDark((d) => !d)}>
                        {dark ? 'Light' : 'Dark'}
                    </button>
                </div>
            </header>

            <section className="preset-bar" aria-label="Scenario presets">
                <span className="muted preset-label">Quick presets</span>
                {SCENARIO_PRESETS.map((preset) => (
                    <button
                        key={preset.id}
                        type="button"
                        className="preset-btn"
                        onClick={() => applyPreset(preset.id)}
                        title={preset.description}
                    >
                        {preset.label}
                    </button>
                ))}
            </section>

            <nav className="tabs" role="tablist" aria-label="Calculator modules">
                <button
                    type="button"
                    role="tab"
                    aria-selected={state.tab === 'llm'}
                    className={state.tab === 'llm' ? 'tab active' : 'tab'}
                    onClick={() => setTab('llm')}
                >
                    1. LLM API Cost
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={state.tab === 'automation'}
                    className={state.tab === 'automation' ? 'tab active' : 'tab'}
                    onClick={() => setTab('automation')}
                >
                    2. Automation ROI
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={state.tab === 'unit'}
                    className={state.tab === 'unit' ? 'tab active' : 'tab'}
                    onClick={() => setTab('unit')}
                >
                    3. Unit Economics &amp; MoR
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={state.tab === 'scraping'}
                    className={state.tab === 'scraping' ? 'tab active' : 'tab'}
                    onClick={() => setTab('scraping')}
                >
                    4. Scraping &amp; MCP Cost
                </button>
            </nav>

            <main>
                {state.tab === 'llm' && (
                    <>
                        <LlmCostTab
                            input={{
                                requestsPerMonth: state.req,
                                avgInputTokens: state.inTok,
                                avgOutputTokens: state.outTok,
                                cacheHitRate: state.cache,
                                batchMode: state.batch,
                            }}
                            result={llmResult}
                            onChange={(patch) => {
                                setCustomLlmOverride(null);
                                setState((prev) => ({
                                    ...prev,
                                    req: patch.requestsPerMonth ?? prev.req,
                                    inTok: patch.avgInputTokens ?? prev.inTok,
                                    outTok: patch.avgOutputTokens ?? prev.outTok,
                                    cache: patch.cacheHitRate ?? prev.cache,
                                    batch: patch.batchMode ?? prev.batch,
                                }));
                            }}
                            onUseCheapestInUnit={(cost) => {
                                setCustomLlmOverride(cost);
                                setTab('unit');
                            }}
                        />
                        <AffiliateStrip
                            categories={['automation', 'hosting', 'scraping']}
                            heading="Recommended stack to reduce AI overhead"
                        />
                    </>
                )}

                {state.tab === 'automation' && (
                    <>
                        <AutomationRoiTab
                            input={{
                                workflows: state.wf,
                                opsPerWorkflowRun: state.ops,
                                hoursSavedPerMonth: state.hrs,
                                hourlyRateUsd: state.rate,
                            }}
                            result={automationResult}
                            onChange={(patch) =>
                                setState((prev) => ({
                                    ...prev,
                                    wf: patch.workflows ?? prev.wf,
                                    ops: patch.opsPerWorkflowRun ?? prev.ops,
                                    hrs: patch.hoursSavedPerMonth ?? prev.hrs,
                                    rate: patch.hourlyRateUsd ?? prev.rate,
                                }))
                            }
                        />
                        <AffiliateStrip
                            categories={['automation', 'hosting', 'scraping']}
                            heading="Deploy & scale your workflows"
                        />
                    </>
                )}

                {state.tab === 'unit' && (
                    <>
                        <UnitEconomicsTab
                            input={{
                                pricePerCustomerUsd: state.price,
                                activeCustomers: state.cust,
                                morProviderId: state.mor,
                                llmMonthlyCostUsd: effectiveLlmCost,
                                fixedInfraUsd: state.infra,
                            }}
                            result={unitResult}
                            onChange={(patch) => {
                                if (patch.llmMonthlyCostUsd !== undefined) {
                                    setCustomLlmOverride(patch.llmMonthlyCostUsd);
                                }
                                setState((prev) => ({
                                    ...prev,
                                    price: patch.pricePerCustomerUsd ?? prev.price,
                                    cust: patch.activeCustomers ?? prev.cust,
                                    mor: patch.morProviderId ?? prev.mor,
                                    infra: patch.fixedInfraUsd ?? prev.infra,
                                }));
                            }}
                        />
                        <AffiliateStrip
                            categories={['payments', 'hosting', 'automation', 'scraping']}
                            heading="Scale your AI data & automation stack"
                        />
                    </>
                )}

                {state.tab === 'scraping' && (
                    <>
                        <ScrapingCostTab
                            input={scrapingInput}
                            result={scrapingResult}
                            onChange={(patch) =>
                                setState((prev) => ({
                                    ...prev,
                                    wl: patch.workloadType ?? prev.wl ?? 'contacts',
                                    rec: patch.monthlyRecords ?? prev.rec ?? 10_000,
                                }))
                            }
                        />
                        <AffiliateStrip
                            categories={['scraping']}
                            heading="Production HTTP + MCP Actors (zero-charge-on-error)"
                        />
                    </>
                )}

                <section className="card affiliate-section" aria-label="Companion free developer micro-tools">
                    <div className="section-head">
                        <h3>Free Developer Micro-Tools Suite</h3>
                        <span className="pill subtle">Hub &amp; Spoke</span>
                    </div>
                    <div className="affiliate-grid">
                        {COMPANION_MICRO_TOOLS.map((tool) => (
                            <a
                                key={tool.id}
                                className="affiliate-card"
                                href={tool.url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <div className="affiliate-top">
                                    <strong>{tool.name}</strong>
                                </div>
                                <p>{tool.description}</p>
                                <span className="affiliate-cta">Open free tool &rarr;</span>
                            </a>
                        ))}
                    </div>
                </section>

                <section className="card faq-card">
                    <h2>Frequently asked questions</h2>
                    <details open>
                        <summary>How much can prompt caching and batch APIs reduce LLM costs?</summary>
                        <p>
                            Prompt caching discounts repeated system prompts and context by roughly 50%–90% depending on the provider. Asynchronous Batch APIs commonly cut both input and output prices by ~50% when real-time latency is unnecessary.
                        </p>
                    </details>
                    <details>
                        <summary>When is self-hosted n8n cheaper than Make or Zapier?</summary>
                        <p>
                            At low volume, managed tools remove maintenance. Once monthly operations cross ~25,000–50,000 ops/month, running self-hosted n8n on a predictable VPS droplet usually cuts workflow billing dramatically.
                        </p>
                    </details>
                    <details>
                        <summary>Which Merchant of Record platforms support global SaaS payouts including Vietnam?</summary>
                        <p>
                            Polar.sh, Lemon Squeezy, Paddle, and Gumroad are commonly used by independent software creators for global tax handling and cross-border payouts. Always verify current fee schedules and country eligibility directly on each provider&apos;s site.
                        </p>
                    </details>
                    <details>
                        <summary>How much cheaper are HTTP + MCP Actors compared to headless browsers or enterprise SaaS credits?</summary>
                        <p>
                            For structured public pages, Shopify/WooCommerce JSON feeds, public ATS job boards, and DNS/TLS checks, lightweight HTTP + MCP pay-per-event Actors typically cost $1 to $10 per 1,000 records—often 70% to 95% less than browser/proxy stacks or credit-based SaaS seats.
                        </p>
                    </details>
                    <details>
                        <summary>How accurate are these estimates?</summary>
                        <p>
                            All numbers run 100% locally in your browser using reference rates captured on {PRICING_UPDATED_AT}. Providers update pricing frequently, so confirm final unit prices directly before signing annual commitments.
                        </p>
                    </details>
                </section>
            </main>

            <footer className="footer muted">
                <span>100% Client-Side · Zero Tracking Cookies · MIT License</span>
                <span>
                    Strategy Lab:{' '}
                    <a
                        href="https://github.com/giangj/revenue-engine-lab"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        giangj/revenue-engine-lab
                    </a>
                </span>
            </footer>
        </div>
    );
}
