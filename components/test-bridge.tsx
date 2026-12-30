'use client';
import Link from 'next/link';
import {useState,type MouseEvent} from 'react';
import {useRouter} from 'next/navigation';
import {levels,levelPool,QUESTION_LIMIT,TIME_LIMIT_MINUTES,type Level,type Mode} from '@/lib/quiz-bank';
import {uiCopy,levelText,modeText,questionCount} from '@/lib/ui-copy';
import {useQuizSession} from './quiz-session';
import {CoreMascot} from './core-mascot';
import {Icon} from './icon';
import {nudgeSelectionButton} from './selection-feedback';
export function TestBridge(){
 const [starting,setStarting]=useState(false);
 const [validationAttempt,setValidationAttempt]=useState(0);
 const [levelEntranceCancelled,setLevelEntranceCancelled]=useState(false);
 const [level,setLevel]=useState<Level|null>(null),[mode,setMode]=useState<Mode>('standard');
 const {start,language,setLanguage}=useQuizSession(),router=useRouter(),t=uiCopy[language];
 const count=level?Math.min(QUESTION_LIMIT,levelPool(level).length):QUESTION_LIMIT;
 const selectionRequired=!level&&validationAttempt>0;
 function begin(event:MouseEvent<HTMLButtonElement>){
  if(starting)return;
  if(!level){setValidationAttempt(value=>value+1);nudgeSelectionButton(event.currentTarget);return;}
  setStarting(true);start(level,mode,language);router.push('/test');
 }
 return <main id="main-content" lang={language} className="bridge-shell">
  <div className="test-topline"><Link className="text-button" href="/"><Icon name="back"/> {t.home}</Link></div>
  <div className="companion-intro"><div><h1>{t.setupTitle}</h1></div><CoreMascot interactive/><p className="bridge-description">{t.setupDescription}</p></div>
  <section className="bridge-group" aria-labelledby="level-label"><h2 id="level-label">{t.levelLabel}</h2><div className="level-choices" data-entrance-cancelled={levelEntranceCancelled} onFocusCapture={()=>setLevelEntranceCancelled(true)} onPointerDownCapture={()=>setLevelEntranceCancelled(true)}>{levels.map(value=>{
   const size=Math.min(QUESTION_LIMIT,levelPool(value).length),info=levelText(value,language);
   return <button key={value} className={`level-choice ${level===value?'is-selected':''}`} aria-pressed={level===value} onClick={()=>setLevel(value)}><span className="level-choice-title">{info.label}<span aria-hidden="true"><Icon name={level===value?'check':'arrow'}/></span></span><span className="level-choice-meta"><span>{info.description}</span><small>{questionCount(size,language)}</small></span></button>;
  })}</div></section>
  <section className="bridge-group" aria-labelledby="language-label"><h2 id="language-label">{t.languageLabel}</h2><div className="bridge-segments">{(['en','ko'] as const).map(value=><button key={value} lang={value} className={`segment ${language===value?'is-selected':''}`} aria-pressed={language===value} onClick={()=>setLanguage(value)}>{value==='en'?'English':'한국어'}{language===value&&<Icon name="check"/>}</button>)}</div></section>
  <section className="bridge-group" aria-labelledby="mode-label"><h2 id="mode-label">{t.paceLabel}</h2><div className="mode-choices"><button className={`mode-choice ${mode==='standard'?'is-selected':''}`} aria-pressed={mode==='standard'} onClick={()=>setMode('standard')}><strong>{t.standard}</strong><span>{language==='ko'?'해설을 바로 확인해요.':'See explanations as you go.'}</span>{mode==='standard'&&<Icon name="check"/>}</button><button className={`mode-choice ${mode==='time-attack'?'is-selected':''}`} aria-pressed={mode==='time-attack'} onClick={()=>setMode('time-attack')}><strong>{t.timed}</strong><span>{language==='ko'?'3분 안에 제출해요.':'3 minutes. Submit each answer.'}</span>{mode==='time-attack'&&<Icon name="check"/>}</button></div></section>
  {mode==='time-attack'&&<p className="bridge-language-note">{language==='ko'?`${TIME_LIMIT_MINUTES}분 후 자동 종료 · 해설은 결과에서 · 미제출은 미응답`:`${TIME_LIMIT_MINUTES} Minutes · Explanations Afterward · Unsubmitted Picks Stay Unanswered`}</p>}
  <div className="bridge-start">{(level||selectionRequired)&&<p key={validationAttempt} id="level-selection-status" role={selectionRequired?'alert':'status'} aria-atomic="true" className={selectionRequired?'selection-required-message':undefined}>{level?`${levelText(level,language).label} · ${language==='ko'?'한국어':'English'} · ${questionCount(count,language)} · ${modeText(mode,language)}`:t.chooseLevel}</p>}<button className="primary" disabled={starting} data-requires-selection={!level} aria-describedby={level||selectionRequired?'level-selection-status':undefined} onClick={begin}>{t.start} <Icon name="arrow"/></button></div>

  <p className="test-visit-note">{t.reset}</p>
 </main>;
}
