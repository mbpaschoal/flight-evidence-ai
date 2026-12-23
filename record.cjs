const {chromium}=require('playwright')
async function record(){
  const browser=await chromium.launch()
  try{
    const size={width:1360,height:960}
    const context=await browser.newContext({viewport:size,recordVideo:{dir:require('node:os').tmpdir(),size}})
    const p=await context.newPage()
    const hold=()=>p.waitForTimeout(2600)
    const click=async name=>{await p.getByRole('button',{name,exact:true}).click();await hold()}
    await p.goto('http://127.0.0.1:8744/')
    await p.locator('.row').first().waitFor()
    await hold()
    await click('Investigar voo ↗')
    await p.locator('li summary').first().click()
    await hold()
    await click('Ver UTC')
    await p.locator('li').last().scrollIntoViewIfNeeded()
    await hold()
    await click('Baixar relatório · JSON ↓')
    await click('15 de junho')
    await click('EN')
    await click('Reset')
    await context.close()
    await p.video().saveAs('docs/demo.webm')
    await p.video().delete()
  }finally{await browser.close()}
}
record().catch(e=>{console.error(e);process.exitCode=1})
