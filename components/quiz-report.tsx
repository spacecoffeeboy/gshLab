'use client';
import Link from 'next/link';
import {useRef,useEffect} from 'react';
import {useQuizSession} from './quiz-session';
import {formatTime} from '@/lib/quiz-bank';
import {uiCopy,levelText,modeText,categoryText,interpretationText} from '@/lib/ui-copy';
import {CoreMascot} from './core-mascot';
import {Icon} from './icon';
export function QuizReportScreen(){
 const {report,clear,language}=useQuizSession(),heading=useRef<HTMLHeadingElement>(null),lang=report?.run.language??language,t=uiCopy[lang];
 useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[]);
 if(!report)return <main id="main-content" lang={lang} className="test-shell empty-run"><p className="eyebrow">{t.reportEyebrow}</p><h1>{t.emptyReportTitle}</h1><p>{t.emptyReportBody}</p><Link href="/start" className="primary">{t.emptyReportAction} <Icon name="arrow"/></Link></main>;
 const info=levelText(report.run.level,lang),interpretation=interpretationText(report);
 return <main id="main-content" lang={lang} className="test-shell report-shell">
  <div className="test-topline"><Link href="/" className="text-button" onClick={clear}><Icon name="back"/> {t.home}</Link><span>{t.reportEyebrow}</span></div>
  <section className="report-hero" aria-labelledby="report-heading"><p className="eyebrow">{info.label} · {modeText(report.run.mode,lang)} · {lang==='ko'?'한국어':'English'}</p><div className="report-heading"><h1 id="report-heading" ref={heading} tabIndex={-1}>{t.reportTitle}</h1><CoreMascot/></div><p className="report-score"><strong>{report.correct}</strong><span>/ {report.total}</span></p><p className="report-score-caption">{info.label} · {lang==='ko'?'이번 퀴즈 결과':'This Attempt'} · {report.percentage}%</p><p className="report-interpretation">{interpretation.title}</p><p className="report-level-note">{t.levelNote}</p><div className="test-result-actions"><a href="#review-title" className="primary" onClick={()=>document.getElementById('review-title')?.focus({preventScroll:true})}>{lang==='ko'?'답안 살펴보기':'Review Answers'} <Icon name="arrow"/></a><Link href="/start" onClick={clear} className="secondary">{t.retry}</Link></div>{report.reason==='timeout'&&<p className="timeout-note" role="status">{t.timeout}</p>}</section>
  <section className="report-stats" aria-label={t.reportEyebrow}><div><span>{t.correctStat}</span><strong>{report.correct}</strong></div><div><span>{t.incorrectStat}</span><strong>{report.incorrect}</strong></div><div><span>{t.unansweredStat}</span><strong>{report.unanswered}</strong></div><div><span>{t.timeStat}</span><strong>{formatTime(report.elapsedMs)}</strong></div></section>
  <section className="report-section" aria-labelledby="category-title"><h2 id="category-title">{t.categoryTitle}</h2><ul className="category-results">{report.categories.map(category=><li key={category.category}><div><span>{categoryText(category.category,lang)}</span><strong>{category.correct} / {category.total}</strong></div><div className="category-meter" aria-hidden="true"><span style={{width:`${category.correct/category.total*100}%`}}/></div></li>)}</ul></section>
  <section className="report-section" aria-labelledby="review-title"><h2 id="review-title" tabIndex={-1}>{t.reviewTitle}</h2><p>{t.reviewBody}</p><div className="report-review">{report.items.map((item,index)=>{
   const correct=item.question.options.find(o=>o.id===item.question.correctOptionId)!,chosen=item.question.options.find(o=>o.id===item.choice);
   return <details className="report-review-item" key={item.question.id}><summary><span className="review-summary"><span className="review-category">{String(index+1).padStart(2,'0')} · {categoryText(item.question.category,lang)} · {item.choice?(item.correct?t.correctStat:t.incorrectStat):t.unansweredStat}</span><span lang={lang}>{item.question.prompt}</span></span></summary><div className="review-explanation"><p>{t.yourPick}: <strong lang={lang}>{chosen?`${chosen.id} · ${chosen.text}`:t.unanswered}</strong></p><p>{t.answer}: <strong lang={lang}>{correct.id} · {correct.text}</strong></p><p lang={lang}>{item.question.explanation}</p></div></details>;
  })}</div></section>
  <div className="report-finish"><Link href="/" onClick={clear} className="text-button">{t.backHome}</Link><p className="test-visit-note">{t.reportNote}</p></div>
 </main>;
}
