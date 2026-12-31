export interface AffiliatePartner {
    id: string;
    name: string;
    category: 'automation' | 'scraping' | 'hosting' | 'payments' | 'llm';
    commissionNote: string;
    description: string;
    ctaText: string;
    url: string;
    isPlaceholder: boolean;
}

/**
 * SINGLE SOURCE OF TRUTH for affiliate & partner links.
 * Replace each TODO URL below with your own verified PartnerStack / referral link,
 * and set `isPlaceholder: false`. All links render with `rel="sponsored noopener noreferrer"`.
 */
export const AFFILIATE_PARTNERS: AffiliatePartner[] = [
    {
        id: 'make',
        name: 'Make.com',
        category: 'automation',
        commissionNote: '35% recurring (12 mo)',
        description: 'Visual workflow builder with generous mid-tier operation pricing.',
        ctaText: 'Try Make Free',
        // TODO: Replace with your verified Make in-house affiliate link
        url: 'https://www.make.com/',
        isPlaceholder: true,
    },
    {
        id: 'n8n',
        name: 'n8n Cloud',
        category: 'automation',
        commissionNote: '30% recurring (12 mo)',
        description: 'AI-native automation orchestration; self-host or managed cloud.',
        ctaText: 'Explore n8n',
        // TODO: Replace with your verified n8n PartnerStack affiliate link
        url: 'https://n8n.io/',
        isPlaceholder: true,
    },
    {
        id: 'digitalocean',
        name: 'DigitalOcean',
        category: 'hosting',
        commissionNote: 'Referral credit / commission',
        description: 'Run self-hosted n8n and MCP servers on predictable $6–$24/mo droplets.',
        ctaText: 'Deploy VPS',
        // TODO: Replace with your verified DigitalOcean referral link
        url: 'https://www.digitalocean.com/',
        isPlaceholder: true,
    },
    {
        id: 'apify-platform',
        name: 'Apify Cloud & MCP Platform',
        category: 'automation',
        commissionNote: 'Free $5/mo platform credit',
        description: 'Run serverless scraping, B2B enrichment, and native MCP Servers with pay-per-event pricing and zero proxy ops.',
        ctaText: 'Start Free on Apify',
        url: 'https://apify.com?fpr=x69q1l',
        isPlaceholder: false,
    },
    {
        id: 'apify',
        name: 'AI Site Intel (Apify)',
        category: 'scraping',
        commissionNote: '$10/1k audits · from $5/1k Markdown',
        description: 'Our live MCP Server & Batch Actor for AI-readiness audits, clean Markdown & B2B signals.',
        ctaText: 'Open on Apify Store',
        url: 'https://apify.com/maroon_jumpstart/apify-mcp-site-intel?fpr=x69q1l',
        isPlaceholder: false,
    },
    {
        id: 'apify-contacts',
        name: 'B2B Contact & MX Enricher (Apify)',
        category: 'scraping',
        commissionNote: 'From $8 / 1,000 domains',
        description: 'Contact scraper, role-classified emails, phones, socials, 30+ ad/tech pixels & live DNS MX/SPF/DMARC checks.',
        ctaText: 'Open on Apify Store',
        url: 'https://apify.com/maroon_jumpstart/apify-b2b-contact-enricher?fpr=x69q1l',
        isPlaceholder: false,
    },
    {
        id: 'apify-shopify',
        name: 'Shopify & Woo Scraper (Apify)',
        category: 'scraping',
        commissionNote: 'From $1 / 1,000 products',
        description: 'Extract prices, compare-at discounts, SKU, variants, stock status & catalog pricing summaries without browsers.',
        ctaText: 'Open on Apify Store',
        url: 'https://apify.com/maroon_jumpstart/apify-shopify-woo-scraper?fpr=x69q1l',
        isPlaceholder: false,
    },
    {
        id: 'apify-jobs',
        name: 'ATS Jobs Scraper (Apify)',
        category: 'scraping',
        commissionNote: 'From $2 / 1,000 jobs',
        description: 'Greenhouse, Lever & Ashby public job boards normalized with remote flags, departments & salary ranges.',
        ctaText: 'Open on Apify Store',
        url: 'https://apify.com/maroon_jumpstart/apify-ats-jobs-scraper?fpr=x69q1l',
        isPlaceholder: false,
    },
    {
        id: 'apify-ssl',
        name: 'SSL & Broken Link Checker (Apify)',
        category: 'scraping',
        commissionNote: 'From $3 / 1,000 URLs',
        description: 'Bulk HTTP status, redirect chains, TTFB, live TLS cert expiry, security headers & 4xx/5xx broken link audits.',
        ctaText: 'Open on Apify Store',
        url: 'https://apify.com/maroon_jumpstart/apify-ssl-broken-link-auditor?fpr=x69q1l',
        isPlaceholder: false,
    },
    {
        id: 'polar',
        name: 'Polar.sh',
        category: 'payments',
        commissionNote: 'MoR for SaaS & APIs',
        description: 'Global tax handling & Stripe Connect payouts (Vietnam supported).',
        ctaText: 'Start with Polar',
        // TODO: Replace with your verified Polar referral link if available
        url: 'https://polar.sh/',
        isPlaceholder: true,
    },
];

export const AFFILIATE_DISCLOSURE =
    'Disclosure: Some links on this page may be affiliate links. If you subscribe through them, we may earn a commission at no extra cost to you. Estimates are provided for planning only — always verify pricing on each vendor website.';

export interface CompanionMicroTool {
    id: string;
    name: string;
    description: string;
    url: string;
}

export const COMPANION_MICRO_TOOLS: CompanionMicroTool[] = [
    {
        id: 'llms-robots-audit-web',
        name: 'llms.txt & robots.txt AI Auditor',
        description: 'Audit GPTBot, ClaudeBot & PerplexityBot rules, generate llms.txt Markdown, and grade HTTP security headers.',
        url: 'https://giangj.github.io/llms-robots-audit-web/',
    },
    {
        id: 'shopify-ats-endpoint-web',
        name: 'Shopify, Woo & ATS Endpoint Inspector',
        description: 'Build public product/job JSON URLs (Shopify, Woo, Greenhouse, Lever, Ashby), preview rows, and export CSV.',
        url: 'https://giangj.github.io/shopify-ats-endpoint-web/',
    },
    {
        id: 'b2b-domain-dns-web',
        name: 'B2B Domain & MX/SPF/DMARC Inspector',
        description: 'Check live MX/SPF/DMARC records via DoH, clean domain lists, generate B2B email patterns, and compare costs.',
        url: 'https://giangj.github.io/b2b-domain-dns-web/',
    },
];
