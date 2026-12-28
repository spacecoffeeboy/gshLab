'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
/** Visual hold state only; native click/submission behavior is untouched. */
export function ButtonPressFeedback(){
 const pathname=usePathname();
 useEffect(()=>{
  if(pathname!=='/start'&&pathname!=='/test')return;
  let held:HTMLButtonElement|null=null,pointerId:number|null=null;
  const button=(target:EventTarget|null)=>target instanceof Element?target.closest<HTMLButtonElement>('button:not(:disabled)'):null;
  function release(){if(held)delete held.dataset.pressHeld;held=null;pointerId=null;}
  function press(target:HTMLButtonElement,id:number|null){release();held=target;pointerId=id;target.dataset.pressHeld='true';}
  function down(event:PointerEvent){if(event.button!==0)return;const target=button(event.target);if(target)press(target,event.pointerId);}
  function end(event:PointerEvent){if(pointerId===event.pointerId)release();}
  function keyDown(event:KeyboardEvent){if(event.repeat||![' ','Enter'].includes(event.key))return;const target=button(event.target);if(target)press(target,null);}
  function keyUp(event:KeyboardEvent){if(pointerId===null&&[' ','Enter'].includes(event.key))release();}
  function visibility(){if(document.hidden)release();}
  document.addEventListener('pointerdown',down,{capture:true,passive:true});
  window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
  document.addEventListener('keydown',keyDown,true);document.addEventListener('keyup',keyUp,true);
  window.addEventListener('blur',release);document.addEventListener('visibilitychange',visibility);
  return()=>{
   release();document.removeEventListener('pointerdown',down,true);window.removeEventListener('pointerup',end,true);window.removeEventListener('pointercancel',end,true);
   document.removeEventListener('keydown',keyDown,true);document.removeEventListener('keyup',keyUp,true);window.removeEventListener('blur',release);document.removeEventListener('visibilitychange',visibility);
  };
 },[pathname]);
 return null;
}
