#!/usr/bin/env node
import { normaliseStore, isShopify, fetchPolicies, fetchProducts } from '../src/fetch-store.js'
import { checkPolicies, checkProducts, score } from '../src/checks.js'
import { toText, toMarkdown } from '../src/report.js'

const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const store = args.find((a) => !a.startsWith('-'))

if (!store || flag('-h') || flag('--help')) {
  console.log(`
shopify-agentic-readiness — is a Shopify store ready to sell inside ChatGPT, Copilot & Gemini?

Usage
  npx shopify-agentic-readiness <store-url> [--json | --md] [--min <score>]

Options
  --json        print the result as JSON
  --md          print a Markdown report (great for GitHub issues or client reports)
  --min <n>     exit with code 1 if the score is below n (for CI)
  -h, --help    show this help

Example
  npx shopify-agentic-readiness my-store.com --md > report.md
`)
  process.exit(store ? 0 : 1)
}

try {
  const base = normaliseStore(store)
  if (!(await isShopify(base))) {
    console.error(`${base} does not look like a Shopify store.`)
    process.exit(2)
  }
  const [pages, products] = await Promise.all([fetchPolicies(base), fetchProducts(base)])
  const findings = [...checkPolicies(pages), ...checkProducts(products)]
  const result = { store: base, score: score(findings), products: products.length, findings, checkedAt: new Date().toISOString() }

  if (flag('--json')) console.log(JSON.stringify(result, null, 2))
  else if (flag('--md')) console.log(toMarkdown(result))
  else console.log(toText(result))

  const i = args.indexOf('--min')
  if (i > -1 && result.score < Number(args[i + 1])) process.exit(1)
} catch (err) {
  console.error('Error:', err.message)
  process.exit(2)
}
