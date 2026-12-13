import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

// みお屋のラムネからミオに出会い、電車でとなり町へ、そしてえんえんトンネル。
test('駄菓子屋、ビー玉、電車、えんえんトンネル', { timeout: 90000 }, async t => {
  const local = await createServer({cacheDir:'node_modules/.vite-errand-test',server:{host:'127.0.0.1',port:5191,hmr:false},logLevel:'error'})
  await local.listen()
  t.after(() => local.close())
  const browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL||'chrome',headless:true })
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:1280,height:760},locale:'ja-JP'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  page.setDefaultTimeout(8000)
  await mkdir('.check',{recursive:true})
  await page.goto('http://127.0.0.1:'+local.httpServer.address().port)
  await page.waitForFunction(()=>window.__summer?.renderer.info.render.calls>0)
    .catch(e=>{throw new Error(errors.join('\n')||e.message)})
  const key = value => page.keyboard.press(value)
  const snap = name => page.screenshot({path:'.check/'+name+'.png'})
  const read = () => page.evaluate(() => window.__summer.state)
  const go = async (x,z) => {
    await page.evaluate(([x,z])=>Object.assign(__summer.state,{x,z}),[x,z])
    await page.waitForTimeout(260)
  }
  // Leaf through a conversation until it offers choices or ends.
  const listen = async () => {
    for(let i=0;i<30;i++){
      const tk=await page.evaluate(()=>__summer.state.talk&&{choosing:__summer.state.talk.choosing})
      if(!tk||tk.choosing)return tk
      await key('e')
      await page.waitForTimeout(40)
    }
  }

  let s=await read()
  assert.equal(s.money,100)
  assert.match(await page.locator('#goal').innerText(),/みお屋/)

  // The dagashi shop: buy a ramune and keep its marble.
  await go(5.2,-13.2)
  assert.match((await read()).prompt.label,/おばあちゃん/)
  await key('e')
  await page.waitForSelector('#talk:not([hidden])')
  assert.equal((await listen()).choosing,true)
  await snap('dagashi')
  await key('1')
  await listen()
  s=await read()
  assert.equal(s.money,20)
  assert.equal(s.items.marble,1)
  assert.equal(s.story,1)
  await page.waitForSelector('#marble:not([hidden])')

  // The girl at the shrine.
  await go(-13.3,-0.2)
  assert.match((await read()).prompt.label,/？？？/)
  await key('e')
  await listen()
  assert.equal((await read()).story,2)
  await key('q')
  assert.equal((await read()).lens,true)
  await page.waitForSelector('#lens:not([hidden])')
  await key('q')

  // Notebook pages for errands and mysteries.
  await key('n')
  await page.waitForSelector('dialog .quests')
  assert.match(await page.locator('dialog').innerText(),/夏のかけら/)
  await key('f')
  await page.waitForSelector('dialog [data-do=zread]')
  assert.equal(await page.locator('dialog [data-do=zread]').count(),8)
  await key('Escape')

  // One stop by train to the next town, and back.
  await page.evaluate(()=>__summer.ride('beach'))
  await page.waitForSelector('#ride:not([hidden])')
  await page.waitForFunction(()=>__summer.state.zone==='beach'&&!__summer.state.ride,null,{timeout:12000})
  assert.equal((await read()).location,'汐見浜駅')
  await go(490,-26)
  assert.equal((await read()).location,'海の家 なぎさ')
  await snap('umi-no-ie')
  await page.evaluate(()=>__summer.ride('town'))
  await page.waitForFunction(()=>__summer.state.zone==='town'&&!__summer.state.ride,null,{timeout:12000})

  // At dusk the tunnel keeps folding back on itself.
  await page.evaluate(()=>{__summer.state.minutes=1080;__summer.enterTunnel('town')})
  assert.equal((await read()).zone,'tunnel')
  assert.equal(await page.evaluate(()=>__summer.tunnel.loops),0)
  await page.evaluate(()=>{__summer.state.z=300-61})
  await page.waitForFunction(()=>__summer.tunnel.loops===1)
  await snap('enen-tunnel')
  assert.deepEqual(errors,[])
})
