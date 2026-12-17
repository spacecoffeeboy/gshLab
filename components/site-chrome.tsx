'use client';
import {usePathname} from 'next/navigation';
import {languageForPath,useQuizSession} from './quiz-session';
import {uiCopy} from '@/lib/ui-copy';
export function SiteSkipLink(){const session=useQuizSession(),pathname=usePathname(),language=languageForPath(pathname,session);return <a className="skip-link" lang={language} href="#main-content">{uiCopy[language].skip}</a>;}
