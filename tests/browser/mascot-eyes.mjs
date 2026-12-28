import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
const bank=JSON.parse(await readFile(new URL('../../content/quiz-bank.json',import.meta.url),'utf8')).questions;
const base=process.env.BROWSER_BASE_URL||'http://localhost:3043';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const errors=[];await mkdir('test-results',{recursive:true});
async function waitState(page,state){await page.waitForFunction(value=>document.querySelector('[data-mascot="interactive"]')?.dataset.eyeState===value,state,{timeout:9000,polling:20});}
async function active(page,value=true){await page.waitForFunction(value=>document.querySelector('[data-mascot="interactive"]')?.dataset.motionActive===String(value),value);}
async function point(page,button,edge='center'){
 const b=await button.boundingBox();assert.ok(b);await page.mouse.move(edge==='left'?b.x+8:edge==='right'?b.x+b.width-8:b.x+b.width/2,b.y+b.height/2);await waitState(page,'track');
 await page.waitForTimeout(40);
 return page.locator('[data-mascot="interactive"]').evaluate(el=>Number.parseFloat(el.style.getPropertyValue('--eye-x')));
}
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/start');await active(page);
  const mascot=page.locator('[data-mascot="interactive"]');assert.equal(await mascot.getAttribute('aria-hidden'),'true');
  const size=await mascot.boundingBox();assert.ok(size.width===64||size.width===80);
  await waitState(page,'blink');await waitState(page,'idle');await waitState(page,'glance');
  await page.screenshot({path:`test-results/mascot-idle-${width}.png`,fullPage:true});
  const option=page.getByRole('button',{name:/^Advanced/});
  const left=await point(page,option,'left'),right=await point(page,option,'right');assert.ok(right>left,'Pupils follow pointer within a choice');
  await page.waitForTimeout(1200);assert.equal(await mascot.getAttribute('data-eye-state'),'track','Hover overrides idle timers');
  await page.screenshot({path:`test-results/mascot-track-${width}.png`,fullPage:true});
  await page.mouse.move(0,0);await waitState(page,'idle');
  await page.evaluate(()=>scrollTo(0,0));await page.keyboard.press('Tab');await option.focus();await active(page);await waitState(page,'track');
  await page.getByRole('link',{name:'Home',exact:true}).focus();await waitState(page,'idle');
  // A genuinely offscreen SVG pauses timers and clears any target.
  await mascot.evaluate(el=>el.style.transform='translateX(-5000px)');await active(page,false);await waitState(page,'idle');
  await mascot.evaluate(el=>el.style.transform='');await active(page);
  await point(page,option);await page.emulateMedia({reducedMotion:'reduce'});await active(page,false);await waitState(page,'idle');
  assert.equal(await mascot.locator('[class*="pupil"]').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
  await page.emulateMedia({reducedMotion:'no-preference'});await active(page);
  await option.click();await page.getByRole('button',{name:'한국어',exact:true}).click();await page.getByRole('button',{name:'퀴즈 시작',exact:true}).click();await page.waitForURL('**/test');await active(page);
  await point(page,page.locator('.option').first());assert.equal(await page.locator('.success-tick,.sample-correct,.is-wrong').count(),0,'Hover never reveals an answer');
  const before=await page.locator('.test-question').getAttribute('data-question-id'),q=bank.find(q=>q.id===before);
  await page.getByRole('button',{name:new RegExp('^'+q.correctOptionId+' ')}).click();await page.getByRole('button',{name:'다음 문제',exact:true}).click();
  assert.notEqual(await page.locator('.test-question').getAttribute('data-question-id'),before);
  await waitState(page,'idle');assert.equal(await page.locator('[data-mascot="interactive"]').count(),1,'Question change resets the old target');
  await page.goto(base+'/start');await page.getByRole('button',{name:/^Advanced/}).click();await page.getByRole('button',{name:/^Time Attack/}).click();await page.getByRole('button',{name:'Start Quiz',exact:true}).click();await page.waitForURL('**/test');await active(page);
  await point(page,page.locator('.option').first());await page.locator('.option').first().click();
  assert.equal(await page.locator('.success-tick,.sample-correct,.is-wrong,#question-explanation').count(),0,'Time Attack has no correctness animation or explanation');
  assert.equal(await page.getByRole('button',{name:'Submit & Next',exact:true}).isEnabled(),true);
  await page.close();
 }
 const touch=await browser.newPage({viewport:{width:390,height:900},hasTouch:true,isMobile:true});touch.on('pageerror',e=>errors.push(e.message));
 await touch.goto(base+'/start');await active(touch);await touch.getByRole('button',{name:/^Beginner/}).tap();await waitState(touch,'track');await waitState(touch,'idle');
 assert.equal(await touch.getByRole('button',{name:'Start Quiz',exact:true}).isEnabled(),true,'Touch feedback preserves selection');
 const touchMascot=touch.locator('[data-mascot="interactive"]');await touchMascot.evaluate(el=>el.style.transform='translateX(-5000px)');await active(touch,false);
 await touchMascot.evaluate(el=>el.style.transform='');await active(touch);await waitState(touch,'idle');
 await touch.close();assert.deepEqual(errors,[]);
 console.log('PASS: desktop/mobile idle blink/glance, priority pointer tracking, keyboard, touch release, offscreen/reduced-motion pause, question reset, Korean flow and no answer leaks in either mode.');
}finally{await browser.close();}
