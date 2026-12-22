// End-to-end: runs the real CLI against a fake Shopify store on localhost.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../bin/cli.js', import.meta.url))
const long = '<p>' + 'This policy explains everything in detail. '.repeat(12) + '</p>'

function fakeStore({ shopify = true, products = [] } = {}) {
  return http.createServer((req, res) => {
    const headers = shopify ? { 'x-shopid': '123', 'content-type': 'text/html' } : { 'content-type': 'text/html' }
    if (req.url === '/') { res.writeHead(200, headers); return res.end('<html>store</html>') }
    if (req.url.startsWith('/policies/refund-policy')) { res.writeHead(404, headers); return res.end('') }
    if (req.url.startsWith('/policies/')) { res.writeHead(200, headers); return res.end(long) }
    if (req.url.startsWith('/products.json')) {
      res.writeHead(200, { 'content-type': 'application/json' })
      return res.end(JSON.stringify({ products: req.url.includes('page=1') ? products : [] }))
    }
    res.writeHead(404); res.end()
  })
}

function run(args) {
  return new Promise((resolve) => execFile(process.execPath, [cli, ...args], { env: { ...process.env, NO_COLOR: '1' } }, (err, stdout, stderr) => resolve({ code: err ? err.code : 0, stdout, stderr })))
}

async function withServer(opts, fn) {
  const srv = fakeStore(opts)
  await new Promise((r) => srv.listen(0, '127.0.0.1', r))
  try { return await fn(`http://127.0.0.1:${srv.address().port}`) } finally { srv.close() }
}

const goodProduct = { handle: 'rain-jacket', product_type: 'Jacket', body_html: '<p>' + 'Waterproof 20,000 mm shell, 480 g. '.repeat(6) + '</p>', images: [{ src: 'a.jpg' }], options: [{ name: 'Size' }], variants: [{ available: true }, { available: true }] }

test('JSON report flags the missing refund policy', async () => {
  await withServer({ products: [goodProduct] }, async (url) => {
    const { code, stdout } = await run([url, '--json'])
    assert.equal(code, 0)
    const r = JSON.parse(stdout)
    assert.equal(r.products, 1)
    assert.equal(r.findings.find((f) => f.id === 'policy:refund-policy').status, 'fail')
    assert.ok(r.score > 0 && r.score < 100)
  })
})

test('--min fails CI when the score is too low', async () => {
  await withServer({ products: [goodProduct] }, async (url) => {
    const { code } = await run([url, '--min', '99'])
    assert.equal(code, 1)
  })
})

test('Markdown report has a table', async () => {
  await withServer({ products: [goodProduct] }, async (url) => {
    const { stdout } = await run([url, '--md'])
    assert.match(stdout, /\| ❌ \| Refund \/ return policy/)
  })
})

test('non-Shopify sites are rejected', async () => {
  await withServer({ shopify: false }, async (url) => {
    const { code, stderr } = await run([url])
    assert.equal(code, 2)
    assert.match(stderr, /does not look like a Shopify store/)
  })
})
