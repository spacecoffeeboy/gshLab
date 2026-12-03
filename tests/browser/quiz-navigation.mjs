import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const base=process.env.BROWSER_BASE_URL||'http://localhost:3064';
try{
 for(const mode of ['standard','time-attack']){
  const p=await browser.newPage({viewport:{width:390,height:844}});
  await p.goto(base+'/start');await p.getByRole('button',{name:/^Advanced/}).click();
  if(mode==='time-attack')await p.getByRole('button',{name:/^Time Attack/}).click();
  await p.getByRole('button',{name:'Start Quiz',exact:true}).click();await p.locator('.test-question').waitFor();
  await p.locator('.option').first().click();await p.getByRole('button',{name:mode==='standard'?'Next Question':'Submit & Next',exact:true}).click();
  const id=await p.locator('.test-question').getAttribute('data-question-id');
  await p.getByRole('navigation').getByRole('link',{name:'ABOUT'}).click();await p.waitForURL('**/about');await p.goBack();await p.locator('.test-question').waitFor();
  assert.equal(await p.locator('.test-question').getAttribute('data-question-id'),id,mode+' resumes current question');
  assert.equal(await p.getByRole('progressbar',{name:'Questions Submitted',exact:true}).getAttribute('aria-valuenow'),'1');
  for(let i=1;i<7;i++){
   await p.locator('.option').first().click();await p.getByRole('button',{name:mode==='standard'?(i===6?'See My Results':'Next Question'):(i===6?'Submit & See Results':'Submit & Next'),exact:true}).click();
  }
  await p.waitForURL('**/report');await p.locator('.report-score').waitFor();assert.equal(await p.locator('.report-review-item').count(),7);
  await p.getByRole('link',{name:'Try Another Quiz',exact:true}).click();await p.getByRole('button',{name:/^Advanced/}).click();await p.getByRole('button',{name:'Start Quiz',exact:true}).click();
  await p.locator('.test-question').waitFor();assert.equal(await p.getByRole('progressbar',{name:'Questions Submitted',exact:true}).getAttribute('aria-valuenow'),'0');
  await p.reload();await p.getByRole('heading',{name:'Choose your starting point first.'}).waitFor();await p.close();
 }
 console.log('PASS: Standard and Time Attack preserve question/answers across ABOUT/back, complete report, reset retry and clear on reload.');
}finally{await browser.close();}
