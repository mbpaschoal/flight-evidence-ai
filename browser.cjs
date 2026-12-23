const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const url=process.argv[2] || 'http://127.0.0.1:8744/'
const model=JSON.parse(fs.readFileSync('dist/cases.json'))
async function check(){
  const browser=await chromium.launch({executablePath:process.env.CHROME})
  try {
    const ctx=await browser.newContext({viewport:{width:1360,height:920}})
    const p=await ctx.newPage()
    p.setDefaultTimeout(8000)
    const errors=[],foreign=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('blob:'))foreign.push(r.url())})
    const start=Date.now()
    const response=p.waitForResponse(r=>r.url().endsWith('/cases.json'))
    await p.goto(url)
    assert.deepEqual(await (await response).json(),model)
    const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:'docs/'+name+'.png',fullPage:true})}
    const width=async n=>{
      await p.setViewportSize({width:n,height:920})
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+n)
    }
    const click=text=>p.getByRole('button',{name:text,exact:true}).click()
    await p.locator('.row').first().waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await shot('desktop')
    for(const n of [1360,768,390,320]){
      await width(n)
      if(n===390)await shot('mobile')
      await p.locator('.primary').focus()
      await p.keyboard.press('Enter')
      await p.locator('aside').waitFor()
      await width(n)
      assert.equal(await p.locator('li').count(),6)
      assert.match(await p.locator('aside').innerText(),/95 min[\s\S]*25 min[\s\S]*4\/5[\s\S]*Falta a rotação/)
      await p.locator('li summary').first().focus()
      await p.keyboard.press('Enter')
      assert(await p.locator('li details p').first().isVisible())
      if(n===1360)await shot('timeline')
      if(n===390)await shot('mobile-timeline')
      await click('Ver UTC')
      assert.match(await p.locator('time').first().innerText(),/15\/06 03:05 UTC/)
      await click('EN')
      assert.match(await p.locator('aside').innerText(),/Cause undetermined/)
      for(const i of [0,1]){
        if(i)await click('June 15')
        const dl=p.waitForEvent('download')
        await p.locator('aside button').click()
        const report=JSON.parse(fs.readFileSync(await (await dl).path()))
        assert.deepEqual(report.trip,model.cases[i])
        assert.equal(report.language,'en')
      }
      assert.match(await p.locator('aside').innerText(),/Flight cancelled[\s\S]*5\/5/)
      await click('Home');await click('Investigation')
      assert.match(await p.locator('aside').innerText(),/Flight cancelled/)
      await click('Reset');await click('PT')
    }
    await p.locator('.row').last().click()
    assert.match(await p.locator('aside').innerText(),/Voo cancelado/)
    await click('Reiniciar')
    for(const bad of [null,structuredClone(model)]){
      if(bad)bad.cases[0].events[0].source='missing'
      await p.route('**/cases.json',r=>bad?r.fulfill({json:bad}):r.abort())
      await p.reload()
      await p.getByRole('alert').waitFor()
      await p.unroute('**/cases.json')
      await click('Tentar novamente')
      await p.locator('.row').first().waitFor()
    }
    assert.deepEqual(errors,[]);assert.deepEqual(foreign,[])
    assert.equal(await p.evaluate(()=>localStorage.length+sessionStorage.length),0)
    console.log(url,browser.version(),'PT/EN, four widths, keyboard, recovery, parity and downloads OK',Date.now()-start,'ms')
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
