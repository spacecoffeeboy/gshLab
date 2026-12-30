import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const bank=JSON.parse(await readFile(new URL('../../content/quiz-bank.json',import.meta.url),'utf8')).questions;
const base=process.env.BROWSER_BASE_URL||'http://localhost:3040';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/start');
  const start=page.getByRole('button',{name:'Start Quiz',exact:true});assert.equal(await start.isDisabled(),false);assert.equal(await start.getAttribute('data-requires-selection'),'true');
  const steps=await page.locator('.level-choice').evaluateAll(els=>els.map(e=>{const a=e.getAnimations().find(a=>a.animationName==='subtle-stagger-in');return {delay:a?.effect.getTiming().delay,duration:a?.effect.getTiming().duration,enabled:!e.disabled};}));
  assert.deepEqual(steps.map(s=>s.delay),[0,45,90]);assert.ok(steps.every(s=>s.enabled&&s.duration===180));
  // Freeze the entry at its start: all options must still be visible and clickable.
  assert.ok(await page.locator('.level-choice').evaluateAll(els=>els.every(e=>{const a=e.getAnimations().find(a=>a.animationName==='subtle-stagger-in');a.pause();a.currentTime=0;return Number(getComputedStyle(e).opacity)>=.8&&getComputedStyle(e).pointerEvents!=='none';})));
  await page.getByRole('button',{name:/^Advanced/}).focus();
  assert.ok(await page.locator('.level-choice').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')));
  await page.keyboard.press('Enter');assert.equal(await start.isEnabled(),true);
  await page.getByRole('button',{name:'한국어',exact:true}).click();
  assert.ok(await page.locator('.level-choice').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')),'Language change must not restart cancelled entrance animation');
  await page.getByRole('button',{name:'English',exact:true}).click();
  await page.getByRole('button',{name:/^Time Attack/}).click();
  assert.ok(await page.locator('.level-choice').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')),'Mode change must not restart entrance animation');
  await page.getByRole('button',{name:/^No Time Limit/}).click();
  await start.click();await page.waitForURL('**/test');
  for(let i=0;i<7;i++){
   const id=await page.locator('.test-question').getAttribute('data-question-id'),q=bank.find(q=>q.id===id);
   assert.ok(await page.locator('.option').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')));
   await page.getByRole('button',{name:new RegExp('^'+q.correctOptionId+' ')}).click();
   await page.getByRole('button',{name:i===6?'See My Results':'Next Question',exact:true}).click();
  }
  await page.waitForURL('**/report');await page.locator('.report-stats').waitFor();
  const stats=await page.locator('.report-stats>div').evaluateAll(els=>els.map(e=>{const a=e.getAnimations().find(a=>a.animationName==='subtle-stagger-in');return {delay:a.effect.getTiming().delay,duration:a.effect.getTiming().duration};}));
  assert.deepEqual(stats.map(s=>s.delay),[0,35,70,105]);assert.ok(stats.every(s=>s.delay+s.duration<=285));
  assert.match(await page.locator('.report-score').innerText(),/7\s*\/ 7/);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.ok(await page.locator('.report-stats>div').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')));
  await page.getByRole('link',{name:'Try Another Quiz',exact:true}).click();await page.waitForURL('**/start');
  assert.ok(await page.locator('.level-choice').evaluateAll(els=>els.every(e=>getComputedStyle(e).animationName==='none')));
  await page.getByRole('button',{name:/^Advanced/}).click();assert.equal(await start.isEnabled(),true);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('PASS:390/1440 finite entry stagger, visible/clickable delayed items, keyboard cancels movement, language changes,7-question completion, static quiz options, immediate score, reduced-motion.');
}finally{await browser.close();}
