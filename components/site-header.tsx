'use client';
import Link from 'next/link';
import { useQuizSession } from './quiz-session';
import styles from './site-header.module.css';
export function SiteHeader(){
 const {language}=useQuizSession();
 return <header className={styles.header} lang={language}><Link href="/" className={styles.identity} aria-label={language==='ko'?'알맹이 홈 — R·MN·E':'Almeng-E home — R·MN·E'}><img src="/brand/rmne/favicon.svg" width="40" height="40" alt=""/><span>R·MN·E</span></Link></header>;
}
