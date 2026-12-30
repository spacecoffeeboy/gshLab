'use client';
import {useSyncExternalStore} from 'react';
import {QuizExitLink} from './quiz-exit-link';
import {Icon} from './icon';
const subscribe=()=>()=>{};
const serverSnapshot=()=>false;
function iosSnapshot(){
 return /iPad|iPhone|iPod/.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
}
/** iPad desktop-mode browsers identify as Mac, so include their touch capability. */
export function QuizBack({label}:{label:string}){
 const ios=useSyncExternalStore(subscribe,iosSnapshot,serverSnapshot);
 return <div className="test-topline quiz-topline" data-ios={ios}><QuizExitLink href="/start" className="text-button quiz-back" ariaLabel={label}><Icon name="back" size={24}/></QuizExitLink></div>;
}
