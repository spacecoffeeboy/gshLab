import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const dir='/workspace/gshLab/docs/handoffs/almenge-core-hero';
const {createServer}=await import('node:http');
const {readFile}=await import('node:fs/promises');
const server=createServer(async(req,res)=>{try{const path=req.url==='/'?'/index.html':req.url;res.setHeader('Content-Type',path.endsWith('.svg')?'image/svg+xml':path.endsWith('.html')?'text/html':'application/octet-stream');res.end(await readFile(dir+path));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(3051,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try {
for(const width of [320,390,768,1440]){
const page=await browser.newPage({viewport:{width,height:900}});
await page.goto('http://127.0.0.1:3051/');await page.evaluate(()=>document.fonts.ready);
assert.equal(await page.locator('h1').count(),1);
assert.equal(await page.locator('.cta').getAttribute('href'),'/start');
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
assert.ok(await page.evaluate(()=>[...document.images].every(i=>i.complete&&i.naturalWidth)));
const cta=await page.locator('.cta').boundingBox();
assert.ok(cta.height>=48&&cta.x>=0&&cta.x+cta.width<=width);
await page.keyboard.press('Tab');assert.ok(await page.locator('.cta').evaluate(el=>el===document.activeElement));
await page.locator('.cta').evaluate(el=>el.blur());
if(width===390||width===1440)await page.locator('.hero').screenshot({path:dir+(width===390?'/mobile.png':'/desktop.png'),fullPage:true});
await page.close();
}
console.log('Hero passed: 320/390/768/1440, assets, overflow, CTA size/URL, keyboard.');
}finally{await browser.close();server.close();}
