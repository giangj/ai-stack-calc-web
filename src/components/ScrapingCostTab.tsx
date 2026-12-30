import { useEffect, useState } from 'react';
import type { ScrapingCostInput, ScrapingCostResult, ScrapingWorkloadType } from '../lib/calculators.ts';

interface ScrapingCostTabProps {
    input: ScrapingCostInput;
    result: ScrapingCostResult;
    onChange: (patch: Partial<ScrapingCostInput>) => void;
}

interface MatchedActorMeta {
    name: string;
    actorSlug: string;
    mcpKey: string;
    url: string;
    priceSummary: string;
    tagline: string;
    mcpSummary: string;
    sampleInput: Record<string, unknown>;
}

const MATCHED_ACTORS: Record<ScrapingWorkloadType, MatchedActorMeta> = {
    contacts: {
        name: 'B2B Contact & MX Enricher',
        actorSlug: 'maroon_jumpstart~apify-b2b-contact-enricher',
        mcpKey: 'b2b-contact-enricher',
        url: 'https://apify.com/maroon_jumpstart/apify-b2b-contact-enricher?fpr=x69q1l',
        priceSummary: '$8 / 1,000 domains · +$2 optional DNS check',
        tagline: 'Multi-page email/phone/social extraction, 30+ tech & ad-pixel signals, and live MX/SPF/DMARC checks.',
        mcpSummary: '3 MCP tools: enrich_domain_contacts, verify_domain_email_dns, batch_enrich_domains',
        sampleInput: {
            urls: ['https://apify.com'],
            maxPagesPerDomain: 4,
            verifyEmailDns: true,
        },
    },
    'site-audit': {
        name: 'AI Site Intel & llms.txt Auditor',
        actorSlug: 'maroon_jumpstart~apify-mcp-site-intel',
        mcpKey: 'ai-site-intel',
        url: 'https://apify.com/maroon_jumpstart/apify-mcp-site-intel?fpr=x69q1l',
        priceSummary: '$10 / 1,000 audits · from $5 / 1,000 Markdown extracts',
        tagline: 'AI-readiness score (0–100), robots.txt AI crawler policies, clean RAG Markdown & B2B tech signals.',
        mcpSummary: '4 MCP tools: audit_ai_readiness, extract_clean_markdown, extract_b2b_signals, compare_competitors',
        sampleInput: {
            urls: ['https://apify.com'],
            mode: 'full',
        },
    },
    ecommerce: {
        name: 'Shopify & WooCommerce Scraper',
        actorSlug: 'maroon_jumpstart~apify-shopify-woo-scraper',
        mcpKey: 'shopify-woo-scraper',
        url: 'https://apify.com/maroon_jumpstart/apify-shopify-woo-scraper?fpr=x69q1l',
        priceSummary: '$1 / 1,000 products · $0.01 catalog summary',
        tagline: 'Normalized prices, compare-at discounts, SKU, variants, stock status & catalog benchmarks via JSON APIs.',
        mcpSummary: '3 MCP tools: scrape_store_products, get_store_pricing_summary, compare_store_catalogs',
        sampleInput: {
            storeUrls: ['https://www.allbirds.com'],
            maxProductsPerStore: 25,
        },
    },
    jobs: {
        name: 'ATS Jobs Scraper (Greenhouse/Lever/Ashby)',
        actorSlug: 'maroon_jumpstart~apify-ats-jobs-scraper',
        mcpKey: 'ats-jobs-scraper',
        url: 'https://apify.com/maroon_jumpstart/apify-ats-jobs-scraper?fpr=x69q1l',
        priceSummary: '$2 / 1,000 jobs · $0.005 / board scanned',
        tagline: 'Public ATS roles, departments, remote flags, salary ranges & hiring signals in 1 normalized schema.',
        mcpSummary: '3 MCP tools: scrape_ats_board, search_company_jobs, batch_scan_ats_boards',
        sampleInput: {
            boards: ['https://jobs.ashbyhq.com/linear', 'https://boards.greenhouse.io/anthropic'],
            maxJobsPerBoard: 20,
        },
    },
    'ssl-links': {
        name: 'SSL, Redirect & Broken Link Checker',
        actorSlug: 'maroon_jumpstart~apify-ssl-broken-link-auditor',
        mcpKey: 'ssl-broken-link-auditor',
        url: 'https://apify.com/maroon_jumpstart/apify-ssl-broken-link-auditor?fpr=x69q1l',
        priceSummary: '$3 / 1,000 URLs · $0.01 broken-link audit',
        tagline: 'Status codes, multi-hop redirects, TTFB, live TLS cert expiry, security headers & 4xx/5xx link checks.',
        mcpSummary: '3 MCP tools: check_url_health_ssl, audit_broken_links, batch_check_urls',
        sampleInput: {
            urls: ['https://apify.com', 'https://giangj.github.io/ai-stack-calc-web/'],
            checkSsl: true,
            checkBrokenLinks: true,
        },
    },
};

function fmtUsd(value: number): string {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function ScrapingCostTab({ input, result, onChange }: ScrapingCostTabProps) {
    const maxCost = Math.max(1, ...result.rows.map((r) => r.monthlyCostUsd));
    const matchedActor = MATCHED_ACTORS[input.workloadType];
    const [copiedKind, setCopiedKind] = useState<'curl' | 'mcp' | null>(null);

    const curlSnippet = [
        `curl -X POST "https://api.apify.com/v2/acts/${matchedActor.actorSlug}/run-sync-get-dataset-items?token=<APIFY_TOKEN>" \\`,
        `  -H "Content-Type: application/json" \\`,
        `  -d '${JSON.stringify(matchedActor.sampleInput, null, 2)}'`,
    ].join('\n');

    const mcpSnippet = JSON.stringify(
        {
            mcpServers: {
                [matchedActor.mcpKey]: {
                    url: 'https://<your-actor-standby-url>/mcp',
                },
            },
        },
        null,
        2,
    );

    useEffect(() => {
        setCopiedKind(null);
    }, [input.workloadType]);

    async function handleCopy(kind: 'curl' | 'mcp', text: string) {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedKind(kind);
            window.setTimeout(() => {
                setCopiedKind((prev) => (prev === kind ? null : prev));
            }, 2000);
        } catch {
            setCopiedKind(null);
        }
    }

    return (
        <div className="panel-grid">
            <div className="card controls-card">
                <h2>Web Data &amp; MCP Workload</h2>
                <label className="field">
                    <span>Extraction Workload</span>
                    <select
                        value={input.workloadType}
                        onChange={(e) =>
                            onChange({ workloadType: e.target.value as ScrapingCostInput['workloadType'] })
                        }
                    >
                        <option value="site-audit">AI-Readiness &amp; llms.txt Audits</option>
                        <option value="contacts">B2B Contact &amp; MX Enrichment</option>
                        <option value="ecommerce">Shopify / Woo Product Pricing</option>
                        <option value="jobs">ATS Job Board Listings</option>
                        <option value="ssl-links">SSL, Redirect &amp; Broken Link Checks</option>
                    </select>
                </label>

                <label className="field">
                    <span>Records / Domains per Month</span>
                    <input
                        type="number"
                        min={0}
                        step={1000}
                        value={input.monthlyRecords}
                        onChange={(e) => onChange({ monthlyRecords: Math.max(0, Number(e.target.value) || 0) })}
                    />
                </label>

                <p className="note-line muted">
                    Compares HTTP + MCP pay-per-event Actors against headless browser stacks and credit-based enterprise SaaS tools.
                </p>
            </div>

            <div className="results-stack">
                <div className="kpi-grid">
                    <div className="card kpi">
                        <span className="kpi-label">HTTP + MCP Actor Cost</span>
                        <strong className="kpi-value tabular">{fmtUsd(result.cheapest.monthlyCostUsd)}/mo</strong>
                        <span className="kpi-sub">
                            ${result.cheapest.pricePer1kUsd.toFixed(2)} / 1,000 records
                        </span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Saved vs Browser + Proxy</span>
                        <strong className="kpi-value tabular good">{fmtUsd(result.savingsVsBrowserUsd)}/mo</strong>
                        <span className="kpi-sub">No residential proxy overhead</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Saved vs Enterprise SaaS</span>
                        <strong className="kpi-value tabular good">{result.savingsPctVsSaas}%</strong>
                        <span className="kpi-sub">{fmtUsd(result.savingsVsSaasUsd)}/mo lower</span>
                    </div>
                </div>

                <section className="card actor-cta-card" aria-label="Matched Apify Actor">
                    <div className="actor-cta-copy">
                        <span className="pill">Zero-Charge-on-Error PPE + Standby MCP</span>
                        <h3>{matchedActor.name}</h3>
                        <p>{matchedActor.tagline}</p>
                        <p className="actor-cta-meta muted tabular">
                            Est. {fmtUsd(result.cheapest.monthlyCostUsd)}/mo for {input.monthlyRecords.toLocaleString('en-US')} records ({matchedActor.priceSummary}) · {matchedActor.mcpSummary}
                        </p>
                    </div>
                    <a
                        className="btn-primary"
                        href={matchedActor.url}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                    >
                        Run on Apify Store &rarr;
                    </a>
                </section>

                <details className="snippet-panel">
                    <summary>Quick-Run API (cURL) &amp; MCP Config</summary>
                    <div className="snippet-block">
                        <div className="snippet-head">
                            <span>Apify REST API (cURL)</span>
                            <button
                                type="button"
                                className="btn-secondary snippet-copy-btn"
                                onClick={() => void handleCopy('curl', curlSnippet)}
                            >
                                {copiedKind === 'curl' ? 'Copied!' : 'Copy cURL'}
                            </button>
                        </div>
                        <pre className="snippet-pre">{curlSnippet}</pre>
                    </div>
                    <div className="snippet-block">
                        <div className="snippet-head">
                            <span>Standby MCP Client Config (Claude / Cursor / n8n)</span>
                            <button
                                type="button"
                                className="btn-secondary snippet-copy-btn"
                                onClick={() => void handleCopy('mcp', mcpSnippet)}
                            >
                                {copiedKind === 'mcp' ? 'Copied!' : 'Copy MCP JSON'}
                            </button>
                        </div>
                        <pre className="snippet-pre">{mcpSnippet}</pre>
                    </div>
                </details>

                <div className="card">
                    <h3>Monthly Extraction Cost Benchmark</h3>
                    <div className="bar-list">
                        {result.rows.map((row) => {
                            const widthPct = Math.max(2, (row.monthlyCostUsd / maxCost) * 100);
                            const isBest = row.id === result.cheapest.id;
                            return (
                                <div key={row.id} className="bar-row">
                                    <div className="bar-meta">
                                        <span>
                                            <strong>{row.name}</strong>
                                        </span>
                                        <span className="tabular">
                                            <strong>{fmtUsd(row.monthlyCostUsd)}</strong>/mo
                                        </span>
                                    </div>
                                    <div className="bar-track">
                                        <div
                                            className={`bar-fill ${isBest ? 'bar-best' : ''}`}
                                            style={{ width: `${widthPct}%` }}
                                        />
                                    </div>
                                    <div className="bar-foot muted tabular">
                                        <span>${row.pricePer1kUsd.toFixed(2)} / 1k records</span>
                                        <span>{row.note}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
