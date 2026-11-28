import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
const bank=JSON.parse(await readFile(new URL('../../content/quiz-bank.json',import.meta.url),'utf8')).questions;
const english=JSON.parse(await readFile(new URL('../../content/quiz-bank-en.json',import.meta.url),'utf8')).questions;
const base=process.env.BROWSER_BASE_URL||'http://localhost:3023';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const errors=[];await mkdir('test-results',{recursive:true});
const words={en:{levels:{Beginner:'Beginner',Intermediate:'Intermediate',Advanced:'Advanced'},start:'Start quiz',view:'View explanation',next:'Next question',finish:'See my results',submit:'Submit & next',submitEnd:'Submit & see results',retry:'Try another quiz',timed:'Time Attack'},ko:{levels:{Beginner:'초급',Intermediate:'중급',Advanced:'고급'},start:'퀴즈 시작',view:'해설 보기',next:'다음 문제',finish:'결과 보기',submit:'제출하고 다음으로',submitEnd:'제출하고 결과 보기',retry:'다른 퀴즈 풀기',timed:'시간 제한 도전'}};
async function fits(page,label){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,label);}
async function capture(page,name){await page.evaluate(()=>document.fonts.ready);await page.mouse.move(0,0);await page.screenshot({path:`test-results/${name}.png`,fullPage:true,animations:'disabled'});}
async function init(page){page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw Error('No persistence');}});});}
async function begin(page,label,mode='standard',language='en'){
 await page.goto(base+'/landing-b');await page.getByRole('link',{name:'Start quiz',exact:true}).click();await page.waitForURL('**/start');
 await page.getByRole('heading',{name:'Find your starting point.',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:'Start quiz',exact:true}).isDisabled(),true);
 if(language==='ko')await page.getByRole('button',{name:'한국어',exact:true}).click();
 await page.getByRole('button',{name:new RegExp('^'+words[language].levels[label])}).click();
 if(mode==='time-attack')await page.getByRole('button',{name:new RegExp('^'+words[language].timed)}).click();
 if(language==='ko')await capture(page,`level-bridge-${page.viewportSize().width}-ko`);
 await page.getByRole('button',{name:words[language].start,exact:true}).click();await page.waitForURL('**/test');
 await page.locator('.test-question').waitFor();
 assert.equal(await page.locator('main').getAttribute('lang'),language);
}
async function current(page,language='en'){
 const id=await page.locator('.test-question').getAttribute('data-question-id'),q=bank.find(q=>q.id===id);assert.ok(q);
 assert.equal(await page.locator('.test-question h1').innerText(),language==='en'?english[id].prompt:q.prompt);return q;
}
async function complete(page,label,total,width,language='en'){
 const w=words[language];await begin(page,label,'standard',language);const seen=new Set();let expected=0;
 for(let i=0;i<total;i++){
  assert.equal(await page.locator('[data-mascot-pose]').count(),0,'No companion distracts from an unanswered question');
  const q=await current(page,language);assert.ok(!seen.has(q.id));seen.add(q.id);assert.equal(q.level,{Beginner:'beginner',Intermediate:'intermediate',Advanced:'advanced'}[label]);
  assert.equal(await page.getByRole('button',{name:w.view,exact:true}).isDisabled(),true);
  const option=i===0?q.options.find(o=>o.id!==q.correctOptionId):q.options.find(o=>o.id===q.correctOptionId);if(option.id===q.correctOptionId)expected++;
  await page.getByRole('button',{name:new RegExp('^'+option.id+' ')}).click();assert.equal(await page.locator('.success-tick').count(),1);
  assert.equal(await page.getByRole('button',{name:new RegExp('^'+option.id+' ')}).isDisabled(),true,'Standard answers lock immediately');
  if(i===0){
   await page.waitForFunction(()=>['.sample-correct','.is-wrong'].every(selector=>getComputedStyle(document.querySelector(selector)).backgroundColor==='rgb(245, 246, 250)'));
   assert.equal(await page.locator('.sample-correct').evaluate(el=>getComputedStyle(el).borderTopWidth),'0px','Answer feedback has no decorative outline');
   assert.equal(await page.locator('.sample-correct').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(245, 246, 250)','Correct state uses the shared grey surface');
   assert.equal(await page.locator('.is-wrong').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(245, 246, 250)','Incorrect state reuses the same grey surface');
   await page.getByRole('button',{name:w.view,exact:true}).click();await page.locator('#question-explanation').waitFor();assert.equal(page.url(),base+'/test');
   assert.ok(await page.evaluate(()=>document.querySelector('#question-explanation').getBoundingClientRect().top>=document.querySelector('.test-question').getBoundingClientRect().bottom));
   assert.equal(await page.locator('[data-mascot-pose="gari-wave"]').count(),1);
   assert.ok(await page.locator('.explanation-heading').evaluate(el=>{const [title,art]=el.children;return title.getBoundingClientRect().right<=art.getBoundingClientRect().left;}),'Companion does not overlap the explanation title');
   await fits(page,`question ${width}`);if([390,1440].includes(width))await capture(page,`level-question-${width}-${language}`);
  }
  await page.getByRole('button',{name:i===total-1?w.finish:w.next,exact:true}).click();
 }
 await page.waitForURL('**/report');await page.locator('.report-score').waitFor();
 assert.equal(await page.locator('[data-mascot-pose="roro-wink"]').count(),1,'Completed attempt gets a companion regardless of score');
 assert.ok(await page.locator('.report-score-row').evaluate(el=>el.firstElementChild.getBoundingClientRect().right<=el.lastElementChild.getBoundingClientRect().left),'Report companion does not overlap score');
 assert.match(await page.locator('.report-score').innerText(),new RegExp(`${expected}\\s*/ ${total}`));
 assert.match(await page.locator('.report-score-caption').innerText(),new RegExp(w.levels[label]));assert.equal(await page.locator('.report-review-item').count(),total);
 await page.locator('.report-review-item').first().locator('summary').click();await page.locator('.review-explanation').first().waitFor();await fits(page,`report ${width}`);
 if([390,1440].includes(width))await capture(page,`level-report-${width}-${language}`);
 if(width===390){
  await page.locator('main').evaluate(el=>el.style.zoom='2');await fits(page,'report at 200%');
  assert.equal(await page.locator('[data-mascot-pose="roro-wink"]').isVisible(),false,'Narrow reading space prioritizes enlarged text');
  await page.locator('main').evaluate(el=>el.style.zoom='');
 }
 if(language==='ko'){
  assert.equal(await page.getByRole('banner').getAttribute('lang'),'ko');assert.equal(await page.locator('footer').getAttribute('lang'),'ko');
  await page.getByRole('heading',{name:'한국 알아보기 결과',exact:true}).waitFor();
 }
 await page.getByRole('link',{name:w.retry,exact:true}).click();await page.waitForURL('**/start');
 await page.getByRole('button',{name:new RegExp('^'+w.levels.Advanced)}).click();await page.getByRole('button',{name:w.start,exact:true}).click();await page.waitForURL('**/test');
 assert.equal(await page.getByRole('button',{name:w.next,exact:true}).isDisabled(),true,'New attempt resets answer state');
 await page.reload();await page.getByRole('heading',{name:'Choose your starting point first.'}).waitFor();
 await page.goto(base+'/report');await page.getByRole('heading',{name:'A little discovery starts with a quiz.'}).waitFor();
}
try{
 const page=await browser.newPage();await init(page);
 for(const width of [320,360,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});await page.goto(base+'/start');await page.evaluate(()=>document.fonts.ready);await fits(page,`bridge ${width}`);
  assert.equal(await page.locator('.level-choice').count(),3);
  assert.equal(await page.locator('.level-choice').first().evaluate(e=>getComputedStyle(e).borderTopWidth),'0px');
  assert.equal(await page.locator('h1').evaluate(e=>getComputedStyle(e).fontFamily.includes('Roboto')),true);
  assert.equal(await page.locator('body').evaluate(e=>getComputedStyle(e).color),'rgb(23, 24, 28)');
  const button=page.getByRole('button',{name:'Start quiz',exact:true});assert.ok(await button.evaluate(e=>e.getBoundingClientRect().height>=48));
  if([390,1440].includes(width))await capture(page,`level-bridge-${width}`);
  await complete(page,'Advanced',7,width);
 }
 await page.setViewportSize({width:390,height:900});await complete(page,'Beginner',15,390);
 await page.setViewportSize({width:1440,height:900});await complete(page,'Intermediate',15,1440);await complete(page,'Advanced',7,1440,'ko');
 const timed=await browser.newPage({viewport:{width:390,height:900}});await init(timed);await timed.clock.install();await begin(timed,'Beginner','time-attack');
 const q=await current(timed),wrong=q.options.find(o=>o.id!==q.correctOptionId);
 await timed.getByRole('button',{name:new RegExp('^'+wrong.id+' ')}).click();await timed.getByRole('button',{name:new RegExp('^'+q.correctOptionId+' ')}).click();
 assert.equal(await timed.getByRole('button',{name:new RegExp('^'+q.correctOptionId+' ')}).getAttribute('aria-pressed'),'true');
 assert.equal(await timed.locator('[data-mascot-pose]').count(),0);
 assert.equal(await timed.locator('.success-tick,.sample-correct,.is-wrong,#question-explanation').count(),0,'No answer feedback or explanation in Time Attack');
 assert.equal(await timed.getByRole('progressbar',{name:'Questions submitted',exact:true}).getAttribute('aria-valuenow'),'0','Selecting does not submit');
 const meter=timed.getByRole('progressbar',{name:'Time remaining',exact:true}),initial=Number(await meter.getAttribute('aria-valuenow'));assert.ok(initial>170&&initial<=180);
 await timed.clock.fastForward(60000);assert.ok(Number(await meter.getAttribute('aria-valuenow'))<initial-50);
 await capture(timed,'level-time-attack-390');await timed.getByRole('button',{name:'Submit & next',exact:true}).click();
 await timed.getByText('Question 2 of 15',{exact:true}).waitFor();assert.ok(Number(await meter.getAttribute('aria-valuenow'))<initial-50);
 const draft=await current(timed);await timed.getByRole('button',{name:new RegExp('^'+draft.correctOptionId+' ')}).click();
 await timed.clock.fastForward(121000);await timed.waitForURL('**/report');await timed.locator('.report-score').waitFor();
 assert.equal(await timed.locator('[data-mascot-pose]').count(),0,'No celebratory companion on timeout');
 assert.match(await timed.locator('.report-score').innerText(),/1\s*\/ 15/);assert.match(await timed.locator('.report-stats').innerText(),/Not answered\s*14/);await fits(timed,'timeout report');await capture(timed,'level-timeout-report-390');
 await begin(timed,'Advanced','time-attack','ko');
 for(let i=0;i<7;i++){
  const item=await current(timed,'ko');await timed.getByRole('button',{name:new RegExp('^'+item.correctOptionId+' ')}).click();
  assert.equal(await timed.locator('.success-tick,#question-explanation').count(),0);
  await timed.getByRole('button',{name:i===6?'제출하고 결과 보기':'제출하고 다음으로',exact:true}).click();
 }
 await timed.waitForURL('**/report');await timed.locator('.report-score').waitFor();assert.match(await timed.locator('.report-score').innerText(),/7\s*\/ 7/);
 await timed.locator('.report-review-item').first().locator('summary').click();await timed.locator('.review-explanation').first().waitFor();
 await timed.getByRole('heading',{name:'한국 알아보기 결과',exact:true}).waitFor();
 await page.goto(base+'/start');await page.evaluate(()=>{document.querySelector('main').style.zoom='2';});await fits(page,'setup 200%');
 await page.goto(base+'/discover');await page.waitForURL('**/start');assert.equal((await page.goto(base+'/preview')).status(),404);assert.equal((await page.goto(base+'/unknown-page')).status(),404);
 await page.getByRole('heading',{name:'This page took a different turn.'}).waitFor();
 await page.setViewportSize({width:844,height:390});await begin(page,'Advanced','standard','ko');await fits(page,'Korean landscape');
 const landscapeQ=await current(page,'ko');await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:new RegExp('^'+landscapeQ.correctOptionId+' ')}).click();
 assert.equal(await page.locator('.success-tick').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.goto(base+'/start');await page.keyboard.press('Tab');assert.equal(await page.locator('.skip-link').evaluate(e=>e===document.activeElement),true);
 assert.deepEqual(errors,[]);
 console.log('PASS: shared visual tokens and 6 widths; standard immediate feedback/inline explanation; 15/15/7 sets; Korean settings/quiz/report/chrome; timed draft changes without feedback; atomic submit-next; final answer included; timer persists; timeout excludes draft; empty/retry/404/redirect/200%/keyboard; storage-free operation.');
}finally{await browser.close();}
