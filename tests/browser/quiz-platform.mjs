import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3057';
const iphone='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const ipad='Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const mac='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';
const android='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36';
const cases=[
 {name:'iphone-320',width:320,ua:iphone,platform:'iPhone',touch:5,ios:true},
 {name:'iphone-375',width:375,ua:iphone,platform:'iPhone',touch:5,ios:true},
 {name:'ipad-768',width:768,ua:ipad,platform:'iPad',touch:5,ios:true},
 {name:'ipad-desktop-1024',width:1024,ua:mac,platform:'MacIntel',touch:5,ios:true},
 {name:'android-375',width:375,ua:android,platform:'Linux armv8l',touch:5,ios:false},
 {name:'android-tablet-768',width:768,ua:android,platform:'Linux armv8l',touch:5,ios:false},
 {name:'mac-compact-375',width:375,ua:mac,platform:'MacIntel',touch:0,ios:false},
 {name:'windows-touch-1024',width:1024,platform:'Win32',touch:10,ios:false},
 {name:'desktop-1440',width:1440,platform:'Linux x86_64',touch:0,ios:false},
];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const errors=[],results=[];await mkdir('test-results/platform',{recursive:true});
try{
 for(const device of cases){
  const context=await browser.newContext({viewport:{width:device.width,height:900},...(device.ua?{userAgent:device.ua}:{}),hasTouch:device.touch>0,isMobile:device.touch>0&&device.width<1200,reducedMotion:'reduce'});
  await context.addInitScript(({platform,touch})=>{Object.defineProperty(navigator,'platform',{get:()=>platform});Object.defineProperty(navigator,'maxTouchPoints',{get:()=>touch});},device);
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/start');await page.getByRole('button',{name:/^Advanced/}).click();await page.getByRole('button',{name:'Start Quiz',exact:true}).click();await page.locator('.test-question').waitFor();
  await page.waitForFunction(ios=>document.querySelector('.quiz-topline')?.dataset.ios===String(ios),device.ios);
  const back=page.getByRole('link',{name:'Quiz Settings',exact:true}),visible=device.ios||device.width>=1200;
  assert.equal(await page.locator('.quiz-back').isVisible(),visible,device.name);
  assert.equal(await page.getByRole('banner').getByRole('navigation').count(),0);
  if(visible){assert.equal((await back.innerText()).trim(),'');const rect=await back.boundingBox();assert.ok(rect.width>=48&&rect.height>=48);const header=await page.getByRole('banner').boundingBox();assert.ok(Math.abs(rect.y-header.y-header.height-8)<=1,'Back is close to the BI header');assert.equal(await back.locator('svg').evaluate(e=>getComputedStyle(e).width),'24px');await back.focus();await page.keyboard.press('Enter');await page.getByRole('dialog').waitFor();if(!device.ios&&device.width>=1200){await page.setViewportSize({width:375,height:900});assert.equal(await page.locator('dialog[open]').isVisible(),true,'An open exit dialog remains usable across a responsive breakpoint');await page.screenshot({path:'test-results/platform/desktop-open-dialog-compact.png',fullPage:true});await page.getByRole('button',{name:'Keep Playing',exact:true}).click();}await page.keyboard.press('Escape');await page.setViewportSize({width:device.width,height:900});}
  else assert.equal(await page.locator('.quiz-topline').evaluate(e=>e.getBoundingClientRect().height),0,'Hidden back row leaves no empty space');
  await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:`test-results/platform/${device.name}.png`,fullPage:true});
  const id=await page.locator('.test-question').getAttribute('data-question-id');await page.locator('.option').first().click();
  await page.setViewportSize({width:1440,height:900});assert.equal(await back.isVisible(),true,'Desktop retains a visible back action');
  await page.setViewportSize({width:1199,height:900});assert.equal(await page.locator('.quiz-back').isVisible(),device.ios,'Compact cutoff is 1199px');
  await page.setViewportSize({width:1200,height:900});assert.equal(await back.isVisible(),true,'Desktop starts at 1200px');
  await page.setViewportSize({width:device.width,height:900});assert.equal(await page.locator('.quiz-back').isVisible(),visible);
  assert.equal(await page.locator('.test-question').getAttribute('data-question-id'),id);assert.equal(await page.locator('.test-progress').getAttribute('aria-valuenow'),'1','Resizing keeps the submitted answer');
  await page.getByRole('banner').getByRole('link').first().click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'Keep Playing',exact:true}).click();assert.equal(await page.locator('.test-progress').getAttribute('aria-valuenow'),'1','BI exit cancellation keeps the attempt');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));results.push({device:device.name,ios:device.ios,backVisible:visible});await context.close();
 }
 assert.deepEqual(errors,[]);await writeFile('test-results/platform/results.json',JSON.stringify(results,null,2));console.log('PASS: iPhone/iPad/iPad desktop mode, Android/Windows-touch/Mac/desktop; 1199/1200 cutoff, icon access, hidden-row removal, resize preservation and BI exit guard. UA/touch emulation, not physical Safari testing.');
}finally{await browser.close();}
