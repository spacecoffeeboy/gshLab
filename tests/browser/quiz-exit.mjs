import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3065';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'});await page.clock.install();
 async function begin(timed=false,ko=false){
  await page.goto(base+'/start');
  if(ko)await page.getByRole('button',{name:'한국어',exact:true}).click();
  await page.getByRole('button',{name:/^(Advanced|고급)/}).click();
  if(timed)await page.getByRole('button',{name:ko?'시간 제한 도전':/^Time Attack/}).click();
  await page.getByRole('button',{name:ko?'퀴즈 시작':'Start Quiz',exact:true}).click();await page.locator('.test-question').waitFor();
 }
 await begin();
 assert.equal(await page.getByRole('banner').getByRole('navigation').count(),0,'No redundant exit navigation during quiz');
 await page.locator('.option').first().click();const id=await page.locator('.test-question').getAttribute('data-question-id');
 await page.getByRole('link',{name:'Quiz Settings',exact:true}).click();
 let dialog=page.getByRole('dialog');await dialog.waitFor();
 assert.equal(await dialog.getByRole('button',{name:'Keep Playing'}).evaluate(el=>el===document.activeElement),true);
 await page.keyboard.press('Escape');assert.equal(await dialog.isVisible(),false);
 assert.equal(await page.locator('.test-question').getAttribute('data-question-id'),id);
 assert.equal(await page.getByRole('progressbar',{name:'Questions Submitted'}).getAttribute('aria-valuenow'),'1');
 await page.getByRole('link',{name:'Quiz Settings',exact:true}).click();await page.getByRole('dialog').waitFor();
 await page.getByRole('dialog').getByRole('button',{name:'Exit Quiz',exact:true}).click();await page.waitForURL('**/start');
 await page.goBack();await page.getByRole('heading',{name:'Choose your starting point first.'}).waitFor();
 await begin(true);
 await page.getByRole('link',{name:'Almeng-E home — R·MN·E'}).click();await page.getByRole('dialog').waitFor();
 await page.clock.fastForward(181000);await page.waitForURL('**/report');await page.locator('.report-score').waitFor();
 assert.equal(await page.getByRole('dialog').count(),0,'Timeout closes exit dialog');
 await page.getByRole('link',{name:'Review Answers',exact:true}).click();assert.equal(await page.locator('#review-title').evaluate(el=>el===document.activeElement),true);
 await begin(false,true);
 await page.getByRole('link',{name:'퀴즈 설정',exact:true}).click();await page.getByRole('dialog').waitFor();
 await page.getByRole('dialog').getByRole('button',{name:'계속 풀기'}).click();await page.locator('.test-question').waitFor();
 assert.equal(await page.getByRole('dialog').count(),0);
 console.log('PASS: guarded exit from icon-only settings/logo, focused cancel/Escape, answer retention, confirmed reset, deadline during dialog, review focus, Korean controls.');
}finally{await browser.close();}
