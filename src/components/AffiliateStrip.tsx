import { AFFILIATE_DISCLOSURE, AFFILIATE_PARTNERS, type AffiliatePartner } from '../config/affiliates.ts';

interface AffiliateStripProps {
    categories: Array<AffiliatePartner['category']>;
    heading: string;
}

export function AffiliateStrip({ categories, heading }: AffiliateStripProps) {
    const partners = AFFILIATE_PARTNERS.filter((p) => !p.isPlaceholder && categories.includes(p.category));
    if (partners.length === 0) return null;

    return (
        <section className="card affiliate-section" aria-label="Recommended tools">
            <div className="section-head">
                <h3>{heading}</h3>
                <span className="pill subtle">Partner Tools</span>
            </div>
            <div className="affiliate-grid">
                {partners.map((partner) => (
                    <a
                        key={partner.id}
                        className="affiliate-card"
                        href={partner.url}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                    >
                        <div className="affiliate-top">
                            <strong>{partner.name}</strong>
                            <span className="badge">{partner.commissionNote}</span>
                        </div>
                        <p>{partner.description}</p>
                        <span className="affiliate-cta">{partner.ctaText} &rarr;</span>
                    </a>
                ))}
            </div>
            <p className="disclosure">{AFFILIATE_DISCLOSURE}</p>
        </section>
    );
}
