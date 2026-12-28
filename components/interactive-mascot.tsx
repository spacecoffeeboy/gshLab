'use client';
import {useEffect,useId,useReducer,useRef,useState} from 'react';
import {mascotEyeReducer,initialEyeState} from '@/lib/mascot-state';
import {mascotPaths as art} from '@/lib/mascot-art';
import styles from './interactive-mascot.module.css';

const choices='.level-choice,.segment,.mode-choice,.option';
/** The SVG observes nearby controls. It never reads or changes quiz state. */
export function InteractiveMascot(){
 const ref=useRef<SVGSVGElement>(null),id=useId().replace(/:/g,'');
 const [state,dispatch]=useReducer(mascotEyeReducer,initialEyeState),[active,setActive]=useState(false);
 useEffect(()=>{
  const el=ref.current,root=el?.closest('main');if(!el||!root)return;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,enabled=false,hover:HTMLElement|null=null,focus:HTMLElement|null=null,touch:HTMLElement|null=null;
  let point:{x:number;y:number}|null=null,frame:number|null=null,touchTimer:number|null=null,lastPointerAt=0;
  const find=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLElement>(choices):null;
  function neutral(){el!.style.setProperty('--eye-x','4px');el!.style.setProperty('--eye-y','0px');}
  function cancelFrame(){if(frame!==null){window.cancelAnimationFrame(frame);frame=null;}}
  function reset(){cancelFrame();if(touchTimer!==null)window.clearTimeout(touchTimer);touchTimer=null;hover=null;focus=null;touch=null;point=null;neutral();dispatch({type:'SUSPEND'});}
  function updateActive(){
   const next=visible&&!document.hidden&&!preference.matches;
   if(enabled===next)return;enabled=next;setActive(next);
   if(!next){reset();return;}
   const focused=find(document.activeElement);
   focus=focused&&root!.contains(focused)&&focused.matches(':focus-visible')?focused:null;
   hover=window.matchMedia('(hover: hover)').matches?root!.querySelector<HTMLElement>(':is('+choices+'):hover'):null;
   if(hover||focus)follow();
  }
  function refreshVisibility(){
   const box=el!.getBoundingClientRect();
   visible=box.width>0&&box.height>0&&box.right>0&&box.bottom>0&&box.left<window.innerWidth&&box.top<window.innerHeight;
   updateActive();
  }
  function gaze(){
   frame=null;if(!enabled)return;
   const target=hover??focus??touch;
   if(!target?.isConnected){neutral();dispatch({type:'REST'});return;}
   const targetBox=target.getBoundingClientRect(),box=el!.getBoundingClientRect();
   const x=hover&&point?point.x:targetBox.x+targetBox.width/2;
   const y=hover&&point?point.y:targetBox.y+targetBox.height/2;
   const dx=x-(box.x+box.width*.50),dy=y-(box.y+box.height*.42),distance=Math.max(1,Math.hypot(dx,dy));
   el!.style.setProperty('--eye-x',`${(4+dx/distance*6).toFixed(2)}px`);
   el!.style.setProperty('--eye-y',`${(dy/distance*4).toFixed(2)}px`);
  }
  function follow(){if(!enabled)return;dispatch({type:'FOLLOW'});if(frame===null)frame=window.requestAnimationFrame(gaze);}
  function restore(){if(hover||focus||touch)follow();else{cancelFrame();neutral();dispatch({type:'REST'});}}
  function over(event:PointerEvent){
   refreshVisibility();if(!enabled||event.pointerType==='touch')return;
   const target=find(event.target);if(!target)return;hover=target;point={x:event.clientX,y:event.clientY};follow();
  }
  function move(event:PointerEvent){if(!enabled||!hover||event.pointerType==='touch')return;point={x:event.clientX,y:event.clientY};follow();}
  function out(event:PointerEvent){if(!hover||find(event.relatedTarget)===hover)return;hover=null;point=null;restore();}
  function focusIn(event:FocusEvent){
   refreshVisibility();const target=find(event.target);if(!enabled||!target||Date.now()-lastPointerAt<100||!target.matches(':focus-visible'))return;
   focus=target;follow();
  }
  function focusOut(event:FocusEvent){if(focus&&find(event.relatedTarget)!==focus){focus=null;restore();}}
  function down(event:PointerEvent){
   refreshVisibility();lastPointerAt=Date.now();focus=null;
   if(!enabled||event.pointerType!=='touch')return;
   const target=find(event.target);if(!target)return;touch=target;follow();
   if(touchTimer!==null)window.clearTimeout(touchTimer);
   touchTimer=window.setTimeout(()=>{touch=null;touchTimer=null;restore();},800);
  }
  function key(){lastPointerAt=0;}
  function geometryChanged(){
   refreshVisibility();if(!enabled)return;
   if(hover&&!hover.matches(':hover')){hover=null;point=null;}
   if(hover||focus||touch)follow();else restore();
  }
  const observer=new IntersectionObserver(()=>refreshVisibility());
  observer.observe(el);preference.addEventListener('change',updateActive);document.addEventListener('visibilitychange',updateActive);
  root.addEventListener('pointerover',over);root.addEventListener('pointermove',move,{passive:true});root.addEventListener('pointerout',out);
  root.addEventListener('pointerdown',down,{passive:true});root.addEventListener('focusin',focusIn);root.addEventListener('focusout',focusOut);root.addEventListener('keydown',key);
  window.addEventListener('scroll',geometryChanged,{passive:true});window.addEventListener('resize',geometryChanged);
  return()=>{
   observer.disconnect();preference.removeEventListener('change',updateActive);document.removeEventListener('visibilitychange',updateActive);
   root.removeEventListener('pointerover',over);root.removeEventListener('pointermove',move);root.removeEventListener('pointerout',out);root.removeEventListener('pointerdown',down);
   root.removeEventListener('focusin',focusIn);root.removeEventListener('focusout',focusOut);root.removeEventListener('keydown',key);
   window.removeEventListener('scroll',geometryChanged);window.removeEventListener('resize',geometryChanged);cancelFrame();if(touchTimer!==null)window.clearTimeout(touchTimer);
  };
 },[]);
 useEffect(()=>{
  if(!active||state.mode==='track')return;
  const el=ref.current;if(!el)return;
  const glance=state.mode==='glance';
  el.style.setProperty('--eye-x',glance?(state.cycle%2?'10px':'0px'):'4px');
  el.style.setProperty('--eye-y',glance?'-2px':'0px');
  const delay=state.mode==='idle'?(state.cycle===0?1800:2600+(state.cycle%3)*450):state.mode==='blink'?170:1100;
  const timer=window.setTimeout(()=>dispatch({type:state.mode==='idle'?'TICK':'DONE'}),delay);
  return()=>window.clearTimeout(timer);
 },[active,state.mode,state.cycle]);
 return <svg ref={ref} className={`core-mascot ${styles.art}`} width="104" height="104" viewBox="0 0 115.556 115.556" fill="none" aria-hidden="true" focusable="false" data-mascot="interactive" data-eye-state={state.mode} data-motion-active={active}>
  <defs><clipPath id={`${id}-left`}><path d={art.leftEye}/></clipPath><clipPath id={`${id}-right`}><path d={art.rightEye}/></clipPath></defs>
  <path d={art.body} fill="#3155E7"/>
  <g className={styles.eyes}>
   <path d={art.leftEye} fill="white"/><path d={art.rightEye} fill="white"/>
   <g clipPath={`url(#${id}-left)`}><path className={styles.pupil} d={art.leftPupil} fill="black"/></g>
   <g clipPath={`url(#${id}-right)`}><path className={styles.pupil} d={art.rightPupil} fill="black"/></g>
  </g>
 </svg>;
}
