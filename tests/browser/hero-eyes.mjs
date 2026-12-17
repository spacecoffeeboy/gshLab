import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.env.BROWSER_BASE_URL||'http://localhost:3054';
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/');
 for(const name of ['almenge','wifi','metro','grill']){
  const art=page.locator(`[data-artwork="${name}"]`);
  await art.waitFor();await page.waitForFunction(name=>document.querySelector(`[data-artwork="${name}"]`).dataset.active==='true',name);
 }
 const sampled=await page.locator('[data-artwork]').evaluateAll(arts=>arts.map(svg=>{
  const pupil=svg.querySelector('[class*="pupils"]'),anim=pupil.getAnimations()[0];
  const initial=getComputedStyle(pupil).transform;anim.pause();anim.currentTime=6200;
  return {name:svg.dataset.artwork,duration:anim.effect.getTiming().duration,initial,after:getComputedStyle(pupil).transform};
 }));
 assert.equal(new Set(sampled.map(x=>x.duration)).size,4);
 assert.equal(new Set(sampled.map(x=>x.after)).size,4);
 assert.ok(sampled.every(x=>x.initial!==x.after));
 // Offscreen artwork pauses via visibility boundary, not a frame loop.
 await page.locator('[data-artwork="almenge"]').evaluate(el=>el.style.transform='translateX(-5000px)');
 await page.waitForFunction(()=>document.querySelector('[data-artwork="almenge"]').dataset.active==='false');
 assert.equal(await page.locator('[data-artwork="almenge"] [class*="pupils"]').first().evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.ok((await page.locator('[class*="pupils"]').evaluateAll(els=>els.map(el=>getComputedStyle(el).animationName))).every(v=>v==='none'));
 await page.getByRole('link',{name:'Start Quiz',exact:true}).click();await page.waitForURL('**/start');
 assert.equal(await page.locator('.core-mascot').count(),1);
 assert.deepEqual(errors,[]);
 console.log('PASS: four distinct pupil patterns/durations; offscreen pause; reduced-motion static; quiz CTA unaffected.');
}finally{await browser.close();}
