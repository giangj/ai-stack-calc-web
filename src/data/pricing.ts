export const PRICING_UPDATED_AT = '2026-12-28';

export interface LlmModelPrice {
    id: string;
    provider: string;
    name: string;
    tier: 'budget' | 'balanced' | 'flagship';
    inputPer1M: number; // USD per 1M input tokens
    outputPer1M: number; // USD per 1M output tokens
    cachedInputMultiplier: number; // e.g. 0.1 = 90% off cached input
    supportsBatch50: boolean;
}

export interface MorProvider {
    id: string;
    name: string;
    percentFee: number; // e.g. 0.05 = 5%
    fixedFeeUsd: number; // e.g. 0.50
    payoutNote: string;
}

export interface ScenarioPreset {
    id: string;
    label: string;
    description: string;
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    cacheHitRate: number;
    batchMode: boolean;
    workflows: number;
    opsPerWorkflowRun: number;
    hoursSavedPerMonth: number;
    hourlyRateUsd: number;
    pricePerCustomerUsd: number;
    activeCustomers: number;
    fixedInfraUsd: number;
}

/**
 * Reference API pricing (USD per 1M tokens) for planning & estimation only.
 * Always verify exact billing rates on each provider's official pricing page.
 */
export const LLM_MODELS: LlmModelPrice[] = [
    {
        id: 'gemini-flash-lite',
        provider: 'Google',
        name: 'Gemini Flash-Lite',
        tier: 'budget',
        inputPer1M: 0.10,
        outputPer1M: 0.40,
        cachedInputMultiplier: 0.25,
        supportsBatch50: true,
    },
    {
        id: 'gpt-4o-mini',
        provider: 'OpenAI',
        name: 'GPT-4o mini / Compact',
        tier: 'budget',
        inputPer1M: 0.15,
        outputPer1M: 0.60,
        cachedInputMultiplier: 0.50,
        supportsBatch50: true,
    },
    {
        id: 'deepseek-chat',
        provider: 'DeepSeek',
        name: 'DeepSeek Chat',
        tier: 'budget',
        inputPer1M: 0.27,
        outputPer1M: 1.10,
        cachedInputMultiplier: 0.26,
        supportsBatch50: false,
    },
    {
        id: 'gemini-flash',
        provider: 'Google',
        name: 'Gemini Flash',
        tier: 'balanced',
        inputPer1M: 0.30,
        outputPer1M: 2.50,
        cachedInputMultiplier: 0.25,
        supportsBatch50: true,
    },
    {
        id: 'groq-llama-70b',
        provider: 'Groq',
        name: 'Llama 3.3 70B (Fast)',
        tier: 'balanced',
        inputPer1M: 0.59,
        outputPer1M: 0.79,
        cachedInputMultiplier: 1.0,
        supportsBatch50: false,
    },
    {
        id: 'claude-haiku',
        provider: 'Anthropic',
        name: 'Claude Haiku',
        tier: 'budget',
        inputPer1M: 0.80,
        outputPer1M: 4.00,
        cachedInputMultiplier: 0.10,
        supportsBatch50: true,
    },
    {
        id: 'gpt-4o',
        provider: 'OpenAI',
        name: 'GPT-4o / Flagship',
        tier: 'flagship',
        inputPer1M: 2.50,
        outputPer1M: 10.00,
        cachedInputMultiplier: 0.50,
        supportsBatch50: true,
    },
    {
        id: 'claude-sonnet',
        provider: 'Anthropic',
        name: 'Claude Sonnet',
        tier: 'flagship',
        inputPer1M: 3.00,
        outputPer1M: 15.00,
        cachedInputMultiplier: 0.10,
        supportsBatch50: true,
    },
];

export const MOR_PROVIDERS: MorProvider[] = [
    {
        id: 'polar',
        name: 'Polar.sh (Starter)',
        percentFee: 0.05,
        fixedFeeUsd: 0.50,
        payoutNote: 'Stripe Connect Express (VN supported; +$2/mo active payout + 0.25% + $0.25)',
    },
    {
        id: 'lemonsqueezy',
        name: 'Lemon Squeezy',
        percentFee: 0.05,
        fixedFeeUsd: 0.50,
        payoutNote: 'Bank payout outside US ~1% or PayPal 3% (cap $30)',
    },
    {
        id: 'paddle',
        name: 'Paddle',
        percentFee: 0.05,
        fixedFeeUsd: 0.50,
        payoutNote: 'Direct wire / SWIFT (intermediate bank fees may apply)',
    },
    {
        id: 'gumroad',
        name: 'Gumroad (Direct)',
        percentFee: 0.10,
        fixedFeeUsd: 0.50,
        payoutNote: 'Direct local VND bank transfer supported',
    },
];

export const SCENARIO_PRESETS: ScenarioPreset[] = [
    {
        id: 'solo-saas',
        label: 'Solo Micro-SaaS',
        description: '50k AI req/mo · 60k ops/mo · 80 customers',
        requestsPerMonth: 50_000,
        avgInputTokens: 1_200,
        avgOutputTokens: 450,
        cacheHitRate: 0.35,
        batchMode: false,
        workflows: 20,
        opsPerWorkflowRun: 3_000,
        hoursSavedPerMonth: 35,
        hourlyRateUsd: 25,
        pricePerCustomerUsd: 19,
        activeCustomers: 80,
        fixedInfraUsd: 40,
    },
    {
        id: 'agency',
        label: 'Automation Agency',
        description: '120k AI req/mo · 250k ops/mo · 6 retainers',
        requestsPerMonth: 120_000,
        avgInputTokens: 1_800,
        avgOutputTokens: 600,
        cacheHitRate: 0.45,
        batchMode: false,
        workflows: 50,
        opsPerWorkflowRun: 5_000,
        hoursSavedPerMonth: 120,
        hourlyRateUsd: 35,
        pricePerCustomerUsd: 750,
        activeCustomers: 6,
        fixedInfraUsd: 95,
    },
    {
        id: 'rag-startup',
        label: 'High-Volume RAG',
        description: '1M AI req/mo · 500k ops/mo · 220 teams',
        requestsPerMonth: 1_000_000,
        avgInputTokens: 2_800,
        avgOutputTokens: 500,
        cacheHitRate: 0.60,
        batchMode: true,
        workflows: 100,
        opsPerWorkflowRun: 5_000,
        hoursSavedPerMonth: 220,
        hourlyRateUsd: 45,
        pricePerCustomerUsd: 49,
        activeCustomers: 220,
        fixedInfraUsd: 350,
    },
];
