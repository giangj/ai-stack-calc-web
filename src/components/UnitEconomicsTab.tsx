import { MOR_PROVIDERS } from '../data/pricing.ts';
import type { UnitEconomicsInput, UnitEconomicsResult } from '../lib/calculators.ts';

interface UnitEconomicsTabProps {
    input: UnitEconomicsInput;
    result: UnitEconomicsResult;
    onChange: (patch: Partial<UnitEconomicsInput>) => void;
}

function fmtUsd(value: number): string {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function UnitEconomicsTab({ input, result, onChange }: UnitEconomicsTabProps) {
    return (
        <div className="panel-grid">
            <div className="card controls-card">
                <h2>Micro-SaaS Economics</h2>
                <label className="field">
                    <span>Price / Customer / Month (USD)</span>
                    <input
                        type="number"
                        min={0}
                        value={input.pricePerCustomerUsd}
                        onChange={(e) => onChange({ pricePerCustomerUsd: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Active Paying Customers</span>
                    <input
                        type="number"
                        min={0}
                        value={input.activeCustomers}
                        onChange={(e) => onChange({ activeCustomers: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Merchant of Record (Tax &amp; Payouts)</span>
                    <select
                        value={input.morProviderId}
                        onChange={(e) => onChange({ morProviderId: e.target.value })}
                    >
                        {MOR_PROVIDERS.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.name} ({(p.percentFee * 100).toFixed(0)}% + ${p.fixedFeeUsd.toFixed(2)})
                            </option>
                        ))}
                    </select>
                </label>

                <label className="field">
                    <span>Monthly LLM / API Cost (USD)</span>
                    <input
                        type="number"
                        min={0}
                        step={5}
                        value={input.llmMonthlyCostUsd}
                        onChange={(e) => onChange({ llmMonthlyCostUsd: Number(e.target.value) || 0 })}
                    />
                </label>

                <label className="field">
                    <span>Fixed Infra / VPS / Domain (USD/mo)</span>
                    <input
                        type="number"
                        min={0}
                        step={5}
                        value={input.fixedInfraUsd}
                        onChange={(e) => onChange({ fixedInfraUsd: Number(e.target.value) || 0 })}
                    />
                </label>
            </div>

            <div className="results-stack">
                <div className="kpi-grid">
                    <div className="card kpi">
                        <span className="kpi-label">Gross MRR</span>
                        <strong className="kpi-value tabular">{fmtUsd(result.grossMrrUsd)}</strong>
                        <span className="kpi-sub">{input.activeCustomers} paying customers</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Net Monthly Profit</span>
                        <strong className={`kpi-value tabular ${result.netMonthlyProfitUsd >= 0 ? 'good' : 'bad'}`}>
                            {fmtUsd(result.netMonthlyProfitUsd)}
                        </strong>
                        <span className="kpi-sub">Margin: {result.grossMarginPct}%</span>
                    </div>
                    <div className="card kpi">
                        <span className="kpi-label">Break-even Customers</span>
                        <strong className="kpi-value tabular">
                            {result.breakEvenCustomers === null ? 'N/A' : result.breakEvenCustomers}
                        </strong>
                        <span className="kpi-sub">
                            {fmtUsd(result.contributionPerCustomerUsd)} contrib. / user
                        </span>
                    </div>
                </div>

                <div className="card table-wrap">
                    <h3>Monthly P&amp;L Breakdown</h3>
                    <table>
                        <tbody>
                            <tr>
                                <td>Gross Monthly Recurring Revenue</td>
                                <td className="num tabular"><strong>{fmtUsd(result.grossMrrUsd)}</strong></td>
                            </tr>
                            <tr>
                                <td>{result.mor.name} Transaction Fees</td>
                                <td className="num tabular bad">-{fmtUsd(result.morFeesUsd)}</td>
                            </tr>
                            <tr>
                                <td>LLM / API Variable Cost</td>
                                <td className="num tabular bad">-{fmtUsd(input.llmMonthlyCostUsd)}</td>
                            </tr>
                            <tr>
                                <td>Fixed Infrastructure (VPS, DB, Domain)</td>
                                <td className="num tabular bad">-{fmtUsd(input.fixedInfraUsd)}</td>
                            </tr>
                            <tr>
                                <td><strong>Estimated Net Monthly Profit</strong></td>
                                <td className={`num tabular ${result.netMonthlyProfitUsd >= 0 ? 'good' : 'bad'}`}>
                                    <strong>{fmtUsd(result.netMonthlyProfitUsd)}</strong>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <p className="muted note-line">Payout note: {result.mor.payoutNote}</p>
                </div>
            </div>
        </div>
    );
}
