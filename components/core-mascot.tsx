import {InteractiveMascot} from './interactive-mascot';
/** Pages opt into decorative eye motion; static originals remain the default. */
export function CoreMascot({interactive=false}:{interactive?:boolean}){
 return interactive?<InteractiveMascot/>:<img className="core-mascot" src="/brand/almenge-core/almenge.svg" width="104" height="104" alt="" aria-hidden="true"/>;
}
