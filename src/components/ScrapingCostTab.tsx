import type { ScrapingCostInput, ScrapingCostResult } from '../lib/calculators.ts';

interface ScrapingCostTabProps {
    input: ScrapingCostInput;
    result: ScrapingCostResult;
    onChange: (patch: Partial<ScrapingCostInput>) => void;
}

function fmtUsd(value: number): string {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function ScrapingCostTab({ input, result, onChange }: ScrapingCostTabProps) {
    const maxCost = Math.max(1, ...result.rows.map((r) => r.monthlyCostUsd));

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
