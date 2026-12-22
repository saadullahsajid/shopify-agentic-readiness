// Pure check functions. They take already-fetched store data and return findings,
// so they can be tested without network access.

/** Strip HTML tags and collapse whitespace. */
export function textOf(html = '') {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Policy pages are full theme pages (menu, footer…). Only count the policy body itself,
 * which Shopify wraps in .shopify-policy__body.
 */
export function policyText(html = '') {
  const h = String(html)
  const i = h.indexOf('shopify-policy__body')
  if (i === -1) {
    const m = h.match(/<main[\s\S]*?<\/main>/i)
    return textOf(m ? m[0] : h)
  }
  const start = h.indexOf('>', i) + 1
  let end = h.indexOf('</main>', start)
  if (end === -1) end = h.length
  return textOf(h.slice(start, end))
}

export const POLICIES = [
  { key: 'refund-policy', label: 'Refund / return policy', required: true },
  { key: 'privacy-policy', label: 'Privacy policy', required: true },
  { key: 'terms-of-service', label: 'Terms of service', required: true },
  { key: 'shipping-policy', label: 'Shipping policy', required: false },
]

const MIN_POLICY_CHARS = 300
const MIN_DESCRIPTION_CHARS = 150
const GENERIC_OPTION = /^(option\s*\d*|title|variant|default)$/i

/**
 * @param {Record<string, {status:number, text:string}|null>} pages  policy key -> fetched page
 */
export function checkPolicies(pages) {
  const findings = []
  for (const p of POLICIES) {
    const page = pages[p.key]
    const chars = page && page.status === 200 ? policyText(page.text).length : 0
    let status = 'pass'
    let detail = `${chars.toLocaleString('en-US')} characters`
    if (!page || page.status !== 200) {
      status = p.required ? 'fail' : 'warn'
      detail = 'not found'
    } else if (chars < MIN_POLICY_CHARS) {
      status = p.required ? 'fail' : 'warn'
      detail = `only ${chars} characters, looks empty or like a placeholder`
    }
    findings.push({ id: `policy:${p.key}`, label: p.label, status, detail, weight: p.required ? 10 : 4 })
  }
  return findings
}

/**
 * @param {Array<object>} products  items from /products.json
 */
export function checkProducts(products) {
  const total = products.length
  const ex = (list) => list.slice(0, 5).map((p) => p.handle)
  if (!total) {
    return [{ id: 'products:none', label: 'Products', status: 'fail', detail: 'no public products found', weight: 20, examples: [] }]
  }
  const thin = products.filter((p) => textOf(p.body_html).length < MIN_DESCRIPTION_CHARS)
  const noImages = products.filter((p) => !p.images || p.images.length === 0)
  const noType = products.filter((p) => !String(p.product_type || '').trim())
  const unclearVariants = products.filter((p) => {
    const multi = (p.variants || []).length > 1
    return multi && (p.options || []).some((o) => GENERIC_OPTION.test(String(o.name || '').trim()))
  })
  const soldOut = products.filter((p) => (p.variants || []).length && p.variants.every((v) => v.available === false))

  const share = (list) => list.length / total
  const grade = (list, warnAt, failAt) => (share(list) >= failAt ? 'fail' : share(list) >= warnAt ? 'warn' : 'pass')
  const pct = (list) => `${list.length} of ${total} (${Math.round(share(list) * 100)}%)`

  return [
    { id: 'products:descriptions', label: 'Product descriptions with real detail', status: grade(thin, 0.15, 0.4), detail: `${pct(thin)} have under ${MIN_DESCRIPTION_CHARS} characters of text`, weight: 14, examples: ex(thin) },
    { id: 'products:variant-names', label: 'Clear variant option names', status: grade(unclearVariants, 0.01, 0.2), detail: `${pct(unclearVariants)} use generic option names like "Option1" or "Title"`, weight: 10, examples: ex(unclearVariants) },
    { id: 'products:images', label: 'Products with images', status: grade(noImages, 0.01, 0.1), detail: `${pct(noImages)} have no image`, weight: 10, examples: ex(noImages) },
    { id: 'products:type', label: 'Product type filled in', status: grade(noType, 0.2, 0.6), detail: `${pct(noType)} have no product type`, weight: 6, examples: ex(noType) },
    { id: 'products:stock', label: 'Products available to buy', status: grade(soldOut, 0.2, 0.5), detail: `${pct(soldOut)} are completely sold out`, weight: 6, examples: ex(soldOut) },
  ]
}

/** Weighted score: pass = full weight, warn = half, fail = 0. */
export function score(findings) {
  const max = findings.reduce((s, f) => s + f.weight, 0)
  const got = findings.reduce((s, f) => s + (f.status === 'pass' ? f.weight : f.status === 'warn' ? f.weight / 2 : 0), 0)
  return max ? Math.round((got / max) * 100) : 0
}

export const TIPS = {
  'policy:refund-policy': 'Settings › Policies: write a complete return and refund policy. It is required for Shopify Agentic Storefronts.',
  'policy:privacy-policy': 'Settings › Policies: add a complete privacy policy. It is required for Shopify Agentic Storefronts.',
  'policy:terms-of-service': 'Settings › Policies: add complete terms of service. They are required for Shopify Agentic Storefronts.',
  'policy:shipping-policy': 'Add a shipping policy with delivery times per country. AI shoppers ask about delivery.',
  'products:descriptions': 'Add concrete facts AI agents can compare: material, size, weight, use case, care.',
  'products:variant-names': 'Rename generic options to real names like "Colour" or "Size".',
  'products:images': 'Add at least one image per product, ideally one per variant colour.',
  'products:type': 'Fill in the product type so agents can group and compare products.',
  'products:stock': 'Hide or restock sold-out products, and turn off "continue selling when out of stock" where you can\'t ship.',
  'products:none': 'The store has no public products, or /products.json is blocked.',
}
