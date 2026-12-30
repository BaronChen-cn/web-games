const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {topics}=require('../../scripts/features.cjs')
const base=process.argv[2]||'http://127.0.0.1:8794/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const ctx=await browser.newContext({viewport:{width:375,height:812},hasTouch:true,locale:'en-US'})
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
  const targets=['en/',...topics.flatMap(t=>['en/'+t.slug+'/',...t.ids.flatMap(k=>[k+'/','en/'+k+'/','en/guide/'+k+'/'])])]
  const errors=[]
  async function test(url){
   const page=await ctx.newPage()
   page.setDefaultTimeout(6000)
   const failures=[]
   page.on('pageerror',e=>failures.push(e.message))
   try{
    const res=await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:30000})
    assert.equal(res.status(),200)
    const isGame=await page.locator('#stage').count()
    if(isGame){
     assert(await page.locator('script[src*="studio2"]').count())
     if(url.startsWith('en/'))assert.equal(await page.locator('nav[aria-label="More games"] a').count(),2)
     if(!url.includes('market'))await page.locator('#actions button').first().click()
     await page.tap('#stage',{position:{x:90,y:180}})
     await page.click('#pause')
     await page.click('#again')
    }else if(url==='en/'){
     assert.equal(await page.locator('nav[aria-label="Game collections"] a').count(),2)
    }else{
     await page.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth>0))
     assert(await page.locator('a.play').count())
     assert.equal(await page.locator('h1').count(),1)
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow')
    if(process.env.SHOTS)await page.screenshot({path:'/tmp/five-'+url.replaceAll('/','-')+'.png'})
    assert.deepEqual(failures,[])
   }finally{await page.close()}
  }
  async function worker(){
   while(targets.length){
    const url=targets.shift()
    for(let i=0;i<3;i++){
     try{await test(url);console.log('OK',url);break}
     catch(e){if(i===2)errors.push([url,e.message.slice(0,160)])}
    }
   }
  }
  await Promise.all(Array.from({length:4},worker))
  assert.deepEqual(errors,[])
  const desktop=await ctx.newPage()
  await desktop.setViewportSize({width:1440,height:900})
  for(const t of topics){
   await desktop.goto(base+'en/')
   await desktop.click('nav.collections a[href="/en/'+t.slug+'/"]')
   const id=t.ids[0]
   await desktop.click('a[href="/en/guide/'+id+'/"]')
   await desktop.locator('a.play').first().click()
   await desktop.waitForSelector('#stage')
   assert.equal(desktop.url(),base+'en/'+id+'/')
   console.log('Desktop path OK',t.slug)
  }
 }finally{await browser.close()}
})()
