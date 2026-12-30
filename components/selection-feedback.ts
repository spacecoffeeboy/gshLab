/** A one-shot nudge, independent of the existing press scale and entrance transform. */
export function nudgeSelectionButton(button:HTMLButtonElement){
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const animation of button.getAnimations())if(animation.id==='selection-required')animation.cancel();
 const animation=button.animate([
  {translate:'0px 0px'},{translate:'-3px 0px'},{translate:'3px 0px'},
  {translate:'-2px 0px'},{translate:'2px 0px'},{translate:'0px 0px'},
 ],{duration:240,easing:'ease-out'});
 animation.id='selection-required';
}
