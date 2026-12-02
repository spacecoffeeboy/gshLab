'use client';
import {useQuizSession} from './quiz-session';
import {uiCopy} from '@/lib/ui-copy';
export function SiteSkipLink(){const {language}=useQuizSession();return <a className="skip-link" lang={language} href="#main-content">{uiCopy[language].skip}</a>;}
