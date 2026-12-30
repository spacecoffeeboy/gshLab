import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.env.BROWSER_BASE_URL||'http://localhost:3064';
try{
 for(const mode of ['standard','time-attack']){
  const p=await browser.newPage({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'});
  await p.goto(base+'/start');await p.getByRole('button',{name:/^Advanced/}).click();
  if(mode==='time-attack')await p.getByRole('button',{name:/^Time Attack/}).click();
  await p.getByRole('button',{name:'Start Quiz',exact:true}).click();await p.locator('.test-question').waitFor();
  await p.locator('.option').first().click();await p.getByRole('button',{name:mode==='standard'?'Next Question':'Submit & Next',exact:true}).click();
  const id=await p.locator('.test-question').getAttribute('data-question-id');
  await p.goBack();await p.waitForURL('**/start');
  await p.getByRole('button',{name:'한국어',exact:true}).click();
  assert.equal(await p.locator('main').getAttribute('lang'),'ko','Setup language may change independently of an existing run');
  await p.goForward();await p.locator('.test-question').waitFor();
  assert.equal(await p.locator('main').getAttribute('lang'),'en','Resumed attempt keeps its original language');
  assert.equal(await p.getByRole('banner').getAttribute('lang'),'en','Header follows the resumed attempt');
  assert.equal(await p.locator('.skip-link').getAttribute('lang'),'en','Skip link follows the resumed attempt');
  await p.getByRole('link',{name:'Quiz Settings',exact:true}).click();
  await p.getByRole('dialog').waitFor();
  assert.equal(await p.getByRole('dialog').getAttribute('lang'),'en','Exit dialog follows the resumed attempt');
  await p.getByRole('button',{name:'Keep Playing',exact:true}).click();
  assert.equal(await p.locator('.test-question').getAttribute('data-question-id'),id,mode+' resumes current question');
  assert.equal(await p.getByRole('progressbar',{name:'Questions Submitted',exact:true}).getAttribute('aria-valuenow'),'1');
  for(let i=1;i<7;i++){
   await p.locator('.option').first().click();await p.getByRole('button',{name:mode==='standard'?(i===6?'See My Results':'Next Question'):(i===6?'Submit & See Results':'Submit & Next'),exact:true}).click();
  }
  await p.waitForURL('**/report');await p.locator('.report-score').waitFor();assert.equal(await p.locator('.report-review-item').count(),7);
  assert.equal(await p.locator('main').getAttribute('lang'),'en');
  assert.equal(await p.getByRole('banner').getAttribute('lang'),'en','Report chrome follows the completed attempt');
  assert.equal(await p.locator('.skip-link').getAttribute('lang'),'en');
  await p.getByRole('link',{name:'Try Another Quiz',exact:true}).click();
  await p.getByRole('button',{name:'한국어',exact:true}).waitFor();
  assert.equal(await p.locator('main').getAttribute('lang'),'ko','The next-attempt language preference is preserved on setup');
  await p.getByRole('button',{name:'English',exact:true}).click();await p.getByRole('button',{name:/^Advanced/}).click();await p.getByRole('button',{name:'Start Quiz',exact:true}).click();
  await p.locator('.test-question').waitFor();assert.equal(await p.getByRole('progressbar',{name:'Questions Submitted',exact:true}).getAttribute('aria-valuenow'),'0');
  await p.reload();await p.getByRole('heading',{name:'Choose your starting point first.'}).waitFor();await p.close();
 }
 // Exercise the real deadline while the same attempt is temporarily off the quiz route.
 const timed=await browser.newPage({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'});
 await timed.clock.install();
 await timed.goto(base+'/start');
 await timed.getByRole('button',{name:/^Advanced/}).click();
 await timed.getByRole('button',{name:/^Time Attack/}).click();
 await timed.getByRole('button',{name:'Start Quiz',exact:true}).click();
 await timed.locator('.test-question').waitFor();
 const firstId=await timed.locator('.test-question').getAttribute('data-question-id');
 await timed.locator('.option').first().click();
 await timed.getByRole('button',{name:'Submit & Next',exact:true}).dblclick();
 await timed.getByText('Question 2 of 7',{exact:true}).waitFor();
 assert.notEqual(await timed.locator('.test-question').getAttribute('data-question-id'),firstId);
 assert.equal(await timed.getByRole('progressbar',{name:'Questions Submitted',exact:true}).getAttribute('aria-valuenow'),'1','Rapid submit cannot record or skip a second question');
 await timed.locator('.option').first().click();
 await timed.goBack();await timed.waitForURL('**/start');
 await timed.clock.fastForward(181000);
 await timed.goForward();await timed.waitForURL('**/report');await timed.locator('.report-stats').waitFor();
 assert.match(await timed.locator('.report-stats').innerText(),/Not Answered\s*6/,'Off-route expiry preserves submitted answer and excludes draft');
 assert.equal(await timed.locator('.report-review-item').count(),7);
 await timed.close();
 console.log('PASS: Standard and Time Attack preserve question/answers and attempt language across browser back/forward, complete report, reset retry and clear on reload; rapid submit and off-route expiry.');
}finally{await browser.close();}
