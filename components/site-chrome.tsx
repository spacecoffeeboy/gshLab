'use client';
import {useQuizSession} from './quiz-session';
import {uiCopy} from '@/lib/ui-copy';
export function SiteSkipLink(){const {language}=useQuizSession();return <a className="skip-link" lang={language} href="#main-content">{uiCopy[language].skip}</a>;}
export function SiteFooter(){const {language}=useQuizSession(),t=uiCopy[language];return <footer lang={language}><span>{t.footer}</span><span>{t.footerSecond} <span aria-hidden="true">→</span></span></footer>;}
