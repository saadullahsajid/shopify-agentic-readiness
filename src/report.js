import { TIPS } from './checks.js'

const useColor = process.stdout.isTTY && !process.env.NO_COLOR
const c = (code, s) => (useColor ? `\x1b[${code}m${s}\x1b[0m` : s)
const ICON = { pass: c(32, '✔'), warn: c(33, '!'), fail: c(31, '✖') }

export function toText({ store, findings, score, products }) {
  const lines = []
  const bar = '█'.repeat(Math.round(score / 5)).padEnd(20, '░')
  const colour = score >= 80 ? 32 : score >= 50 ? 33 : 31
  lines.push('')
  lines.push(c(1, `Agentic readiness for ${store}`))
  lines.push(`${c(colour, bar)}  ${c(colour, c(1, score + '/100'))}   (${products} products checked)`)
  lines.push('')
  for (const f of findings) {
    lines.push(`${ICON[f.status]} ${f.label} ${c(2, '— ' + f.detail)}`)
    if (f.status !== 'pass') {
      if (TIPS[f.id]) lines.push(`   ${c(36, '→ ' + TIPS[f.id])}`)
      if (f.examples && f.examples.length) lines.push(`   ${c(2, 'e.g. ' + f.examples.join(', '))}`)
    }
  }
  lines.push('')
  lines.push(c(2, 'Public data only. Shopify also checks things this tool cannot see (supplemental terms, channel settings, Merchant Center).'))
  lines.push(c(2, 'Guide: https://saadullahsajid.com/en/blog/shopify-agentic-commerce-chatgpt-checklist/'))
  lines.push('')
  return lines.join('\n')
}

export function toMarkdown({ store, findings, score, products }) {
  const icon = { pass: '✅', warn: '⚠️', fail: '❌' }
  const rows = findings.map((f) => `| ${icon[f.status]} | ${f.label} | ${f.detail} | ${f.status === 'pass' ? '' : (TIPS[f.id] || '')} |`)
  return [
    `# Agentic readiness: ${store}`,
    '',
    `**Score: ${score}/100** · ${products} products checked`,
    '',
    '| | Check | Result | What to do |',
    '|---|---|---|---|',
    ...rows,
    '',
    '_Public data only. Generated with [shopify-agentic-readiness](https://github.com/saadullahsajid/shopify-agentic-readiness)._',
    '',
  ].join('\n')
}
