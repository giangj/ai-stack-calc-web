import type { AutomationRoiInput, AutomationRoiResult } from '../lib/calculators.ts';

interface AutomationRoiTabProps {
    input: AutomationRoiInput;
    result: AutomationRoiResult;
    onChange: (patch: Partial<AutomationRoiInput>) => void;
}

function fmtUsd(value: number): string {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function AutomationRoiTab({ input, result, onChange }: AutomationRoiTabProps) {
    return (
        <div className="panel-grid">
            <div className="card controls-card">
                <h2>Workflow Volume &amp; Labor</h2>
                <label className="field">
                    <span>Active Workflows</span>
                    <input
                        type="number"
                        min={0}
                        value={input.workflows}
                        onChange={(e) => onChange({ workflows: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Operations / Workflow / Month</span>
                    <input
                        type="number"
                        min={0}
                        step={500}
                        value={input.opsPerWorkflowRun}
                        onChange={(e) => onChange({ opsPerWorkflowRun: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Manual Hours Saved / Month</span>
                    <input
                        type="number"
                        min={0}
                        value={input.hoursSavedPerMonth}
                        onChange={(e) => onChange({ hoursSavedPerMonth: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Blended Hourly Rate (USD)</span>
                    <input
                        type="number"
                        min={0}
                        value={input.hourlyRateUsd}
                        onChange={(e) => onChange({ hourlyRateUsd: Number(e.target.value) || 0 })}
                    />
                </label>
            </div>

            <div className="results-stack">
                <div className="kpi-grid">
                    <div className="card kpi">
                        <span className="kpi-label">Total Monthly Ops</span>
                        <strong className="kpi-value tabular">
                            {result.totalMonthlyOps.toLocaleString('en-US')}
                        </strong>
                        <span className="kpi-sub">Across {input.workflows} workflows</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Labor Value Saved</span>
                        <strong className="kpi-value tabular">{fmtUsd(result.laborValueSavedUsd)}/mo</strong>
                        <span className="kpi-sub">{input.hoursSavedPerMonth} hrs/mo automated</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Lowest Cost Platform</span>
                        <strong className="kpi-value tabular">
                            {fmtUsd(result.cheapestPlatform.monthlyCostUsd)}/mo
                        </strong>
                        <span className="kpi-sub">{result.cheapestPlatform.name}</span>
                    </div>
                </div>

                <div className="card table-wrap">
                    <h3>Platform Cost &amp; ROI Comparison</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Platform</th>
                                <th className="num">Est. Cost / mo</th>
                                <th className="num">Net Benefit / mo</th>
                                <th className="num">ROI</th>
                                <th>Best Fit</th>
                            </tr>
                        </thead>
                        <tbody>
                            {result.estimates.map((row) => (
                                <tr key={row.id}>
                                    <td><strong>{row.name}</strong></td>
                                    <td className="num tabular">{fmtUsd(row.monthlyCostUsd)}</td>
                                    <td className={`num tabular ${row.netMonthlyBenefitUsd >= 0 ? 'good' : 'bad'}`}>
                                        {fmtUsd(row.netMonthlyBenefitUsd)}
                                    </td>
                                    <td className="num tabular">{row.roiPct.toLocaleString('en-US')}%</td>
                                    <td className="muted">{row.pricingNote}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
