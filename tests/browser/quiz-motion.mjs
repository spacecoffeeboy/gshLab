import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const bank=JSON.parse(await readFile(new URL('../../content/quiz-bank.json',import.meta.url),'utf8')).questions;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.env.BROWSER_BASE_URL||'http://localhost:3023';
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  async function begin({timed=false,reduced=false}={}){
   await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
   await page.goto(base+'/start');
   await page.getByRole('button',{name:/^Advanced/}).click();
   assert.equal(await page.locator('.level-choice.is-selected').getAttribute('aria-pressed'),'true');
   const transition=await page.locator('.level-choice').first().evaluate(e=>{const s=getComputedStyle(e);return {properties:s.transitionProperty.split(', '),durations:s.transitionDuration.split(', ')};});
   if(reduced)assert.equal(transition.durations[0],'0s');else assert.equal(transition.durations[transition.properties.indexOf('background-color')],'0.15s');
   if(timed)await page.getByRole('button',{name:/^Time Attack/}).click();
   await page.getByRole('button',{name:'Start Quiz',exact:true}).click();await page.waitForURL('**/test');await page.locator('.test-question').waitFor();
   assert.equal(await page.locator('.quiz-entry').evaluate(e=>getComputedStyle(e).animationName),reduced?'none':'quiz-entry-in');
  }
  async function pick(correct){const id=await page.locator('.test-question').getAttribute('data-question-id'),q=bank.find(q=>q.id===id);const option=correct?q.options.find(o=>o.id===q.correctOptionId):q.options.find(o=>o.id!==q.correctOptionId);await page.getByRole('button',{name:new RegExp('^'+option.id+' ')}).click();}
  await begin();await pick(true);
  assert.equal(await page.locator('.answer-confetti i').count(),10);
  assert.equal(await page.locator('.answer-confetti').getAttribute('aria-hidden'),'true');
  assert.equal(await page.locator('.answer-confetti').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.waitForFunction(()=>!document.querySelector('.answer-confetti'));
  await page.getByRole('button',{name:'Next Question',exact:true}).click();await pick(false);
  assert.equal(await page.locator('.answer-confetti').count(),0);
  await begin({timed:true});await pick(true);
  assert.equal(await page.locator('.answer-confetti,.success-tick,.sample-correct').count(),0);
  await begin({reduced:true});await pick(true);
  await page.waitForFunction(()=>!document.querySelector('.answer-confetti'));
  assert.equal(await page.locator('.success-tick').count(),1);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('PASS: 390/1440 setup states/entry, correct-only finite confetti, no overflow, wrong/timed exclusions, reduced-motion with static feedback.');
}finally{await browser.close();}
