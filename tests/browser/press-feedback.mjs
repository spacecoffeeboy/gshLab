import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3047';
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const errors=[];
async function scale(page,selector,value){await page.waitForFunction(({selector,value})=>Math.abs(Number.parseFloat(getComputedStyle(document.querySelector(selector)).scale)-value)<.002,{selector,value});}
try{
 for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:900}});p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/start');const start=p.getByRole('button',{name:'Start Quiz',exact:true});assert.equal(await start.isDisabled(),false);assert.equal(await start.getAttribute('data-requires-selection'),'true');
  const option=p.locator('.level-choice').first();await option.focus();const before=await option.boundingBox();
  await p.mouse.move(before.x+before.width/2,before.y+before.height/2);await p.mouse.down();await scale(p,'.level-choice',.96);
  assert.equal(await option.getAttribute('aria-pressed'),'false','Pointer down does not select');
  const held=await option.boundingBox();assert.ok(Math.abs(held.width/before.width-.96)<.002);
  await p.mouse.up();await scale(p,'.level-choice',1);assert.equal(await option.getAttribute('aria-pressed'),'true');
  // Press close to the original edge; visual shrinking must not swallow the click.
  const other=p.locator('.level-choice').nth(1),edge=await other.boundingBox();
  await p.mouse.move(edge.x+2,edge.y+edge.height/2);await p.mouse.down();await p.waitForTimeout(100);await p.mouse.up();
  assert.equal(await other.getAttribute('aria-pressed'),'true','Original-edge click survives shrinking');
  // Keyboard hold is also transient; the action happens on release.
  const advanced=p.locator('.level-choice').last();await advanced.focus();await p.keyboard.down('Space');
  await scale(p,'.level-choice:last-child',.96);assert.equal(await advanced.getAttribute('aria-pressed'),'false');await p.keyboard.up('Space');await scale(p,'.level-choice:last-child',1);assert.equal(await advanced.getAttribute('aria-pressed'),'true');
  await start.click();await p.waitForURL('**/test');const answer=p.locator('.option').first(),box=await answer.boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();await scale(p,'.option',.96);
  assert.equal(await p.locator('.sample-correct,.is-wrong').count(),0,'Grading waits for release');await p.mouse.up();await scale(p,'.option',1);assert.equal(await answer.isDisabled(),true);
  const explain=p.locator('.explanation-control button');await explain.focus();const eb=await explain.boundingBox();
  await p.mouse.move(eb.x+eb.width/2,eb.y+eb.height/2);await p.mouse.down();await scale(p,'.explanation-control button',.96);await p.mouse.move(0,0);await p.mouse.up();await scale(p,'.explanation-control button',1);
  assert.equal(await explain.getAttribute('aria-expanded'),'false','Cancelled click does not expand explanation');
  await p.goto(base+'/start');await p.emulateMedia({reducedMotion:'reduce'});const reduced=p.locator('.level-choice').first(),rb=await reduced.boundingBox();
  await p.mouse.move(rb.x+rb.width/2,rb.y+rb.height/2);await p.mouse.down();assert.equal(await reduced.evaluate(e=>getComputedStyle(e).scale),'1');await p.mouse.up();await p.close();
 }
 const touch=await b.newPage({viewport:{width:390,height:900},hasTouch:true,isMobile:true});touch.on('pageerror',e=>errors.push(e.message));await touch.goto(base+'/start');
 const first=touch.locator('.level-choice').first(),r=await first.boundingBox(),cdp=await touch.context().newCDPSession(touch);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await scale(touch,'.level-choice',.96);assert.equal(await first.getAttribute('aria-pressed'),'false');
 await touch.waitForTimeout(900);assert.equal(await first.evaluate(e=>getComputedStyle(e).scale),'0.96','Hold persists until release');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await scale(touch,'.level-choice',1);assert.equal(await first.getAttribute('aria-pressed'),'true');
 const second=touch.locator('.level-choice').nth(1),sr=await second.boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sr.x+sr.width/2,y:sr.y+sr.height/2}]});await scale(touch,'.level-choice:nth-child(2)',.96);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await scale(touch,'.level-choice:nth-child(2)',1);assert.equal(await second.getAttribute('aria-pressed'),'false');await touch.close();
 assert.deepEqual(errors,[]);console.log('PASS: desktop/mobile96% hold, release restore, original-edge click, keyboard and touch, release-only grading, cancellation, reduced motion.');
}finally{await b.close();}
