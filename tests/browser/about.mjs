import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3060';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base+'/');
  assert.equal(await page.title(),'RMNE- Little Fun to Korea');
  await page.getByRole('link',{name:'ABOUT',exact:true}).click();await page.waitForURL('**/about');
  assert.equal(await page.title(),'RMNE- Little Fun to Korea');
  assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('p[lang="ko"]').count(),3);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const copy=await page.locator('section>div').first().boundingBox(),mascot=await page.locator('[data-artwork="almenge"]').boundingBox();
  if(width>=768)assert.ok(mascot.x>=copy.x+copy.width,'Character right of copy');
  if([390,1440].includes(width))await page.screenshot({path:`test-results/about-${width}.png`,fullPage:true});
 }
 await page.locator('[data-artwork="almenge"]').scrollIntoViewIfNeeded();
 await page.waitForFunction(()=>document.querySelector('[data-artwork="almenge"]').dataset.active==='true');
 const question=page.locator('span').filter({hasText:/^\?$/});
 // Synchronize a sample in the looking-up window: question visible, pupil looking up.
 const state=await page.locator('main').evaluate(el=>{
  const anims=el.getAnimations({subtree:true});for(const a of anims){a.pause();a.currentTime=7400;}
  const q=[...el.querySelectorAll('span')].find(el=>el.textContent==='?');
  const opacity=getComputedStyle(q).opacity;
  const pupil=el.querySelector('[class*="pupils"]'),transform=getComputedStyle(pupil).transform;
  for(const a of anims)a.currentTime=2000;
  return {opacity,transform,rest:getComputedStyle(q).opacity};
 });
 assert.equal(state.opacity,'1');assert.match(state.transform,/-3\)/);assert.equal(state.rest,'0');
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await question.evaluate(el=>getComputedStyle(el).display),'none');
 assert.equal(await page.locator('[data-artwork="almenge"] [class*="pupils"]').first().evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.getByRole('link',{name:'Start Quiz',exact:true}).click();await page.waitForURL('**/start');
 assert.deepEqual(errors,[]);console.log('PASS: ABOUT nav, titles, EN/KO copy, four widths, responsive character, up-gaze/question timing, reduced motion, quiz entry.');
}finally{await browser.close();}
