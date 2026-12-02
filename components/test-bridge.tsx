'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {levels,levelPool,QUESTION_LIMIT,TIME_LIMIT_MINUTES,type Level,type Mode} from '@/lib/quiz-bank';
import {uiCopy,levelText,modeText,questionCount} from '@/lib/ui-copy';
import {useQuizSession} from './quiz-session';
import {CoreMascot} from './core-mascot';
import {Icon} from './icon';
export function TestBridge(){
 const [level,setLevel]=useState<Level|null>(null),[mode,setMode]=useState<Mode>('standard');
 const {start,language,setLanguage}=useQuizSession(),router=useRouter(),t=uiCopy[language];
 const count=level?Math.min(QUESTION_LIMIT,levelPool(level).length):QUESTION_LIMIT;
 function begin(){if(!level)return;start(level,mode,language);router.push('/test');}
 return <main id="main-content" lang={language} className="bridge-shell">
  <div className="test-topline"><Link className="text-button" href="/"><Icon name="back"/> {t.home}</Link><span>{t.before}</span></div>
  <div className="companion-intro"><div><p className="eyebrow">{t.eyebrow}</p><h1>{t.setupTitle}</h1></div><CoreMascot/></div><p className="bridge-description">{t.setupDescription}</p>
  <section className="bridge-group" aria-labelledby="level-label"><h2 id="level-label">01 · {t.levelLabel}</h2><div className="level-choices">{levels.map(value=>{
   const size=Math.min(QUESTION_LIMIT,levelPool(value).length),info=levelText(value,language);
   return <button key={value} className={`level-choice ${level===value?'is-selected':''}`} aria-pressed={level===value} onClick={()=>setLevel(value)}><span className="level-choice-title">{info.label}<span aria-hidden="true"><Icon name={level===value?'check':'arrow'}/></span></span><span>{info.description}</span><small>{questionCount(size,language)}{size<QUESTION_LIMIT?` · ${t.smallSet}`:''}</small></button>;
  })}</div></section>
  <section className="bridge-group" aria-labelledby="language-label"><h2 id="language-label">02 · {t.languageLabel}</h2><div className="bridge-segments">{(['en','ko'] as const).map(value=><button key={value} lang={value} className={`segment ${language===value?'is-selected':''}`} aria-pressed={language===value} onClick={()=>setLanguage(value)}>{value==='en'?'English':'한국어'}{language===value&&<Icon name="check"/>}</button>)}</div><p className="bridge-language-note">{t.languageNote}</p></section>
  <section className="bridge-group" aria-labelledby="mode-label"><h2 id="mode-label">03 · {t.paceLabel}</h2><div className="mode-choices"><button className={`mode-choice ${mode==='standard'?'is-selected':''}`} aria-pressed={mode==='standard'} onClick={()=>setMode('standard')}><strong>{t.standard}</strong><span>{t.standardDescription}</span>{mode==='standard'&&<Icon name="check"/>}</button><button className={`mode-choice ${mode==='time-attack'?'is-selected':''}`} aria-pressed={mode==='time-attack'} onClick={()=>setMode('time-attack')}><strong>{t.timed}</strong><span>{t.timedDescription}</span>{mode==='time-attack'&&<Icon name="check"/>}</button></div></section>
  <div className="bridge-start"><p role="status">{level?`${levelText(level,language).label} · ${language==='ko'?'한국어':'English'} · ${questionCount(count,language)} · ${modeText(mode,language)}`:t.chooseLevel}</p><button className="primary" disabled={!level} onClick={begin}>{t.start} <Icon name="arrow"/></button></div>
  {mode==='time-attack'&&<p className="bridge-language-note">{language==='ko'?`${TIME_LIMIT_MINUTES}분이 지나면 자동으로 종료돼요. 제출한 답만 결과에 반영돼요.`:`The quiz ends after ${TIME_LIMIT_MINUTES} minutes. Only submitted answers are recorded.`}</p>}
  <p className="test-visit-note">{t.reset}</p>
 </main>;
}
