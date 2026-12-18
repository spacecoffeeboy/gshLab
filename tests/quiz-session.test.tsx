import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createElement} from 'react';
import {QuizSessionProvider,languageForPath,useQuizSession} from '../components/quiz-session';
import {createRun,makeReport,questionById,TIME_LIMIT_MS} from '../lib/quiz-bank';
const dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'http://localhost'});
Object.assign(globalThis,{window:dom.window,self:dom.window,document:dom.window.document,HTMLElement:dom.window.HTMLElement});
function Probe(){
 const session=useQuizSession();
 return createElement('div',null,
  createElement('button',{onClick:()=>session.start('advanced','time-attack','ko')},'Start'),
  createElement('button',{onClick:()=>{const run=session.run;if(!run)return;const id=run.questionIds[Object.keys(run.answers).length];session.submitTimed(id,questionById(id).correctOptionId);}},'Submit'),
  createElement('output',null,JSON.stringify({run:session.run,report:session.report,language:session.language})));
}
test('Time Attack report includes the final submitted answer and keeps Korean UI language',async()=>{
 const {render,fireEvent,cleanup}=await import('@testing-library/react');
 const now=Date.now;Date.now=()=>1000;
 try{
  const view=render(createElement(QuizSessionProvider,null,createElement(Probe)));
  fireEvent.click(view.getByText('Start'));
  for(let i=0;i<7;i++)fireEvent.click(view.getByText('Submit'));
  const state=JSON.parse(view.getByRole('status').textContent!);
  assert.equal(state.language,'ko');assert.equal(state.report.reason,'completed');assert.equal(state.report.correct,7);assert.equal(state.report.unanswered,0);
 }finally{Date.now=now;cleanup();}
});
test('submission at the deadline ends the quiz without recording that choice',async()=>{
 const {render,fireEvent,cleanup}=await import('@testing-library/react');
 const now=Date.now;let clock=1000;Date.now=()=>clock;
 try{
  const view=render(createElement(QuizSessionProvider,null,createElement(Probe)));
  fireEvent.click(view.getByText('Start'));fireEvent.click(view.getByText('Submit'));
  clock+=TIME_LIMIT_MS;fireEvent.click(view.getByText('Submit'));
  const state=JSON.parse(view.getByRole('status').textContent!);
  assert.equal(state.report.reason,'timeout');assert.equal(state.report.correct,1);assert.equal(state.report.unanswered,6);assert.equal(Object.keys(state.run.answers).length,1);
 }finally{Date.now=now;cleanup();}
});

test('attempt language takes precedence on quiz/report routes, but setup keeps the next-attempt preference',()=>{
 for(const [attemptLanguage,language] of [['en','ko'],['ko','en']] as const){
  const run=createRun('advanced','time-attack',1000,()=>.5,attemptLanguage);
  const report=makeReport(run,'timeout',1000+TIME_LIMIT_MS);
  const active={run,report:null,language};
  assert.equal(languageForPath('/test',active),attemptLanguage);
  assert.equal(languageForPath('/start',active),language);
  assert.equal(languageForPath('/about',active),language);
  assert.equal(languageForPath('/report',{run,report,language}),attemptLanguage);
  assert.equal(languageForPath('/report',{run:null,report:null,language}),language);
  assert.equal(languageForPath('/test',{run:null,report:null,language}),language);
 }
});
