'use client';
import Link from 'next/link';
import {useEffect,useRef,useState,useMemo,type MouseEvent} from 'react';
import {useRouter} from 'next/navigation';
import {questionById,formatTime,TIME_LIMIT_MS} from '@/lib/quiz-bank';
import {uiCopy,levelText,modeText,positionText,submittedText} from '@/lib/ui-copy';
import {useQuizSession} from './quiz-session';
import {CoreMascot} from './core-mascot';
import {QuizBack} from './quiz-back';
import {Icon} from './icon';
import {SuccessTick} from './success-tick';
import {AnswerConfetti} from './answer-confetti';
import {nudgeSelectionButton} from './selection-feedback';
export function LevelTest(){const {run}=useQuizSession();return <LevelTestRun key={run?.id??'no-run'}/>;}
function LevelTestRun(){
 const {run,report,language,answer,submitTimed,finish,questionIndex:index,advanceQuestion}=useQuizSession();
 const [expanded,setExpanded]=useState(false),[draft,setDraft]=useState<string|null>(null),[now,setNow]=useState(()=>Date.now());
 const [selectionWarning,setSelectionWarning]=useState<{questionId:string;attempt:number}|null>(null);
 const heading=useRef<HTMLHeadingElement>(null),router=useRouter(),lang=run?.language??language,t=uiCopy[lang];
 const questionId=run?.questionIds[index];
 const question=useMemo(()=>questionId?questionById(questionId,lang):null,[questionId,lang]);
 useEffect(()=>{if(report)router.replace('/report');},[report,router]);
 useEffect(()=>{
  if(!run?.deadlineAt||report)return;
  function tick(){setNow(Date.now());}
  const timer=window.setInterval(tick,250);
  document.addEventListener('visibilitychange',tick);window.addEventListener('focus',tick);tick();
  return()=>{window.clearInterval(timer);document.removeEventListener('visibilitychange',tick);window.removeEventListener('focus',tick);};
 },[run?.id,run?.deadlineAt,report]);
 useEffect(()=>{if(run?.deadlineAt&&now>=run.deadlineAt&&!report){finish('timeout');router.replace('/report');}},[now,run,report,finish,router]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[index]);
 if(!run)return <main id="main-content" lang={lang} className="test-shell empty-run"><p className="eyebrow">{t.testEyebrow}</p><h1>{t.noRunTitle}</h1><p>{t.noRunBody}</p><Link href="/start" className="primary">{t.noRunAction} <Icon name="arrow"/></Link></main>;
 if(report)return <main id="main-content" lang={lang} className="test-shell empty-run"><p role="status">{t.opening}</p><Link className="primary" href="/report">{t.seeResults}</Link></main>;
 const q=question!,timed=run.mode==='time-attack',choice=run.answers[q.id]?.optionId,selected=timed?draft:choice;
 const selectionRequired=selectionWarning?.questionId===q.id&&!selected;
 const showHint=(!timed&&Boolean(choice))||selectionRequired;
 const correct=q.options.find(o=>o.id===q.correctOptionId)!;
 const remaining=run.deadlineAt===null?null:Math.max(0,Math.min(TIME_LIMIT_MS,run.deadlineAt-now)),answered=Object.keys(run.answers).length;
 function pick(id:string){
  if(!run)return;
  if(run.deadlineAt!==null&&Date.now()>=run.deadlineAt){finish('timeout');router.replace('/report');return;}
  setSelectionWarning(null);
  if(timed)setDraft(id);else answer(q.id,id);
 }
 function requireSelection(button:HTMLButtonElement){
  if(selected)return true;
  setSelectionWarning(current=>({questionId:q.id,attempt:(current?.attempt??0)+1}));
  nudgeSelectionButton(button);return false;
 }
 function toggleExplanation(event:MouseEvent<HTMLButtonElement>){
  if(requireSelection(event.currentTarget))setExpanded(value=>!value);
 }
 function next(event:MouseEvent<HTMLButtonElement>){
  if(!requireSelection(event.currentTarget))return;
  if(timed){
   if(!draft)return;
   const result=submitTimed(q.id,draft);
   if(result==='completed'||result==='timeout'){router.push('/report');return;}
   if(result==='recorded'){setDraft(null);advanceQuestion();}
   return;
  }
  if(!choice)return;
  if(index===run!.questionIds.length-1){finish('completed');router.push('/report');}
  else {setExpanded(false);advanceQuestion();}
 }
 const last=index===run.questionIds.length-1;
 return <main id="main-content" lang={lang} className="test-shell level-test-shell quiz-entry">
  <QuizBack label={t.setup}/>
  {remaining!==null&&<section className="timer-panel" aria-label={t.timerName}><div className="timer-caption"><span>{t.remaining}</span><span className={`test-clock ${remaining<60000?'clock-low':''}`} role="timer" aria-label={`${t.remaining} ${formatTime(remaining)}`}>{formatTime(remaining)}</span></div><div className={`time-progress ${remaining<60000?'time-progress-low':''}`} role="progressbar" aria-label={t.remaining} aria-valuemin={0} aria-valuemax={TIME_LIMIT_MS/1000} aria-valuenow={Math.ceil(remaining/1000)} aria-valuetext={`${t.remaining} ${formatTime(remaining)}`}><span style={{width:`${remaining/TIME_LIMIT_MS*100}%`}}/></div></section>}
  <div className="quiz-companion"><CoreMascot interactive key={q.id}/><span>{timed?(lang==='ko'?'고르고, 제출하고, 계속 발견해요.':'Pick, submit, and keep discovering.'):t.noTimer}</span></div>
  <div className="test-progress-label"><span>{positionText(index+1,run.questionIds.length,lang)}</span><span>{submittedText(answered,lang)}</span></div>
  <div className="test-progress" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={run.questionIds.length} aria-valuenow={answered}><span style={{width:`${answered/run.questionIds.length*100}%`}}/></div>
  <section className="test-question" lang={lang} data-question-id={q.id} aria-labelledby="level-question-title"><p className="quiz-configuration">{levelText(run.level,lang).label} · {lang==='ko'?'한국어':'English'} · {modeText(run.mode,lang)}</p><h1 id="level-question-title" ref={heading} tabIndex={-1}>{q.prompt}</h1>
   <fieldset disabled={!timed&&Boolean(choice)}><legend className="sr-only">{t.chooseOne}</legend><div className="options">{q.options.map(option=>{
    const checked=!timed&&Boolean(choice)&&option.id===q.correctOptionId;
    return <button key={q.id+option.id} className={`option ${selected===option.id?'chosen':''} ${checked?'sample-correct':''} ${!timed&&choice===option.id&&choice!==q.correctOptionId?'is-wrong':''}`} aria-pressed={selected===option.id} onClick={()=>pick(option.id)}>{!timed&&choice===q.correctOptionId&&option.id===choice&&<AnswerConfetti key={q.id}/>}<span className="option-id">{option.id}</span><span>{option.text}</span><span className="option-state">{checked?<SuccessTick label={t.correct} animate={choice===q.correctOptionId}/>:timed?(selected===option.id?<span className="selection-label">{lang==='ko'?'선택':'Selected'}</span>:null):<span aria-hidden="true">{selected===option.id?'×':'→'}</span>}</span></button>;
   })}</div></fieldset>
   {showHint&&<p key={selectionWarning?.attempt??0} id="quiz-selection-hint" className={`test-hint${selectionRequired?' selection-required-message':''}`} role={selectionRequired?'alert':'status'} aria-atomic="true">{timed?t.draftHint:choice?(choice===q.correctOptionId?`${t.correct}.`:lang==='ko'?`정답은 ${correct.id} · ${correct.text}예요.`:`${t.incorrect}. The answer is ${correct.id} · ${correct.text}.`):t.pickHint}</p>}
  </section>
  {!timed&&<div className="explanation-control"><button className="secondary" data-requires-selection={!choice} aria-describedby={showHint?'quiz-selection-hint':undefined} aria-expanded={expanded} aria-controls="question-explanation" onClick={toggleExplanation}>{expanded?t.hideExplanation:t.viewExplanation} <span aria-hidden="true">{expanded?'−':'+'}</span></button></div>}
  {!timed&&<section id="question-explanation" className="inline-explanation" aria-label={lang==='ko'?'해설':'Explanation'} hidden={!expanded}><p lang={lang}>{q.explanation}</p></section>}
  <div className="test-navigation"><button className="primary" data-requires-selection={!selected} aria-describedby={showHint?'quiz-selection-hint':undefined} onClick={next}>{timed?(last?t.submitFinish:t.submitNext):(last?t.finish:t.next)} <Icon name="arrow"/></button></div>
  <p className="test-visit-note">{t.refresh}</p>
 </main>;
}
