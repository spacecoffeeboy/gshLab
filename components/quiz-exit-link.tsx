'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {useEffect,useId,useRef,type ReactNode} from 'react';
import {languageForPath,useQuizSession} from './quiz-session';
/** Confirm only navigation that explicitly discards an active attempt. */
export function QuizExitLink({href,children,className,ariaLabel}:{href:'/'|'/start';children:ReactNode;className?:string;ariaLabel?:string}){
 const session=useQuizSession(),{run,report,clear}=session,pathname=usePathname(),language=languageForPath(pathname,session),router=useRouter(),dialog=useRef<HTMLDialogElement>(null),id=useId();
 const ko=language==='ko';
 useEffect(()=>{dialog.current?.close();},[pathname,report]);
 function leave(){dialog.current?.close();clear();router.push(href);}
 return <><Link href={href} className={className} aria-label={ariaLabel} onClick={event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
  if(pathname!=='/test'||!run||report)return;
  event.preventDefault();dialog.current?.showModal();
 }}>{children}</Link><dialog ref={dialog} className="exit-dialog" aria-labelledby={id} lang={language}>
  <h2 id={id}>{ko?'퀴즈를 나갈까요?':'Leave This Quiz?'}</h2><p>{ko?'이번 답안은 사라져요.':'Your answers from this attempt will be cleared.'}</p>
  <div className="exit-actions"><button className="secondary" autoFocus onClick={()=>dialog.current?.close()}>{ko?'계속 풀기':'Keep Playing'}</button><button className="primary" onClick={leave}>{ko?'퀴즈 나가기':'Exit Quiz'}</button></div>
 </dialog></>;
}
