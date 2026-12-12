'use client';
import {useEffect,useState,type CSSProperties} from 'react';

// A finite local burst; no canvas, animation loop, or new dependency.
export function AnswerConfetti(){
 const [visible,setVisible]=useState(true);
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const stop=()=>setVisible(false);
  if(preference.matches){stop();return;}
  preference.addEventListener('change',stop);
  const timeout=window.setTimeout(stop,750);
  return()=>{window.clearTimeout(timeout);preference.removeEventListener('change',stop);};
 },[]);
 if(!visible)return null;
 return <span className="answer-confetti" aria-hidden="true">{Array.from({length:10},(_,i)=>{
  const angle=(i/10)*Math.PI*2;
  return <i key={i} style={{'--confetti-x':`${Math.round(Math.cos(angle)*48)}px`,'--confetti-y':`${Math.round(Math.sin(angle)*36)-12}px`,'--confetti-turn':`${i%2?160:-140}deg`} as CSSProperties}/>;
 })}</span>;
}
