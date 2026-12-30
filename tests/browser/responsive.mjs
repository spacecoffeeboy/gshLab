import {chromium} from 'playwright-core';
import {mkdir,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const base=process.env.BROWSER_BASE_URL||'http://localhost:3051';
const out='test-results/responsive';await mkdir(out,{recursive:true});
const profiles=[];let context;
const failures=[],errors=[];
const results=[];
const cases=[{width:320},{width:375},{width:768},{width:1440},{width:1440,zoom:2},{width:768,zoom:2}];
try{
for(const cfg of cases){
 const label=cfg.width+(cfg.zoom?'-200-native':'');
 const profile=await mkdtemp(join(tmpdir(),'rmne-responsive-'));profiles.push(profile);
 context=await chromium.launchPersistentContext(profile,{executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox'],viewport:{width:cfg.width,height:900},reducedMotion:'reduce'});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 // Chrome's own setting changes layout width and DPR; CSS zoom or pinch zoom does not test the same behavior.
 if(cfg.zoom){await page.goto('chrome://settings/appearance');await page.locator('#zoomLevel').selectOption(String(cfg.zoom));}

 async function inspect(state){await page.evaluate(()=>document.fonts.ready);const data=await page.evaluate(()=>{
 const vw=innerWidth,scale=Number(getComputedStyle(document.documentElement).zoom)||1;
 const offenders=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||!r.height||s.position==='fixed'||e.closest('svg,[data-artwork],.sr-only,dialog:not([open])')||e.classList.contains('skip-link'))return false;return r.right>vw+1||r.left< -1;}).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,120),text:e.textContent.slice(0,90),x:Math.round(e.getBoundingClientRect().x),w:Math.round(e.getBoundingClientRect().width)}));
 const text=[...document.querySelectorAll('h1,h2,button,.test-topline>span,.quiz-configuration,.report-stats span')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height;}).map(e=>({text:e.innerText,lines:Math.round(e.getBoundingClientRect().height/(parseFloat(getComputedStyle(e).lineHeight)*scale)),w:Math.round(e.getBoundingClientRect().width)}));
 const controls=[...document.querySelectorAll('.bridge-shell .primary,.level-test-shell .primary,.level-test-shell .secondary,.level-test-shell .option')].filter(e=>e.getBoundingClientRect().width).map(e=>{const style=getComputedStyle(e),rect=e.getBoundingClientRect();return {text:e.innerText,kind:e.classList.contains('option')?'choice':'action',width:rect.width,height:rect.height,radius:[style.borderTopLeftRadius,style.borderTopRightRadius,style.borderBottomRightRadius,style.borderBottomLeftRadius],clip:style.clipPath};});
 return {controls,vw,scroll:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>vw+1,offenders,text};});
 assert.equal(data.vw,cfg.width/(cfg.zoom||1),'Actual Chrome zoom reflows layout viewport');
 for(const control of data.controls){assert.deepEqual(control.radius,Array(4).fill(control.kind==='action'?'16px':'12px'),'Each control uses the same role-specific corners across widths and zoom');assert.equal(control.clip,'none','No clipping changes visible corner shape');}
 results.push({label,state,...data});if(data.overflow||data.offenders.length)failures.push({label,state,...data});
 if(['landing','bridge-en','bridge-ko','quiz-en','quiz-ko','report-en','report-ko','timed-en','dialog-en','about'].includes(state)){
 const path=`${out}/${label}-${state}.png`;
 if(cfg.zoom){
 // Playwright fullPage clips native-zoom captures to CSS width; CDP's DIP content bounds preserve the whole image.
 const cdp=await context.newCDPSession(page),{contentSize}=await cdp.send('Page.getLayoutMetrics');
 const shot=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{...contentSize,scale:1}});
 const png=Buffer.from(shot.data,'base64');assert.equal(png.readUInt32BE(16),cfg.width,'Capture includes the entire zoomed width');
 await writeFile(path,png);await cdp.detach();
 }else await page.screenshot({path,fullPage:true});
 }
 }
 for(const [route,state] of [['/','landing'],['/about','about'],['/test','empty-test'],['/report','empty-report'],['/unknown-page','404']]){await page.goto(base+route);await inspect(state);}
 for(const lang of ['en','ko']){
 await page.goto(base+'/start');if(lang==='ko')await page.getByRole('button',{name:'한국어',exact:true}).click();await inspect('bridge-'+lang);
 if(cfg.width===320){assert.equal(await page.locator('.mode-choices').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length),1);
 if(lang==='en'){
 assert.ok(await page.locator('.mode-choice strong').first().evaluate(e=>e.getBoundingClientRect().height<=parseFloat(getComputedStyle(e).lineHeight)+1),'Mode label stays on one line');
 assert.ok(await page.locator('.level-choice-meta').first().evaluate(e=>{const description=e.firstElementChild, count=e.lastElementChild;return description.getBoundingClientRect().height<=parseFloat(getComputedStyle(description).lineHeight)+1&&count.getBoundingClientRect().top>=description.getBoundingClientRect().bottom;}),'Question count moves below the intact description when space runs out');
 }}
 await page.getByRole('button',{name:lang==='en'?/Advanced/:/고급/}).click();await page.getByRole('button',{name:lang==='en'?'Start Quiz':'퀴즈 시작',exact:true}).click();await page.waitForURL('**/test');await page.locator('.option').first().waitFor();await inspect('quiz-'+lang);
 assert.equal(await page.getByRole('banner').getByRole('navigation').count(),0,'No redundant header exit');
 assert.equal(await page.locator('.test-question>.quiz-configuration').count(),1,'Attempt information replaces question category/type');assert.equal(await page.locator('.test-question>.eyebrow').count(),0,'Redundant question metadata is absent');
 const back=page.locator('.quiz-back');assert.equal((await back.innerText()).trim(),'','Back is visually icon-only');
 const layout=await page.evaluate(()=>{const back=document.querySelector('.quiz-back').getBoundingClientRect(),info=document.querySelector('.quiz-configuration'),rect=info.getBoundingClientRect();return {back:{bottom:back.bottom,width:back.width,height:back.height},info:{top:rect.top,height:rect.height,lineHeight:parseFloat(getComputedStyle(info).lineHeight)}};});
 if(cfg.width/(cfg.zoom||1)>=1200){assert.ok(layout.back.width>=48&&layout.back.height>=48,'Desktop icon retains a usable touch target');assert.ok(layout.info.top>=layout.back.bottom,'Options are below, never beside the back control');}else assert.equal(await back.isVisible(),false,'Non-iOS compact viewport has no duplicate back row');assert.ok(layout.info.height<=layout.info.lineHeight+1,'Options fit one line in the reviewed EN/KO Advanced configurations');
 await page.getByRole('banner').getByRole('link',{name:lang==='en'?'Almeng-E home — R·MN·E':'알맹이 홈 — R·MN·E',exact:true}).click();await inspect('dialog-'+lang);await page.getByRole('button',{name:lang==='en'?'Keep Playing':'계속 풀기',exact:true}).click();
 for(let i=0;i<7;i++){await page.locator('.option').first().click();await page.getByRole('button',{name:lang==='en'?'View Explanation':'해설 보기',exact:true}).click();if(i===0)await inspect('explanation-'+lang);await page.getByRole('button',{name:lang==='en'?(i===6?'See My Results':'Next Question'):(i===6?'결과 보기':'다음 문제'),exact:true}).click();}
 await page.waitForURL('**/report');await page.locator('.report-review-item summary').first().click();await inspect('report-'+lang);
 await page.getByRole('link',{name:lang==='en'?'Try Another Quiz':'다른 퀴즈 풀기',exact:true}).click();await page.getByRole('button',{name:lang==='en'?/Advanced/:/고급/}).click();await page.getByRole('button',{name:lang==='en'?/Time Attack/:/시간 제한 도전/}).click();await inspect('bridge-timed-'+lang);await page.getByRole('button',{name:lang==='en'?'Start Quiz':'퀴즈 시작',exact:true}).click();await page.waitForURL('**/test');await page.locator('.option').first().click();await inspect('timed-'+lang);
 // Exit explicitly before the next language, preserving the public flow.
 await page.getByRole('banner').getByRole('link',{name:lang==='en'?'Almeng-E home — R·MN·E':'알맹이 홈 — R·MN·E',exact:true}).click();await page.getByRole('button',{name:lang==='en'?'Exit Quiz':'퀴즈 나가기',exact:true}).click();
 }
 await context.close();context=null;console.log('PASS viewport '+label);
}
await writeFile(out+'/audit.json',JSON.stringify(results,null,2));
assert.deepEqual(failures,[],'No horizontal overflow or out-of-viewport content');assert.deepEqual(errors,[]);
console.log('PASS: '+results.length+' states; 320/375/768/1440px and native Chrome 200% at 768/1440; EN/KO setup, standard/explanation/report, timed, exit dialog, empty/404.');
}finally{await context?.close();for(const profile of profiles)await rm(profile,{recursive:true,force:true});}
