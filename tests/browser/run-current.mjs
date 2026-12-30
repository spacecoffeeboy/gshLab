import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

// Only current public routes. Historical discovery-feed/preview scripts remain untouched.
const suites=["quiz-platform.mjs","selection-feedback.mjs","quiz-navigation.mjs","quiz-exit.mjs","quiz-motion.mjs","press-feedback.mjs","mascot-eyes.mjs","stagger.mjs","level-test.mjs","rmne-landing.mjs","hero-eyes.mjs","about.mjs","responsive.mjs"];
const base=process.env.BROWSER_BASE_URL||'http://localhost:3000';
mkdirSync('test-results',{recursive:true});
const failures=[];
for (const suite of suites) {
  console.log('\n=== '+suite+' ===');
  const result=spawnSync(process.execPath,[fileURLToPath(new URL(suite,import.meta.url))],{
    stdio:'inherit',env:{...process.env,BROWSER_BASE_URL:base}
  });
  if(result.status!==0)failures.push(suite+(result.error?' ('+result.error.message+')':''));
}
console.log('\n'+(suites.length-failures.length)+'/'+suites.length+' browser suites passed');
if(failures.length){console.error('Failed: '+failures.join(', '));process.exitCode=1;}
