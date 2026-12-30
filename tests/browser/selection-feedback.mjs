import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
const bank=JSON.parse(await readFile(new URL('../../content/quiz-bank.json',import.meta.url),'utf8')).questions;
const base=process.env.BROWSER_BASE_URL||'http://localhost:3053';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
await mkdir('test-results/selection-feedback',{recursive:true});
const errors=[];
async function recordMotion(page){await page.addInitScript(()=>{window.__selectionMotion=[];const animate=Element.prototype.animate;Element.prototype.animate=function(...args){const animation=animate.apply(this,args);window.__selectionMotion.push({element:this,animation});return animation;};});}
async function warning(page,button,message){
 const previous=await button.evaluate(e=>window.__selectionMotion.filter(n=>n.element===e&&n.animation.id==='selection-required').length);
 await button.click();
 const motion=await button.evaluate(e=>window.__selectionMotion.filter(n=>n.element===e&&n.animation.id==='selection-required').map(n=>({duration:n.animation.effect.getTiming().duration,frames:n.animation.effect.getKeyframes().map(k=>k.translate)})));
 assert.equal(motion.length,previous+1,'One finite nudge after each invalid attempt');const latest=motion.at(-1);assert.equal(latest.duration,240);assert.ok(latest.frames.some(value=>parseFloat(value)===-3));
 assert.equal(await message.getAttribute('role'),'alert');
 assert.equal(await message.evaluate(e=>getComputedStyle(e).color),'rgb(255, 138, 128)');
 assert.equal(await button.getAttribute('aria-describedby'),await message.getAttribute('id'));
 await button.click();assert.equal(await button.evaluate(e=>window.__selectionMotion.filter(n=>n.element===e&&n.animation.id==='selection-required').length),previous+2,'Repeated invalid attempts restart feedback');assert.ok(await button.evaluate(e=>e.getAnimations().filter(a=>a.id==='selection-required').length<=1),'Motion never stacks');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Nudge does not cause horizontal overflow');
}
try{
 for(const width of [320,375,768,1440])for(const lang of ['en','ko'])for(const mode of ['standard','time-attack']){
  const page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>errors.push(e.message));await recordMotion(page);
  await page.goto(base+'/start');await page.waitForLoadState('networkidle');if(lang==='ko')await page.getByRole('button',{name:'한국어',exact:true}).click();
  const start=page.getByRole('button',{name:lang==='en'?'Start Quiz':'퀴즈 시작',exact:true}),levelHint=page.locator('#level-selection-status');
  assert.equal(await levelHint.count(),0,'No unsolicited selection instruction before an attempt');assert.equal(await start.getAttribute('aria-describedby'),null);await warning(page,start,levelHint);assert.equal(new URL(page.url()).pathname,'/start');
  await page.getByRole('button',{name:lang==='en'?/Advanced/:/고급/}).click();assert.equal(await levelHint.getAttribute('role'),'status');assert.equal(await page.locator('.selection-required-message').count(),0);
  if(mode==='time-attack')await page.getByRole('button',{name:lang==='en'?/Time Attack/:/시간 제한 도전/}).click();
  await start.click();await page.waitForURL('**/test');await page.locator('.option').first().waitFor();
  const action=page.locator('.test-navigation .primary'),hint=page.locator('#quiz-selection-hint'),question=page.locator('.test-question');
  const id=await question.getAttribute('data-question-id');
  assert.equal(await hint.count(),0,'No initial answer-selection instruction in either mode');assert.equal(await action.getAttribute('aria-describedby'),null);
  if(mode==='standard'){const explanation=page.getByRole('button',{name:lang==='en'?'View Explanation':'해설 보기',exact:true});assert.equal(await explanation.isDisabled(),false);if(width===375){await explanation.focus();await page.keyboard.press('Enter');assert.equal(await hint.getAttribute('role'),'alert');}await warning(page,explanation,hint);assert.equal(await explanation.getAttribute('aria-expanded'),'false');assert.equal(await page.locator('#question-explanation').isVisible(),false,'Missing answer never reveals explanation');assert.equal(await page.locator('.test-progress').getAttribute('aria-valuenow'),'0');}
  await warning(page,action,hint);assert.equal(await question.getAttribute('data-question-id'),id,'Invalid action keeps the current question');
  assert.equal(await page.locator('.test-progress').getAttribute('aria-valuenow'),'0');assert.equal(await page.locator('.sample-correct,.is-wrong').count(),0,'Invalid action never grades');
  if(width===375&&lang==='en')await page.screenshot({path:`test-results/selection-feedback/quiz-${mode}.png`,fullPage:true});
  const q=bank.find(q=>q.id===id),correct=q.options.findIndex(o=>o.id===q.correctOptionId);await page.locator('.option').nth(correct).click();
  assert.equal(await page.locator('.selection-required-message').count(),0,'Valid pick immediately clears warning');if(mode==='standard'){assert.equal(await hint.getAttribute('role'),'status');const explanation=page.getByRole('button',{name:lang==='en'?'View Explanation':'해설 보기',exact:true});await explanation.click();assert.equal(await page.locator('#question-explanation').isVisible(),true);await page.getByRole('button',{name:lang==='en'?'Hide Explanation':'해설 접기',exact:true}).click();assert.equal(await page.locator('#question-explanation').isVisible(),false);}else{assert.equal(await hint.count(),0,'No redundant text below a selected timed answer');assert.equal(await page.locator('.selection-label').innerText(),lang==='en'?'Selected':'선택','The in-button selection label stays');assert.equal(await action.getAttribute('aria-describedby'),null);}
  assert.equal(await page.locator('.test-progress').getAttribute('aria-valuenow'),mode==='standard'?'1':'0');
  if(mode==='time-attack')assert.equal(await page.locator('.sample-correct,.is-wrong').count(),0,'Timed draft stays ungraded');
  await action.click();await page.waitForFunction(old=>document.querySelector('.test-question')?.dataset.questionId!==old,id);
  assert.equal(await page.locator('.selection-required-message').count(),0,'Warning does not leak to next question');assert.equal(await hint.count(),0,'Next unanswered question also starts without an instruction');assert.equal(await action.getAttribute('aria-describedby'),null);assert.equal(await page.locator('.test-progress').getAttribute('aria-valuenow'),'1');
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:375,height:900}});page.on('pageerror',e=>errors.push(e.message));await page.goto(base+'/start');await page.waitForLoadState('networkidle');
 const start=page.getByRole('button',{name:'Start Quiz',exact:true});await start.focus();await page.keyboard.press('Enter');assert.equal(await page.locator('#level-selection-status').getAttribute('role'),'alert');
 await page.waitForTimeout(280);assert.equal(await start.evaluate(e=>e.getAnimations().filter(a=>a.id==='selection-required').length),0,'Nudge ends without a repeating timer');
 await page.emulateMedia({reducedMotion:'reduce'});await start.focus();await page.keyboard.press('Space');assert.equal(await start.evaluate(e=>e.getAnimations().filter(a=>a.id==='selection-required').length),0);assert.equal(await page.locator('#level-selection-status').evaluate(e=>getComputedStyle(e).color),'rgb(255, 138, 128)');
 await page.close();
 const touch=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true});await touch.goto(base+'/start');await touch.waitForLoadState('networkidle');await touch.getByRole('button',{name:'Start Quiz',exact:true}).tap();assert.equal(await touch.locator('#level-selection-status').getAttribute('role'),'alert');assert.equal(new URL(touch.url()).pathname,'/start');await touch.getByRole('button',{name:/^Advanced/}).tap();await touch.getByRole('button',{name:'Start Quiz',exact:true}).tap();await touch.locator('.option').first().waitFor();await touch.getByRole('button',{name:'View Explanation',exact:true}).tap();assert.equal(await touch.locator('#quiz-selection-hint').getAttribute('role'),'alert');assert.equal(await touch.locator('#question-explanation').isVisible(),false);assert.equal(await touch.locator('.test-progress').getAttribute('aria-valuenow'),'0');await touch.close();
 assert.deepEqual(errors,[]);console.log('PASS: missing selection feedback at 320/375/768/1440, EN/KO, both modes; repeated finite nudge/red alert; guarded routing/submission, warning reset, keyboard/touch and reduced motion.');
}finally{await browser.close();}
