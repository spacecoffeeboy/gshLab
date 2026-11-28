'use client';
import Link from 'next/link';
import {useRef,useEffect} from 'react';
import {useQuizSession} from './quiz-session';
import {formatTime,QUESTION_LIMIT} from '@/lib/quiz-bank';
import {uiCopy,levelText,modeText,categoryText,interpretationText,questionCount} from '@/lib/ui-copy';
import {Icon} from './icon';
import {MascotPose} from './mascot-pose';
export function QuizReportScreen(){
 const {report,clear,language}=useQuizSession(),heading=useRef<HTMLHeadingElement>(null),lang=report?.run.language??language,t=uiCopy[lang];
 useEffect(()=>{heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});},[]);
 if(!report)return <main id="main-content" lang={lang} className="test-shell empty-run"><p className="eyebrow">{t.reportEyebrow}</p><h1>{t.emptyReportTitle}</h1><p>{t.emptyReportBody}</p><Link href="/start" className="primary">{t.emptyReportAction} <Icon name="arrow"/></Link></main>;
 const info=levelText(report.run.level,lang),interpretation=interpretationText(report);
 return <main id="main-content" lang={lang} className="test-shell report-shell">
  <div className="test-topline"><Link href="/" className="text-button" onClick={clear}><Icon name="back"/> {t.home}</Link><span>{t.reportEyebrow}</span></div>
  <section className="report-hero" aria-labelledby="report-heading"><p className="eyebrow">{info.label} · {modeText(report.run.mode,lang)} · {lang==='ko'?'한국어':'English'}</p><h1 id="report-heading" ref={heading} tabIndex={-1}>{t.reportTitle}</h1><div className="report-score-row"><p className="report-score"><strong>{report.correct}</strong><span>/ {report.total}</span></p>{report.reason==='completed'&&<MascotPose pose="roro-wink"/>}</div><p className="report-score-caption">{lang==='ko'?`${info.label} ${report.total}문항 중 ${report.correct}문항 정답 · ${report.percentage}%`:`${report.correct} of ${report.total} correct at ${info.label} level · ${report.percentage}%`}</p>{report.total<QUESTION_LIMIT&&<p className="report-bank-note">{lang==='ko'?`현재 준비된 ${info.label} ${questionCount(report.total,lang)}을 풀었어요.`:`You played our current ${questionCount(report.total,lang)} ${info.label} set.`}</p>}<h2>{interpretation.title}</h2><p>{interpretation.body}</p><p className="report-level-note">{t.levelNote}</p>{report.reason==='timeout'&&<p className="timeout-note" role="status">{t.timeout}</p>}</section>
  <section className="report-stats" aria-label={t.reportEyebrow}><div><span>{t.correctStat}</span><strong>{report.correct}</strong></div><div><span>{t.incorrectStat}</span><strong>{report.incorrect}</strong></div><div><span>{t.unansweredStat}</span><strong>{report.unanswered}</strong></div><div><span>{t.timeStat}</span><strong>{formatTime(report.elapsedMs)}</strong></div></section>
  <section className="report-section" aria-labelledby="category-title"><p className="eyebrow">{t.categoryEyebrow}</p><h2 id="category-title">{t.categoryTitle}</h2><p>{t.categoryBody}</p><ul className="category-results">{report.categories.map(category=><li key={category.category}><div><span>{categoryText(category.category,lang)}</span><strong>{category.correct} / {category.total}</strong></div><div className="category-meter" aria-hidden="true"><span style={{width:`${category.correct/category.total*100}%`}}/></div></li>)}</ul></section>
  <section className="report-section" aria-labelledby="review-title"><p className="eyebrow">{t.reviewEyebrow}</p><h2 id="review-title">{t.reviewTitle}</h2><p>{t.reviewBody}</p><div className="report-review">{report.items.map((item,index)=>{
   const correct=item.question.options.find(o=>o.id===item.question.correctOptionId)!,chosen=item.question.options.find(o=>o.id===item.choice);
   return <details className="report-review-item" key={item.question.id}><summary><span className="review-summary"><span className="review-category">{String(index+1).padStart(2,'0')} · {categoryText(item.question.category,lang)} · {item.choice?(item.correct?t.correctStat:t.incorrectStat):t.unansweredStat}</span><span lang={lang}>{item.question.prompt}</span></span></summary><div className="review-explanation"><p>{t.yourPick}: <strong lang={lang}>{chosen?`${chosen.id} · ${chosen.text}`:t.unanswered}</strong></p><p>{t.answer}: <strong lang={lang}>{correct.id} · {correct.text}</strong></p><p lang={lang}>{item.question.explanation}</p></div></details>;
  })}</div></section>
  <section className="report-finish"><p className="eyebrow">{t.explanationEyebrow}</p><h2>{t.finishTitle}</h2><p>{t.finishBody}</p><div className="test-result-actions"><Link href="/start" onClick={clear} className="primary">{t.retry} <Icon name="arrow"/></Link><Link href="/" onClick={clear} className="secondary">{t.backHome}</Link></div><p className="test-visit-note">{t.reportNote}</p></section>
 </main>;
}
