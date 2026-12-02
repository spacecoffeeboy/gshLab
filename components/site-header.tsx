'use client';
import Link from 'next/link';
import { useQuizSession } from './quiz-session';
import styles from './site-header.module.css';
export function SiteHeader(){
 const {language}=useQuizSession();
 return <header className={styles.header} lang={language}><Link href="/" className={styles.identity} aria-label={language==='ko'?'알맹이 홈 — R·MN·E':'Almeng-E home — R·MN·E'}><img src="/brand/rmne/favicon.svg" width="56" height="56" alt=""/><span className={styles.copy} lang="en"><span className={styles.wordmark}>R·MN·E</span><span className={styles.tagline}>Little Fun to Korea</span></span></Link><nav aria-label={language==='ko'?'주요 메뉴':'Main navigation'} className={styles.navigation}><Link href="/about" lang="en">ABOUT</Link></nav></header>;
}
