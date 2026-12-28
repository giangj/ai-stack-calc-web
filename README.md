# AI Stack Cost, Automation ROI & Unit Economics Calculator

Free client-side FinOps calculator helping developers, AI automation agencies, and solo founders estimate LLM API spend, compare automation platforms (`n8n`, `Make`, `Zapier`, `Apify`), and model Micro-SaaS unit economics with Merchant of Record fees (Polar.sh, Lemon Squeezy, Paddle, Gumroad).

- **Zero backend / `$0` static hosting** (GitHub Pages or Cloudflare Pages).
- **Shareable URL query state** for team quotes and natural backlinks.
- **Centralized affiliate configuration** in [`src/config/affiliates.ts`](./src/config/affiliates.ts) with transparent disclosure and `rel="sponsored noopener noreferrer"`.
- **Strategy & funnel modeling repo**: [giangj/revenue-engine-lab](https://github.com/giangj/revenue-engine-lab)

## Local Development

```powershell
npm install
npm test
npm run build
npm run dev
```

## Replacing Affiliate Links

Edit `src/config/affiliates.ts`, swap each `TODO` URL with your verified PartnerStack / referral link, set `isPlaceholder: false`, commit, and push to `main`.

## License

[MIT](./LICENSE) © 2026 `giangj`
