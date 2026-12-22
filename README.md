<div align="center">

# 🛒🤖 shopify-agentic-readiness

**Is a Shopify store ready to sell inside ChatGPT, Microsoft Copilot and Google Gemini?**

[![Tests](https://github.com/saadullahsajid/shopify-agentic-readiness/actions/workflows/test.yml/badge.svg)](https://github.com/saadullahsajid/shopify-agentic-readiness/actions/workflows/test.yml)
[![npm](https://img.shields.io/npm/v/shopify-agentic-readiness?color=cb3837&logo=npm)](https://www.npmjs.com/package/shopify-agentic-readiness)
[![Downloads](https://img.shields.io/npm/dm/shopify-agentic-readiness?color=cb3837)](https://www.npmjs.com/package/shopify-agentic-readiness)
![Node](https://img.shields.io/badge/node-%E2%89%A518-339933?logo=node.js&logoColor=white)
![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)
![Shopify](https://img.shields.io/badge/Shopify-Agentic%20Storefronts-95BF47?logo=shopify&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Hire me](https://img.shields.io/badge/Need%20help%3F-Hire%20a%20Shopify%20developer-ff6b35)](https://saadullahsajid.com)

<img src="assets/demo.svg" alt="Terminal demo: shopify-agentic-readiness scores a store 70/100 and lists fixes" width="760">

</div>

Shopify products can now be found and bought inside AI assistants (Shopify Agentic Storefronts). Many stores stay invisible there because of missing policies, thin product data or unclear variant names. This small CLI checks a store's **public** data and tells you what to fix.

- ✅ **No API key, no login.** It only reads public storefront pages.
- ✅ **Zero dependencies.** Node.js 18 or newer.
- ✅ **Works on any Shopify store**: yours, a client's, or a store you are pitching to.
- ✅ **Text, JSON or Markdown output**, plus a `--min` flag for CI.

```bash
npx shopify-agentic-readiness your-store.com

# or straight from GitHub
npx github:saadullahsajid/shopify-agentic-readiness your-store.com
```

## Example

```text
Agentic readiness for your-store.com
██████████████░░░░░░  70/100   (6 products checked)

✖ Refund / return policy — only 0 characters, looks empty or like a placeholder
   → Settings › Policies: write a complete return and refund policy. It is required for Shopify Agentic Storefronts.
✔ Privacy policy — 629 characters
✔ Terms of service — 629 characters
! Shipping policy — not found
   → Add a shipping policy with delivery times per country. AI shoppers ask about delivery.
! Product descriptions with real detail — 2 of 6 (33%) have under 150 characters of text
   → Add concrete facts AI agents can compare: material, size, weight, use case, care.
   e.g. wool-beanie, gift-card
! Clear variant option names — 1 of 6 (17%) use generic option names like "Option1" or "Title"
   → Rename generic options to real names like "Colour" or "Size".
   e.g. gift-card
✔ Products with images — 0 of 6 (0%) have no image
✔ Product type filled in — 1 of 6 (17%) have no product type
✔ Products available to buy — 1 of 6 (17%) are completely sold out
```

## What it checks

| Check | Why it matters |
| --- | --- |
| Refund, privacy and terms policies exist and aren't empty placeholders | Shopify requires complete policies for Agentic Storefronts |
| Shipping policy | AI shoppers ask about delivery times and costs |
| Product descriptions have real detail | Agents compare facts: material, size, weight, use |
| Variant options have real names | "Option1: 2" confuses agents; "Size: M" doesn't |
| Every product has an image | Agents show products visually |
| Product type is filled in | Helps agents group and compare products |
| Products can actually be bought | Sold-out products waste agent recommendations |

Policy pages are read from `/policies/*` (only the policy body, not the theme around it). Products come from the public `/products.json` endpoint (up to 1,000 products).

## Usage

```bash
npx shopify-agentic-readiness <store-url> [--json | --md] [--min <score>]
```

| Option | What it does |
| --- | --- |
| `--json` | Print the full result as JSON |
| `--md` | Print a Markdown report, handy for client reports or GitHub issues |
| `--min <n>` | Exit with code 1 when the score is below `n` (use it in CI) |

```bash
# Markdown report for a client
npx shopify-agentic-readiness client-store.com --md > agentic-report.md

# Fail a GitHub Action if a store drops below 80
npx shopify-agentic-readiness my-store.com --min 80
```

## What it can't see

This tool only reads public data. Shopify also checks things in the admin that no public check can see, for example accepted supplemental terms, the Agentic Storefronts channel settings, your knowledge base, Google Merchant Center and market eligibility. Use the score as a starting point, not a guarantee.

Full checklist for merchants and developers (WebMCP, Hydrogen, UCP):
**[Can People Buy From Your Shopify Store Inside ChatGPT?](https://saadullahsajid.com/en/blog/shopify-agentic-commerce-chatgpt-checklist/)** · [Deutsch](https://saadullahsajid.com/de/blog/shopify-agentic-commerce-chatgpt-checkliste/)

## Development

```bash
git clone https://github.com/saadullahsajid/shopify-agentic-readiness
cd shopify-agentic-readiness
npm test        # unit tests + end-to-end tests against a local fake store
node bin/cli.js your-store.com
```

Ideas and pull requests are welcome. Good first contributions: new checks (for example metafield coverage or GTIN/barcodes), a `--csv` export, or translations of the tips.

## Need help with the fixes?

I'm **Saad Ullah Sajid**, a freelance Shopify & Shopify Plus developer near Hamburg, Germany, working with brands and agencies in Germany, Europe and the USA. I make stores ready for AI shoppers: product data, policies, theme and Hydrogen fixes, and custom AI shopping assistants.

👉 **[saadullahsajid.com](https://saadullahsajid.com/en/#contact)** · [LinkedIn](https://www.linkedin.com/in/saad-ullah-sajid-301173166)

## License

MIT © Saad Ullah Sajid
