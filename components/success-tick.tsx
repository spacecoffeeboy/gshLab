import { Icon } from './icon';
export function SuccessTick({animate=true,label="Correct"}:{animate?:boolean;label?:string}){
 return <span className={`success-tick ${animate ? "" : "is-static"}`} role="img" aria-label={label}>
  <Icon name="check"/>
  {animate && <span className="tick-burst" aria-hidden="true"><i/><i/><i/><i/></span>}
 </span>;
}
