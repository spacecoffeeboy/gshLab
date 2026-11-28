import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3021';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const errors=[];await mkdir('test-results',{recursive:true});
try{
 for(const width of [320,390,768,1024,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>errors.push(e.message));
  assert.equal((await page.goto(base+'/landing-b')).status(),200);await page.evaluate(()=>document.fonts.ready);
  await page.getByRole('heading',{level:1,name:'Get a little closer to Korea. One quiz at a time.'}).waitFor();
  assert.equal(await page.getByRole('heading',{level:1}).count(),1);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,`overflow ${width}`);
  assert.equal(await page.getByRole('banner').innerText(),'R·MN·E\nLittle Fun to Korea');
  assert.equal(await page.getByRole('link',{name:'Start quiz',exact:true}).getAttribute('href'),'/start');
  assert.equal(await page.getByRole('link',{name:'Start quiz',exact:true}).evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(49, 85, 231)');
  assert.equal(await page.getByRole('heading',{level:1}).evaluate(el=>getComputedStyle(el).fontFamily.includes('Roboto')),true);
  assert.equal(await page.locator('main').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');
  await page.waitForFunction(()=>[...document.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0));
  const detail=await page.getByText('No login required',{exact:true}).boundingBox();
  for(const name of ['gari','roro']){
   const box=await page.locator(`img[src="/brand/rmne/${name}.svg"]`).boundingBox();
   assert.ok(box.x>=0&&box.x+box.width<=width,`${name} visible ${width}`);
   assert.ok(box.y>=detail.y+detail.height,`${name} below details ${width}`);
  }
  if([390,1440].includes(width))await page.screenshot({path:`test-results/rmne-${width}.png`,fullPage:true});
  if(width===1440){const title=await page.getByRole('heading',{level:1}).boundingBox();assert.ok(Math.abs(title.y-342)<2,'Desktop reference title y=342');}
  await page.getByRole('link',{name:'Start quiz',exact:true}).click();await page.waitForURL('**/start');
  assert.equal(await page.getByRole('banner').innerText(),'R·MN·E\nLittle Fun to Korea');
  await page.getByRole('heading',{name:/Find your starting point/}).waitFor();
  await page.getByRole('link',{name:'Home',exact:true}).click();await page.waitForURL(base+'/');
  await page.getByRole('heading',{name:'How well do you know Korea?'}).waitFor();
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 await page.goto(base+'/landing-b');await page.keyboard.press('Tab');await page.keyboard.press('Tab');await page.keyboard.press('Tab');
 assert.equal(await page.getByRole('link',{name:'Start quiz',exact:true}).evaluate(el=>document.activeElement===el),true,'Keyboard reaches CTA');
 await page.keyboard.press('Enter');await page.waitForURL('**/start');
 await page.goto(base+'/discover');await page.waitForURL('**/start');
 assert.equal((await page.goto(base+'/preview')).status(),404);
 assert.equal((await page.goto(base+'/not-a-route')).status(),404);
 await page.goto(base+'/test');await page.getByRole('heading',{name:'Choose your starting point first.'}).waitFor();
 await page.goto(base+'/report');await page.getByRole('heading',{name:'A little discovery starts with a quiz.'}).waitFor();
 await page.goto(base+'/landing-b');await page.evaluate(()=>{document.querySelector('main').style.zoom='2';});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'200% zoom reflows without horizontal overflow');
 await page.screenshot({path:'test-results/rmne-390-zoom.png',fullPage:true});
 await page.close();assert.deepEqual(errors,[]);console.log('PASS: RMNE candidate, 5 widths, artwork/details separation, desktop coordinates, assets, font/color, unchanged CTA/home, keyboard, redirects/404s, empty states, reduced motion and 200% zoom.');
}finally{await browser.close();}
