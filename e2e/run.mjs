// Browser checks against the running app, using the Chrome already on this machine.
// Usage: npm run dev, then in another terminal: npm run e2e   (BASE_URL overrides the address)
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const BASE = process.env.BASE_URL ?? 'http://localhost:5173'
const only = process.argv.slice(2)
mkdirSync('e2e/shots', { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHANNEL ?? 'chrome' })

const home = { id: 'a1', label: 'Home', area: 'Osu', directions: 'Blue gate opposite the pharmacy', location: [5.5575, -0.1822] }
const profile = { state: { name: 'Ama Test', phone: '024 123 4567', addresses: [home], addressId: 'a1', diet: 'any', avoid: [], favourites: [], payment: 'momo-mtn', sound: false }, version: 0 }

/** A fresh customer at lunchtime on a Tuesday, with a clock the test controls. */
async function visitor({ known = true, mobile = false } = {}) {
  const context = await browser.newContext({
    baseURL: BASE, permissions: ['clipboard-read', 'clipboard-write'],
    ...(mobile ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } }),
  })
  context.setDefaultTimeout(12_000)
  await context.clock.install({ time: new Date('2026-12-29T12:30:00Z') })
  if (known) await context.addInitScript((p) => { if (!localStorage['bazar.profile.v1']) localStorage['bazar.profile.v1'] = p }, JSON.stringify(profile))
  const problems = []
  const open = async (path) => {
    const page = await context.newPage()
    page.on('pageerror', (e) => problems.push(e.message))
    page.on('console', (m) => m.type() === 'error' && !/tile|ERR_|Failed to load resource/.test(m.text()) && problems.push(m.text()))
    await page.goto(path)
    return page
  }
  return { context, open, problems }
}

const expect = (ok, message) => { if (!ok) throw new Error(message) }
const see = (page, text) => page.getByText(text).first().waitFor()
const heading = (page, name) => page.getByRole('heading', { name }).first().waitFor()
async function noSideScroll(page, where) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(extra <= 0, `${where} scrolls sideways by ${extra}px`)
}

const flows = {
  /** New customer: address, menu, checkout errors, promo, payment, tracking to the door, rating, reorder. */
  async order() {
    const v = await visitor({ known: false })
    const p = await v.open('/')
    await p.getByRole('button', { name: 'Deliver to Set your address' }).click()
    await p.getByRole('button', { name: 'Save address' }).click()
    await see(p, 'Add a landmark or house number')
    await p.getByLabel('Landmark or directions').fill('Blue gate opposite the pharmacy')
    await p.getByRole('button', { name: 'Save address' }).click()
    await p.getByRole('searchbox', { name: 'Search dishes and kitchens' }).fill('party jollof')
    await p.getByRole('link', { name: /Party jollof with chicken/ }).click()
    const dialog = p.getByRole('dialog', { name: 'Party jollof with chicken' })
    await dialog.getByText('Large', { exact: true }).click()
    await dialog.getByText('Boiled egg', { exact: true }).click()
    await dialog.getByRole('button', { name: /Add to basket GH₵82\.00/ }).click()
    await p.getByRole('button', { name: 'View' }).click()
    await p.getByRole('button', { name: /Go to checkout/ }).click()
    await heading(p, 'Checkout')
    await p.getByRole('button', { name: /^Pay GH₵/ }).click()
    await see(p, 'Add the name the rider should ask for')
    await see(p, 'Enter a number like')
    await p.getByRole('textbox', { name: 'Name' }).fill('Ama Test')
    await p.getByRole('textbox', { name: 'Phone' }).fill('024 123 4567')
    await p.getByLabel('Promo code').fill('firstplate')
    await p.getByRole('button', { name: 'Apply' }).click()
    await see(p, '20% off your first order')
    await p.getByRole('button', { name: /^Pay GH₵/ }).click()
    await p.getByRole('dialog', { name: 'Check your phone' }).waitFor()
    await v.context.clock.runFor(4000)
    await heading(p, 'Waiting for the kitchen')
    await v.context.clock.runFor(10_000)
    await heading(p, 'Your food is being made')
    await v.context.clock.runFor(45_000)
    await heading(p, 'On the way to you')
    await p.screenshot({ path: 'e2e/shots/tracking.png', fullPage: true })
    await v.context.clock.runFor(50_000)
    await heading(p, 'Delivered')
    await p.locator('label', { hasText: '5 out of 5' }).click()
    await p.getByRole('button', { name: 'Send rating' }).click()
    await v.context.clock.runFor(1000)
    await see(p, 'You gave this order 5 out of 5')
    await p.getByRole('button', { name: 'Order again' }).click()
    await p.getByRole('dialog', { name: /Basket from Auntie Dede/ }).waitFor()
    return v
  },

  /** Studio: tap, drag, group limits, undo, reorder by keyboard, brief, save, share link, basket conflict. */
  async studio() {
    const v = await visitor()
    const p = await v.open('/studio')
    await p.getByRole('button', { name: /^Burger/ }).click()
    const ticket = p.getByRole('region', { name: 'Your ticket' })
    const rows = () => ticket.locator('ol li').allInnerTexts().then((r) => r.map((t) => t.split('\n')[0]))
    await ticket.locator('ol li').first().waitFor()
    const before = await rows()
    await p.getByRole('tab', { name: /Layers/ }).click()
    const tile = p.getByRole('button', { name: /^Add Fried plantain/ })
    const plate = p.getByRole('region', { name: 'Your plate' })
    const a = await tile.boundingBox()
    const b = await plate.boundingBox()
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
    await p.mouse.down()
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 })
    await p.mouse.up()
    await v.context.clock.runFor(300)
    expect((await rows())[0] === 'Fried plantain', `drag did not add plantain: ${await rows()}`)
    await p.getByRole('button', { name: 'Undo' }).click()
    expect((await rows()).join() === before.join(), `undo gave ${await rows()} instead of ${before}`)
    await p.getByRole('button', { name: 'Redo' }).click()
    await ticket.getByRole('button', { name: 'Move Fried plantain', exact: true }).focus()
    await p.keyboard.press('Space')
    await v.context.clock.runFor(200)
    await p.keyboard.press('ArrowDown')
    await v.context.clock.runFor(300)
    await p.keyboard.press('Space')
    await v.context.clock.runFor(400)
    expect((await rows())[1] === 'Fried plantain', `keyboard reorder failed: ${await rows()}`)
    await p.getByRole('tab', { name: /Cheese/ }).click()
    await p.getByRole('button', { name: /^Add Cheddar/ }).click()
    await p.getByRole('button', { name: /^Add Mozzarella/ }).click()
    await see(p, 'Cheese is full')
    await p.getByLabel('Name your dish').fill('Plantain tower')
    await p.screenshot({ path: 'e2e/shots/studio.png' })
    await ticket.getByRole('button', { name: 'Save' }).click()
    await ticket.getByRole('button', { name: 'Share' }).click()
    await see(p, 'Link copied')
    const link = await p.evaluate(() => navigator.clipboard.readText())
    await ticket.getByRole('button', { name: /Add to basket/ }).click()
    const other = await v.open(link)
    await heading(other, 'Plantain tower')
    await other.goto('/k/night-rice?item=night-00')
    await other.getByRole('button', { name: /Add to basket/ }).click()
    await other.getByRole('dialog', { name: /Start a new basket from Night Rice/ }).waitFor()
    await other.getByRole('button', { name: 'Keep my basket' }).click()
    await other.goto('/cookbook')
    await heading(other, 'Plantain tower')
    return v
  },

  /** Three tabs: a customer, a person in the kitchen and a person riding. */
  async roles() {
    const v = await visitor()
    const kitchen = await v.open('/work/kitchen')
    await kitchen.getByLabel('Kitchen', { exact: true }).selectOption('night')
    await kitchen.getByRole('switch', { name: 'I am on shift' }).click()
    await kitchen.getByText('Stock', { exact: true }).click()
    await kitchen.getByRole('switch', { name: 'Kelewele box' }).click()
    await kitchen.getByText('Orders', { exact: true }).click()
    const rider = await v.open('/work/rider')
    await rider.getByRole('button', { name: 'Go online' }).click()
    await see(rider, 'Waiting for a delivery')

    const c = await v.open('/k/night-rice')
    await c.locator('button:disabled', { hasText: 'Kelewele box' }).filter({ hasText: 'Sold out today' }).waitFor()
    await c.getByRole('link', { name: 'Build a bowl' }).click()
    await c.getByRole('button', { name: /Add to basket/ }).click()
    await c.goto('/checkout')
    await c.getByText('Cash', { exact: true }).click()
    await c.getByRole('button', { name: /^Place order/ }).click()
    await v.context.clock.runFor(1000)
    await heading(c, 'Waiting for the kitchen')
    await v.context.clock.runFor(30_000)
    await heading(c, 'Waiting for the kitchen')
    const pin = await c.locator('p.display').innerText()

    await see(kitchen, 'Studio build, regular bowl')
    await kitchen.screenshot({ path: 'e2e/shots/kitchen.png' })
    await kitchen.getByRole('button', { name: /^Accept/ }).click()
    await v.context.clock.runFor(1000)
    await heading(c, 'Your food is being made')
    await rider.getByRole('button', { name: 'Take it' }).click()
    await v.context.clock.runFor(1000)
    await see(rider, 'The kitchen is still cooking')
    await kitchen.getByRole('button', { name: 'Mark as ready' }).click()
    await v.context.clock.runFor(1000)
    await rider.getByRole('button', { name: 'I have the food' }).click()
    await v.context.clock.runFor(1000)
    await heading(c, 'On the way to you')
    await rider.getByLabel('Customer PIN').fill(pin === '0000' ? '1111' : '0000')
    await rider.getByRole('button', { name: 'Delivered' }).click()
    await v.context.clock.runFor(1000)
    await see(rider, 'That PIN does not match')
    await rider.getByLabel('Customer PIN').fill(pin)
    await rider.screenshot({ path: 'e2e/shots/rider.png' })
    await rider.getByRole('button', { name: 'Delivered' }).click()
    await v.context.clock.runFor(1000)
    await heading(c, 'Delivered')
    await see(rider, '1 delivery today')
    return v
  },

  /** Every page on a phone and a desktop: loads, no sideways scroll, no console errors. */
  async pages() {
    const paths = ['/', '/k/auntie-dedes-pot', '/k/patty-republic?item=patty-01', '/studio', '/studio?make=pizza', '/cookbook', '/orders', '/account', '/checkout', '/work/kitchen', '/work/rider', '/nowhere']
    const visits = await Promise.all([true, false].map(async (mobile) => {
      const v = await visitor({ mobile })
      const p = await v.open('/')
      for (const path of paths) {
        await p.goto(path)
        await p.locator('main h1, main h2').first().waitFor({ state: 'attached' })
        if (path.includes('make=')) await p.waitForURL('**/studio/build')
        await v.context.clock.runFor(9000)
        await noSideScroll(p, `${path} (${mobile ? 'phone' : 'desktop'})`)
        await p.screenshot({ path: `e2e/shots/${mobile ? 'm' : 'd'}${path.replace(/[/?=]/g, '-')}.png`, fullPage: !/item=|make=/.test(path) })
      }
      return v
    }))
    return { context: { close: () => Promise.all(visits.map((v) => v.context.close())) }, problems: visits.flatMap((v) => v.problems) }
  },
}

const results = await Promise.all(Object.entries(flows).filter(([n]) => !only.length || only.includes(n)).map(async ([name, run]) => {
  const started = Date.now()
  const line = (mark, text = '') => console.log(`${mark} ${name} (${((Date.now() - started) / 1000).toFixed(1)}s)${text}`)
  try {
    const { context, problems } = await run()
    await context.close()
    if (problems.length) throw new Error(`console errors:\n  ${[...new Set(problems)].join('\n  ')}`)
    line('pass')
    return true
  } catch (e) {
    line('FAIL', `\n  ${e.message.split('\n').slice(0, 14).join('\n  ')}`)
    return false
  }
}))
await browser.close()
process.exit(results.every(Boolean) ? 0 : 1)
