import type { LlmCalcInput, LlmCalcResult } from '../lib/calculators.ts';

interface LlmCostTabProps {
    input: LlmCalcInput;
    result: LlmCalcResult;
    onChange: (patch: Partial<LlmCalcInput>) => void;
    onUseCheapestInUnit: (monthlyCost: number) => void;
}

function fmtUsd(value: number): string {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function LlmCostTab({ input, result, onChange, onUseCheapestInUnit }: LlmCostTabProps) {
    const maxCost = Math.max(0.01, result.mostExpensive.monthlyTotal);

    return (
        <div className="panel-grid">
            <div className="card controls-card">
                <h2>LLM API Workload</h2>
                <label className="field">
                    <span>Monthly Requests</span>
                    <input
                        type="number"
                        min={0}
                        step={1000}
                        value={input.requestsPerMonth}
                        onChange={(e) => onChange({ requestsPerMonth: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Avg. Input Tokens / Request</span>
                    <input
                        type="number"
                        min={0}
                        step={100}
                        value={input.avgInputTokens}
                        onChange={(e) => onChange({ avgInputTokens: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Avg. Output Tokens / Request</span>
                    <input
                        type="number"
                        min={0}
                        step={50}
                        value={input.avgOutputTokens}
                        onChange={(e) => onChange({ avgOutputTokens: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Prompt Cache Hit Rate ({Math.round(input.cacheHitRate * 100)}%)</span>
                    <input
                        type="range"
                        min={0}
                        max={90}
                        step={5}
                        value={Math.round(input.cacheHitRate * 100)}
                        onChange={(e) => onChange({ cacheHitRate: Number(e.target.value) / 100 })}
                    />
                </label>

                <label className="checkbox-field">
                    <input
                        type="checkbox"
                        checked={input.batchMode}
                        onChange={(e) => onChange({ batchMode: e.target.checked })}
                    />
                    <span>Use Async Batch API (50% off where supported)</span>
                </label>

                <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onUseCheapestInUnit(result.cheapest.monthlyTotal)}
                >
                    Send cheapest ({fmtUsd(result.cheapest.monthlyTotal)}/mo) to Unit Economics &rarr;
                </button>
            </div>

            <div className="results-stack">
                <div className="kpi-grid">
                    <div className="card kpi">
                        <span className="kpi-label">Cheapest Option</span>
                        <strong className="kpi-value tabular">{fmtUsd(result.cheapest.monthlyTotal)}/mo</strong>
                        <span className="kpi-sub">{result.cheapest.model.name}</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Max Savings vs Flagship</span>
                        <strong className="kpi-value tabular">{result.maxSavingsPct}%</strong>
                        <span className="kpi-sub">vs {result.mostExpensive.model.name}</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Monthly Token Volume</span>
                        <strong className="kpi-value tabular">
                            {result.totalInputTokensM}M / {result.totalOutputTokensM}M
                        </strong>
                        <span className="kpi-sub">Input / Output tokens</span>
                    </div>
                </div>

                <div className="card">
                    <h3>Monthly Cost Comparison</h3>
                    <div className="bar-list">
                        {result.rows.map((row) => {
                            const widthPct = Math.max(2, (row.monthlyTotal / maxCost) * 100);
                            const isCheapest = row.model.id === result.cheapest.model.id;
                            return (
                                <div key={row.model.id} className="bar-row">
                                    <div className="bar-meta">
                                        <span>
                                            <strong>{row.model.name}</strong>{' '}
                                            <span className="muted">({row.model.provider})</span>
                                        </span>
                                        <span className="tabular">
                                            <strong>{fmtUsd(row.monthlyTotal)}</strong>/mo
                                        </span>
                                    </div>
                                    <div className="bar-track">
                                        <div
                                            className={`bar-fill ${isCheapest ? 'bar-best' : ''}`}
                                            style={{ width: `${widthPct}%` }}
                                        />
                                    </div>
                                    <div className="bar-foot muted tabular">
                                        <span>${row.costPer1kRequests.toFixed(3)} / 1k req</span>
                                        <span>{fmtUsd(row.yearlyTotal)} / yr</span>
                                        {row.savingsVsNoDiscount > 0 && (
                                            <span className="good">Saved {fmtUsd(row.savingsVsNoDiscount)}</span>
                                        )}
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
