/** Decorative eye states; no quiz answers, scores, or difficulty enter this machine. */
export type MascotEyeMode='idle'|'glance'|'blink'|'track';
export type MascotEyeState={mode:MascotEyeMode;cycle:number};
export type MascotEyeEvent={type:'TICK'|'DONE'|'FOLLOW'|'REST'|'SUSPEND'};
export const initialEyeState:MascotEyeState={mode:'idle',cycle:0};
export function mascotEyeReducer(state:MascotEyeState,event:MascotEyeEvent):MascotEyeState{
 switch(event.type){
  case 'FOLLOW':return state.mode==='track'?state:{...state,mode:'track'};
  case 'TICK':return state.mode==='idle'?{...state,mode:state.cycle%3===1?'glance':'blink'}:state;
  case 'DONE':return state.mode==='blink'||state.mode==='glance'?{mode:'idle',cycle:state.cycle+1}:state;
  case 'REST':case 'SUSPEND':return state.mode==='idle'?state:{...state,mode:'idle'};
 }
}
