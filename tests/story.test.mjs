import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, stat } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

test('写真、音、ミケとの三日間と夕暮れ', { timeout: 90000 }, async t => {
  const local = await createServer({cacheDir:'node_modules/.vite-story-test',server:{host:'127.0.0.1',port:5189,hmr:false},logLevel:'error'})
  await local.listen()
  t.after(() => local.close())
  const browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL||'chrome',headless:true })
  t.after(() => browser.close())
  const page = await browser.newPage({viewport:{width:1440,height:810},locale:'ja-JP'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
  page.setDefaultTimeout(8000)
  await mkdir('.check',{recursive:true})
  await page.addInitScript(()=>{
    // Inspect only this game's Web Audio master, never any other sound source.
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(destination,...rest){
      if(destination===this.context.destination && this instanceof GainNode) window.testMaster=this
      return connect.call(this,destination,...rest)
    }
  })
  await page.goto('http://127.0.0.1:'+local.httpServer.address().port)
  const ready = async () => {
    await page.waitForFunction(()=>window.__summer?.renderer.info.render.calls>0)
      .catch(e=>{throw new Error(errors.join('\n')||e.message)})
    assert.deepEqual(errors,[])
  }
  await ready()
  const key = value => page.keyboard.press(value)
  const snap = name => page.screenshot({path:'.check/'+name+'.png'})
  const click = name => page.locator('[data-do='+name+']:visible').first().click()
  const read = () => page.evaluate(() => window.__summer.state)
  const arrive = async z => {
    await page.evaluate(z=>Object.assign(__summer.state,{x:0,z}),z)
    await page.waitForTimeout(260)
  }
  await key('p')
  await page.waitForSelector('#photo:not([hidden])')
  assert.equal(await page.evaluate(()=>__summer.hero.root.visible),false)
  await click('closer')
  assert.ok(await page.evaluate(()=>__summer.camera.fov<52))
  const download=page.waitForEvent('download')
  await click('shutter')
  const picture=await download
  assert.match(picture.suggestedFilename(),/\.png$/)
  await picture.saveAs('.check/photograph.png')
  assert.ok((await stat('.check/photograph.png')).size>80000)
  await key('Escape')
  assert.equal((await read()).photo,false)
  await page.waitForFunction(()=>window.testMaster?.context.state==='running')
  await click('sound')
  await page.waitForFunction(()=>window.testMaster.gain.value<.001)
  await click('sound')
  await page.waitForFunction(()=>window.testMaster.gain.value>.1)

  for(let day=1;day<=3;day++){
    await arrive(-46.7)
    assert.match((await read()).prompt.label,/釣/)
    await key('e')
    if(day===1){
      await page.waitForTimeout(250)
      await key('Space')
      await page.waitForFunction(()=>__summer.state.fishing==='miss')
      assert.equal((await read()).fishingDays,0)
      await click('reel')
      await page.waitForFunction(()=>__summer.state.fishing==='wait')
      await snap('fishing')
    }
    await page.waitForFunction(()=>__summer.state.fishing==='bite')
    if(day===2) await click('reel')
    else await key('Space')
    await page.waitForFunction(()=>__summer.state.fishing==='caught')
    assert.equal((await read()).fishingDays, day)
    if(day===1) {
      await page.waitForTimeout(790)
      await snap('caught')
    }
    await key('Escape')
    assert.equal((await read()).fishing,'')
    await key('j')
    await click('logbook')
    await page.waitForTimeout(250)
    await snap('logbook'+day)
    await click('evening')
    await page.waitForFunction(()=>__summer.state.minutes>=1050&&!__summer.state.panel)
    if(day<3){
      await key('j')
      await click('next')
      await page.waitForFunction(()=>__summer.state.minutes<600&&!__summer.state.panel)
    }
    assert.deepEqual(errors,[])
  }
  assert.ok((await read()).records.every(n=>n>0))
  await arrive(-48.3)
  assert.match((await read()).prompt.label,/ミケ/)
  await key('e')
  assert.equal((await read()).sitting,true)
  await page.waitForTimeout(5800)
  await snap('evening')
  await key('Escape')
  await page.reload()
  await ready()
  assert.equal((await read()).sawEvening,true)
  assert.equal((await read()).fishingDays,3)
  assert.deepEqual(errors,[])
})
