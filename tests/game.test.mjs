import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const channel = process.env.BROWSER_CHANNEL || 'chrome'
const nextFrame = page => page.evaluate(() => new Promise(done =>
  requestAnimationFrame(() => requestAnimationFrame(() => done()))))

test('潮待ち坂を歩き、絵日記に記録する', { timeout: 90000 }, async t => {
  const server = await createServer({ cacheDir: 'node_modules/.vite-game-test', server: { port: 0, host: '127.0.0.1', hmr: false }, logLevel: 'error' })
  await server.listen()
  t.after(() => server.close())
  const browser = await chromium.launch({ channel, headless: true })
  t.after(() => browser.close())
  const errors = []
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'ja-JP' })
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && !msg.text().includes('404')) errors.push(msg.text())
  })
  await mkdir('.check', {recursive:true})
  async function snap(name) {
    await nextFrame(page)
    await page.screenshot({ path: '.check/' + name + '.png' })
    assert.deepEqual(errors, [])
  }
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port)
  await page.waitForFunction(() => window.__summer?.renderer.info.render.calls > 0, null, {timeout:12000})
    .catch(e => { throw new Error(errors.join('\n') || e.message) })
  const stats = await page.evaluate(() => {
    const {world, renderer} = __summer
    const blocked = []
    for(let z = 16.5; z >= -45; z -= .1) {
      const x = world.road(z)
      if (!world.canWalk(x,z) || !Number.isFinite(world.height(x,z))) blocked.push([x,z])
    }
    const approachable = world.sites.map(({x,z}) => {
      for(let i=-2; i<=2; i+=.5) for(let j=-2; j<=2; j+=.5)
        if (i*i + j*j <= 4 && world.canWalk(x+i,z+j)) return true
      return false
    })
    return {blocked,approachable,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  })
  t.diagnostic(JSON.stringify(stats))
  await snap('start')
  assert.deepEqual(stats.blocked, [])
  assert.deepEqual(stats.approachable, [true,true,true])
  await page.keyboard.down('w')
  await page.waitForFunction(() => __summer.state.z < 15, null, {timeout:5000})
  await page.keyboard.up('w')
  await page.keyboard.press('m')
  await page.waitForFunction(() => __summer.state.panel === 'map')
  await page.waitForTimeout(380)
  await snap('map')
  await page.keyboard.press('Escape')
  await page.evaluate(() => Object.assign(__summer.state, {x:-1.4,z:12}))
  await page.waitForTimeout(450)
  await page.keyboard.press('e')
  await page.waitForFunction(() => __summer.state.found.includes(0), null, {timeout:2200})
  await snap('stop')
  await page.keyboard.press('j')
  await page.waitForFunction(() => __summer.state.panel === 'journal')
  await page.waitForTimeout(400)
  await snap('journal')
  await page.keyboard.press('Escape')
  await page.reload()
  await page.waitForFunction(() => window.__summer?.state.found.includes(0), null, {timeout:10000})
  await page.setViewportSize({ width:390, height:844 })
  await snap('portrait')
  await page.setViewportSize({ width:1440, height:810 })
  for (const [name,x,z,dx] of [['temple',-3,.1,-314],['village',-2,-16,0],['sea',0,-42,0]]) {
    await page.keyboard.press('r')
    await page.evaluate(p => Object.assign(__summer.state, p), {x,z})
    if (dx) {
      await page.mouse.move(710,402)
      await page.mouse.down()
      await page.mouse.move(710+dx,402,{steps:5})
      await page.mouse.up()
    }
    await page.waitForTimeout(780)
    await snap(name)
  }
  await page.evaluate(() => __summer.actions('evening'))
  await page.waitForTimeout(1800)
  await snap('dusk')
  assert.ok(await page.evaluate(() => __summer.state.minutes >= 1050))
  await page.evaluate(() => __summer.actions('next'))
  await page.waitForTimeout(400)
  assert.equal(await page.evaluate(() => __summer.state.day), 4)
  if (existsSync('dist/index.html')) {
    await page.goto(pathToFileURL(resolve('dist/index.html')).href)
    await page.waitForSelector('#game canvas')
    await page.waitForTimeout(600)
    await snap('standalone')
    assert.equal(await page.evaluate(() => typeof window.__summer), 'undefined')
  }

  // A fresh visitor must be able to finish the diary using normal game controls.
  const walk = await browser.newPage({ viewport: {width:1280,height:720},locale:'ja-JP' })
  walk.on('pageerror', error => errors.push(error.message))
  await walk.goto('http://127.0.0.1:' + server.httpServer.address().port)
  await walk.waitForFunction(() => window.__summer?.renderer.info.render.calls > 0, null, {timeout:12000})
  const position = () => walk.evaluate(() => {
    const {x,z,prompt,found}=__summer.state
    return {x,z,prompt,found}
  })
  async function go(key,axis,sign,to) {
    await walk.keyboard.down('Shift')
    await walk.keyboard.down(key)
    try {
      await walk.waitForFunction(([axis,s,target]) => __summer.state[axis]*s >= target*s,[axis,sign,to],{timeout:9000})
    } catch(e) {
      throw new Error('Cannot reach '+to+' with '+key+' at '+JSON.stringify(await position()),{cause:e})
    } finally {
      await walk.keyboard.up(key)
      await walk.keyboard.up('Shift')
    }
  }
  async function collect(key,id) {
    await walk.keyboard.press(key)
    try {
      await walk.waitForFunction(n => __summer.state.found.includes(n),id,{timeout:2000})
    } catch(e) {
      throw new Error('Cannot collect '+id+' at '+JSON.stringify(await position()),{cause:e})
    }
    if (key==='Space') await walk.waitForTimeout(490)
  }
  const downHill = z => go('w','z',-1,z)
  await downHill(12.4)
  await collect('e',0)
  await collect('Space',3)
  await downHill(.2)
  await go('a','x',-1,-1.8)
  await collect('Space',4)
  await go('a','x',-1,-7.7)
  await collect('e',1)
  await go('d','x',1,-.07)
  await downHill(-38.4)
  await collect('Space',5)
  await downHill(-43.9)
  await collect('e',2)
  await walk.keyboard.press('j')
  await walk.locator('dialog[open]').waitFor({timeout:2000})
  await walk.screenshot({path:'.check/complete.png'})
  assert.equal((await position()).found.length, 6)
  await walk.reload()
  await walk.waitForFunction(() => window.__summer?.state.found.length===6,null,{timeout:10000})
  assert.deepEqual(errors, [])
})
