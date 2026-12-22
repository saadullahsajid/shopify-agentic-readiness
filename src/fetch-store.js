// Network layer: reads only public storefront data. No API key, no login.
import { POLICIES } from './checks.js'

const UA = 'shopify-agentic-readiness (+https://github.com/saadullahsajid/shopify-agentic-readiness)'

export function normaliseStore(input) {
  let s = String(input || '').trim()
  if (!s) throw new Error('Please pass a store URL, for example: npx shopify-agentic-readiness my-store.com')
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s
  const u = new URL(s)
  return `${u.protocol}//${u.host}`
}

async function get(url, { fetchImpl = fetch, timeoutMs = 15000 } = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const res = await fetchImpl(url, { headers: { 'user-agent': UA, accept: '*/*' }, redirect: 'follow', signal: ctrl.signal })
    return { status: res.status, text: await res.text(), headers: res.headers }
  } finally {
    clearTimeout(timer)
  }
}

/** Is this a Shopify store? Checks response headers of the homepage. */
export async function isShopify(base, opts) {
  const res = await get(base + '/', opts)
  const h = res.headers
  const hit = h && (h.get('x-shopid') || h.get('x-shopify-stage') || h.get('powered-by') === 'Shopify' || /shopify/i.test(h.get('server-timing') || ''))
  return Boolean(hit) || /cdn\.shopify\.com|Shopify\.theme/.test(res.text)
}

export async function fetchPolicies(base, opts) {
  const out = {}
  await Promise.all(POLICIES.map(async (p) => {
    try { out[p.key] = await get(`${base}/policies/${p.key}`, opts) } catch { out[p.key] = null }
  }))
  return out
}

/** Reads up to maxPages × 250 products from the public /products.json endpoint. */
export async function fetchProducts(base, { maxPages = 4, ...opts } = {}) {
  const all = []
  for (let page = 1; page <= maxPages; page++) {
    const res = await get(`${base}/products.json?limit=250&page=${page}`, opts)
    if (res.status !== 200) break
    let data
    try { data = JSON.parse(res.text) } catch { break }
    const items = data.products || []
    all.push(...items)
    if (items.length < 250) break
  }
  return all
}
