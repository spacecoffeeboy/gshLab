'use client';
import { createContext,useContext,useState,type ReactNode } from 'react';
import {createRun,recordChoice,makeReport,type Level,type Mode,type Language,type QuizRun,type QuizReport} from '@/lib/quiz-bank';
type Session={questionIndex:number;advanceQuestion:()=>void;run:QuizRun|null;report:QuizReport|null;language:Language;setLanguage:(language:Language)=>void;start:(level:Level,mode:Mode,language:Language)=>void;answer:(id:string,optionId:string)=>void;submitTimed:(id:string,optionId:string)=>'recorded'|'completed'|'timeout'|null;finish:(reason:'completed'|'timeout')=>void;clear:()=>void};
/** A run owns its display language; settings remain independent for the next attempt. */
export function languageForPath(pathname:string|null,session:Pick<Session,'run'|'report'|'language'>):Language{
 if(pathname==='/test')return session.run?.language??session.language;
 if(pathname==='/report')return session.report?.run.language??session.language;
 return session.language;
}
const Context=createContext<Session|null>(null);
export function QuizSessionProvider({children}:{children:ReactNode}){
 const [questionIndex,setQuestionIndex]=useState(0);
 const [run,setRun]=useState<QuizRun|null>(null),[report,setReport]=useState<QuizReport|null>(null),[language,setLanguage]=useState<Language>('en');
 function start(level:Level,mode:Mode,language:Language){setRun(createRun(level,mode,Date.now(),Math.random,language));setLanguage(language);setReport(null);setQuestionIndex(0);}
 function answer(id:string,optionId:string){if(report)return;setRun(current=>current?recordChoice(current,id,optionId):null);}
 function submitTimed(id:string,optionId:string){
  if(!run||report||run.mode!=='time-attack')return null;
  const now=Date.now();
  if(run.deadlineAt!==null&&now>=run.deadlineAt){setReport(makeReport(run,'timeout',now));return 'timeout';}
  const updated=recordChoice(run,id,optionId,now);setRun(updated);
  if(updated.questionIds.every(key=>updated.answers[key])){setReport(makeReport(updated,'completed',now));return 'completed';}
  return 'recorded';
 }
 function finish(reason:'completed'|'timeout'){if(!run||report)return;setReport(makeReport(run,reason));}
 function advanceQuestion(){if(!run||report)return;setQuestionIndex(current=>Math.min(current+1,run.questionIds.length-1));}
 function clear(){setRun(null);setReport(null);setQuestionIndex(0);}
 return <Context.Provider value={{questionIndex,advanceQuestion,run,report,language,setLanguage,start,answer,submitTimed,finish,clear}}>{children}</Context.Provider>;
}
export function useQuizSession(){const state=useContext(Context);if(!state)throw Error('QuizSessionProvider is missing');return state;}
