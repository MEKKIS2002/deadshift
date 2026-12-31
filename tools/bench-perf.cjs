const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const path = require('node:path')

;(async () => {
 const browser = await chromium.launch({ channel: 'chrome' })
 try {
  const indexUrl = pathToFileURL(path.resolve('index.html')).href

  // 1. Cold boot time measurement (fresh page to home title)
  const bootPage = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const bootErrors = []
  bootPage.on('pageerror', e => bootErrors.push(e.message))
  const tBoot0 = performance.now()
  await bootPage.goto(indexUrl)
  await bootPage.waitForFunction(() => typeof home === 'function' && typeof enterBase === 'function' && typeof deploy === 'function' && typeof mode !== 'undefined')
  const bootMs = Math.round(performance.now() - tBoot0)
  await bootPage.close()

  const benchMap = async (map) => {
   const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
   const errors = []
   page.on('pageerror', e => errors.push(e.message))
   await page.goto(indexUrl)
   await page.waitForFunction(() => typeof enterBase === 'function' && typeof deploy === 'function')

   const tLoad0 = performance.now()
   await page.evaluate(m => {
    enterBase()
    profile.extractions = 6
    saveProfile()
    deploy(m)
    lab.f5 = true
   }, map)
   await page.waitForFunction(m => typeof mapName !== 'undefined' && mapName === m && time > 0.15, map, { timeout: 90000 })
   const deployMs = Math.round(performance.now() - tLoad0)

   // Idle frame measurement (default spawn, paused wave spawning)
   const idle = await page.evaluate(() => {
    let t = 0, d = 0
    const N = 20
    for (let i = 0; i < N; i++) {
     const t0 = performance.now(); tick(1 / 60); t += performance.now() - t0
     const d0 = performance.now(); draw(time); d += performance.now() - d0
    }
    return { idleTickMs: +(t / N).toFixed(2), idleDrawMs: +(d / N).toFixed(2) }
   })

   // 100-zombie stress measurement (indoors / dense area per map)
   const stress = await page.evaluate(m => {
    if (m === 'westbridge') { p.x = westX + 2200; p.y = westY + 1350 }
    if (m === 'city') { p.x = precinct.x + 160; p.y = precinct.y + 220 }
    if (m === 'sunburn') { p.x = sunX + 400; p.y = sunY + 300 }
    for (let i = 0; i < 100; i++) {
     const zm = spawnOne(false, true, i % 4, { x: p.x + ((i % 10) - 5) * 38, y: p.y + (Math.floor(i / 10) - 5) * 38, street: true })
     if (zm) zm.tracking = true
    }
    const probes = ['prepareView', 'world', 'darkness', 'shadows', 'roomOcclusion', 'drawInfected', 'separateInfected', 'chase', 'drawWeather', 'ambientScene', 'nightStreets', 'westDetails', 'westBeltArt', 'westTravelators']
    const acc = Object.fromEntries(probes.map(k => [k, 0]))
    const orig = {}
    for (const k of probes) {
     const fn = window[k]
     if (typeof fn !== 'function') continue
     orig[k] = fn
     window[k] = (...a) => {
      const s = performance.now()
      const r = fn(...a)
      acc[k] += performance.now() - s
      return r
     }
    }
    let tickT = 0, drawT = 0
    const N = 30
    for (let i = 0; i < N; i++) {
     p.x += 1.6
     mouse.x = 480 + Math.cos(i) * 220
     mouse.y = 270 + Math.sin(i) * 120
     const t0 = performance.now(); tick(1 / 60); tickT += performance.now() - t0
     const d0 = performance.now(); draw(time); drawT += performance.now() - d0
    }
    for (const [k, fn] of Object.entries(orig)) window[k] = fn
    const out = {
     zombies: z.length,
     tickMs: +(tickT / N).toFixed(2),
     drawMs: +(drawT / N).toFixed(2),
     totalMs: +((tickT + drawT) / N).toFixed(2),
     estFps: +Math.min(240, 1000 / Math.max(0.1, (tickT + drawT) / N)).toFixed(1)
    }
    for (const k of probes) if (acc[k] > 0.005) out[k] = +(acc[k] / N).toFixed(2)
    return out
   }, map)

   await page.close()
   assert.deepEqual(errors, [], `Page errors on ${map}`)
   return { map, deployMs, ...idle, ...stress }
  }

  const results = []
  for (const map of ['city', 'sunburn', 'westbridge']) results.push(await benchMap(map))

  assert.deepEqual(bootErrors, [], 'Boot page errors')
  console.log(JSON.stringify({ bootMs, maps: results }, null, 2))
 } finally {
  await browser.close()
 }
})()
