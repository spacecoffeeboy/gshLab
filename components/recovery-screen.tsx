'use client';
import Link from 'next/link';
import {useQuizSession} from './quiz-session';
import {uiCopy} from '@/lib/ui-copy';
export function RecoveryScreen({kind,reset}:{kind:'error'|'not-found';reset?:()=>void}){
 const {language}=useQuizSession(),t=uiCopy[language];
 return <main id="main-content" lang={language} className="test-shell empty-run"><p className="eyebrow">R·MN·E</p><h1>{kind==='error'?t.recoveryTitle:t.notFoundTitle}</h1><p>{kind==='error'?t.recoveryBody:t.notFoundBody}</p><div className="test-result-actions">{reset&&<button className="primary" onClick={reset}>{t.tryAgain}</button>}<Link className={reset?'secondary':'primary'} href={kind==='error'?'/start':'/'}>{kind==='error'?t.setup:t.home}</Link></div></main>;
}
