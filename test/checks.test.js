import { test } from 'node:test'
import assert from 'node:assert/strict'
import { textOf, policyText, checkPolicies, checkProducts, score } from '../src/checks.js'

const long = '<p>' + 'Our return policy explains how returns work. '.repeat(12) + '</p>'
const product = (over = {}) => ({
  handle: 'jacket', product_type: 'Jacket', body_html: '<p>' + 'Waterproof 20,000 mm, 480 g, recycled polyester. '.repeat(5) + '</p>',
  images: [{ src: 'x.jpg' }], options: [{ name: 'Size' }], variants: [{ available: true }, { available: true }], ...over,
})

test('textOf strips tags, scripts and entities', () => {
  assert.equal(textOf('<p>Hi&nbsp;<b>there</b></p><script>x()</script>'), 'Hi there')
})

test('policyText ignores the theme menu and footer around an empty policy', () => {
  const page = '<header>' + 'Menu Shop Men Women Sale '.repeat(40) + '</header><main><div class="shopify-policy__container"><div class="shopify-policy__title"><h1>Refund policy</h1></div><div class="shopify-policy__body"><div class="rte"></div></div></div></main><footer>' + 'Footer links '.repeat(60) + '</footer>'
  assert.equal(policyText(page), '')
  assert.equal(checkPolicies({ 'refund-policy': { status: 200, text: page } })[0].status, 'fail')
})

test('complete policies pass', () => {
  const pages = Object.fromEntries(['refund-policy', 'privacy-policy', 'terms-of-service', 'shipping-policy'].map((k) => [k, { status: 200, text: long }]))
  assert.ok(checkPolicies(pages).every((f) => f.status === 'pass'))
})

test('missing required policy fails, missing optional one warns', () => {
  const pages = { 'refund-policy': { status: 404, text: '' }, 'privacy-policy': { status: 200, text: long }, 'terms-of-service': { status: 200, text: '<p>TBD</p>' }, 'shipping-policy': null }
  const by = Object.fromEntries(checkPolicies(pages).map((f) => [f.id, f.status]))
  assert.equal(by['policy:refund-policy'], 'fail')
  assert.equal(by['policy:terms-of-service'], 'fail')   // placeholder text
  assert.equal(by['policy:privacy-policy'], 'pass')
  assert.equal(by['policy:shipping-policy'], 'warn')
})

test('good products pass every product check', () => {
  const f = checkProducts([product(), product({ handle: 'b' })])
  assert.ok(f.every((x) => x.status === 'pass'), JSON.stringify(f, null, 1))
})

test('thin descriptions, generic options, no images and sold-out are flagged', () => {
  const bad = product({ handle: 'bad', body_html: '<p>Nice.</p>', images: [], product_type: '', options: [{ name: 'Option1' }], variants: [{ available: false }, { available: false }] })
  const by = Object.fromEntries(checkProducts([bad]).map((f) => [f.id, f]))
  for (const id of ['products:descriptions', 'products:variant-names', 'products:images', 'products:type', 'products:stock']) {
    assert.equal(by[id].status, 'fail', id)
    assert.deepEqual(by[id].examples, ['bad'])
  }
})

test('single-variant products with the default "Title" option are not flagged', () => {
  const f = checkProducts([product({ options: [{ name: 'Title' }], variants: [{ available: true }] })])
  assert.equal(f.find((x) => x.id === 'products:variant-names').status, 'pass')
})

test('no products fails', () => {
  assert.equal(checkProducts([])[0].status, 'fail')
})

test('score weights pass, warn and fail', () => {
  assert.equal(score([{ status: 'pass', weight: 10 }, { status: 'fail', weight: 10 }]), 50)
  assert.equal(score([{ status: 'warn', weight: 10 }]), 50)
  assert.equal(score([]), 0)
})
