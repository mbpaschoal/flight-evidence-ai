const {chromium}=require('playwright')

const {tmpdir}=require('node:os')
const folder=__dirname
const video=process.argv.includes('--video'), english=process.argv.includes('--en')
async function main(){
 const browser=await chromium.launch()
 try{
 for(const width of video?[1360]:[1360,390]){
   const size={width,height:width===390?844:960}
   const ctx=await browser.newContext({viewport:size,...(video?{recordVideo:{dir:tmpdir(),size}}:{})})
   const p=await ctx.newPage()
   const pause=()=>p.waitForTimeout(video?2100:30)
   const get=id=>p.locator('[data-id="'+id+'"]')
   const click=async id=>{await get(id).click();await pause()}
   const shot=async name=>{if(!video)await p.screenshot({path:folder+'/'+name+(english?"-en-":"-")+width+'.png',fullPage:true})}
   await p.goto('http://127.0.0.1:8761/demo-01-v1-3/')
   await get('insurer').waitFor()
   if(english)await get('language').click()
   await p.evaluate(()=>document.fonts.ready)
   await pause()
   await shot('home')
   for(const id of ['insurer','pause','process','pause','process'])await click(id)
   await shot('queue')
   await get('date').selectOption('2025-06-30');await get('reason').selectOption('ticket')
   await pause()
   await click('correct')
   await p.locator('.weather-review').evaluate(el=>el.scrollIntoView({block:'center'}))
   await pause()
   await click('weather-past')
   await shot('weather')
   await click('weather-nearest')
   await p.locator('aside').scrollIntoViewIfNeeded()
   await pause()
   if(video)await p.evaluate(()=>window.scrollTo(0,0))
   for(const id of ['process','lawyer','review','case2','review'])await click(id)
   await p.locator('.weather-review').evaluate(el=>el.scrollIntoView({block:'center'}))
   await pause()
   await shot('review')
   await click('impact')
   await p.locator('.cost-presets button').last().click()
   await pause()
   await p.locator('.cost-comparison').scrollIntoViewIfNeeded()
   await pause()
   await click('expand')
   await shot('impact')
   await click('export')
   await click('reset')
   await ctx.close()
   if(video)await p.video().saveAs(folder+(english?'/walkthrough-en.webm':'/walkthrough.webm'))
 }
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
