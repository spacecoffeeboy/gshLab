'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import { languageForPath,useQuizSession } from './quiz-session';
import {QuizExitLink} from './quiz-exit-link';
import styles from './site-header.module.css';
export function SiteHeader(){
 const session=useQuizSession(),{run,report}=session;
 const pathname=usePathname(),language=languageForPath(pathname,session),isAbout=pathname==='/about',isPlaying=pathname==='/test'&&run&&!report;
 return <header className={styles.header} lang={language}><QuizExitLink href="/" className={styles.identity} ariaLabel={language==='ko'?'알맹이 홈 — R·MN·E':'Almeng-E home — R·MN·E'}><img src="/brand/rmne/favicon.svg" width="56" height="56" alt=""/><span className={styles.copy} lang="en"><span className={styles.wordmark}>R·MN·E</span><span className={styles.tagline}>Little Fun to Korea</span></span></QuizExitLink><nav aria-label={language==='ko'?'주요 메뉴':'Main navigation'} className={styles.navigation}>{isPlaying?<QuizExitLink href="/start">{language==='ko'?'퀴즈 나가기':'Exit Quiz'}</QuizExitLink>:<Link href={isAbout?'/':'/about'} lang="en">{isAbout?'Home':'ABOUT'}</Link>}</nav></header>;
}
