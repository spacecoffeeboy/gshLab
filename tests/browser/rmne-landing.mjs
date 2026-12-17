import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3052';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
await mkdir('test-results',{recursive:true});
try{
 for(const width of [320,390,767,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  for(const route of ['/','/landing-b']){
   assert.equal((await page.goto(base+route)).status(),200);
   await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.evaluate(()=>[...document.fonts].some(f=>f.family.includes('Bricolage Grotesque Variable')&&f.status==='loaded')),'New font actually loaded');
   await page.getByRole('heading',{level:1,name:'Get a little closer to Korea. One quiz at a time.'}).waitFor();
   assert.equal(await page.locator('h1').count(),1);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
   assert.ok(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth)));
   assert.equal(await page.locator('img[src*="gari"],img[src*="roro"]').count(),0);
   if([390,1440].includes(width))assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'No forced hero scroll');
   const cta=page.getByRole('link',{name:'Start Quiz',exact:true}),box=await cta.boundingBox();
   assert.equal(await cta.getAttribute('href'),'/start');assert.ok(box.height>=48);
   const title=await page.locator('h1').boundingBox();
   const wifi=await page.locator('[data-artwork="wifi"]').boundingBox(),grill=await page.locator('[data-artwork="grill"]').boundingBox();
   if(width>=768)assert.ok(wifi.x>=grill.x+grill.width||grill.x>=wifi.x+wifi.width||wifi.y>=grill.y+grill.height||grill.y>=wifi.y+wifi.height,`Grill and WiFi separated at ${width}`);
   const loop=page.locator('[data-artwork="metro"] [data-line="2"] path');
   assert.match(await loop.getAttribute('d'),/Z$/,'Line 2 includes its bottom return and closes');
   assert.equal(await loop.getAttribute('stroke-width'),'30');
   if(width>=768)assert.ok(await loop.evaluate(el=>{const svg=el.ownerSVGElement,p=new DOMPoint(250,330).matrixTransform(svg.getScreenCTM()),clip=document.querySelector('main').getBoundingClientRect();return p.x>0&&p.x<innerWidth&&p.y>clip.top&&p.y<clip.bottom;}),'Bottom of loop visible');
   for(const path of await page.locator('[data-artwork="metro"] path').all())assert.doesNotMatch(await path.getAttribute('d'),/[LCAST]/i,'No diagonal segments or arbitrary curves');
   for(const asset of ['wifi','metro','grill']){
    if(width<768){assert.equal(await page.locator(`[data-artwork="${asset}"]`).isVisible(),false);continue;}
    const rect=await page.locator(`[data-artwork="${asset}"]`).boundingBox();
    for(const pupil of await page.locator(`[data-artwork="${asset}"] [class*="pupils"]`).all()){
     const eye=await pupil.boundingBox();const clip=await page.locator('main').boundingBox();
     assert.ok(eye.x>=0&&eye.x+eye.width<=width&&eye.y>=clip.y&&eye.y+eye.height<=clip.y+clip.height,`${asset} pupils fully visible at ${width}`);
    }
    const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
    assert.equal(overlap(rect,box),false,`${asset} CTA clear at ${width}`);
    assert.equal(overlap(rect,title),false,`${asset} title clear at ${width}`);
   }
   if(route==='/'&&[390,1440].includes(width))await page.screenshot({path:`test-results/almenge-hero-${width}.png`,fullPage:true});
   await cta.click();await page.waitForURL('**/start');assert.equal(await page.locator('.companion-intro .core-mascot').count(),1);
   await page.getByRole('link',{name:'Home',exact:true}).first().click();await page.waitForURL(base+'/');
  }
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.goto(base+'/');await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Tab');
 assert.equal(await page.getByRole('link',{name:'Start Quiz',exact:true}).evaluate(el=>el===document.activeElement),true);
 await page.keyboard.press('Enter');await page.waitForURL('**/start');
 await page.goto(base+'/');await page.locator('main').evaluate(el=>el.style.zoom='2');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 console.log('PASS: both landing URLs, six widths, artwork separation, no birds, keyboard CTA, home/start navigation, 200% zoom.');
}finally{await browser.close();}
