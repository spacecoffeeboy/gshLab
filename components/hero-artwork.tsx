"use client";
import {useEffect,useRef,useState} from 'react';
import styles from './hero-artwork.module.css';
type Kind='almenge'|'wifi'|'metro'|'grill';
/** Inline copies of the approved SVG paths; only pupils move. */
export function HeroArtwork({kind,className}:{kind:Kind;className?:string}){
 const ref=useRef<SVGSVGElement>(null),[active,setActive]=useState(false);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  let visible=false;
  const update=()=>setActive(visible&&!document.hidden);
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});
  observer.observe(el);document.addEventListener('visibilitychange',update);
  return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};
 },[]);
 if(kind==='almenge')return (<svg ref={ref} className={`${styles.art} ${className ?? ''}`} data-artwork={kind} data-active={active} viewBox="0 0 115.556 115.556" fill="none" aria-hidden="true" focusable="false">
<g>
<path d="M28.1667 1.44444L83.7778 0L115.556 55.6111L84.5 112.667L30.3333 115.556L0 58.5L28.1667 1.44444Z" fill="#3155E7"/>
<g>
<path d="M38.619 69.2536C46.5661 69.9489 53.8257 61.1711 54.8339 49.6478C55.8421 38.1245 50.2169 28.2194 42.2698 27.5241C34.3228 26.8289 27.0631 35.6067 26.0549 47.13C25.0468 58.6533 30.6719 68.5584 38.619 69.2536Z" fill="white"/>
<path className={styles.pupils} d="M33.9441 40.4444C36.1107 39 38.2774 41.1667 38.2774 44.7778C38.9996 49.1111 37.5552 54.1667 35.3885 54.8889C32.4996 56.3333 31.0552 52.7222 31.0552 49.1111C30.3329 45.5 31.7774 41.1667 33.9441 40.4444Z" fill="black"/>
</g>
<g>
<path d="M73.784 70.001C82.1399 69.4167 88.2145 58.9436 87.3519 46.6087C86.4894 34.2738 79.0163 24.748 70.6604 25.3323C62.3045 25.9166 56.2299 36.3897 57.0925 48.7246C57.955 61.0596 65.4281 70.5853 73.784 70.001Z" fill="white"/>
<path className={styles.pupils} d="M64.278 39.7222C67.1669 39 69.3336 41.8889 68.6114 45.5C69.3336 49.1111 67.8892 53.4444 65.7225 54.1667C62.8336 54.8889 61.3892 52.7222 61.3892 49.1111C60.6669 45.5 62.1114 40.4444 64.278 39.7222Z" fill="black"/>
</g>

</g>
</svg>
);
 if(kind==='wifi')return (<svg ref={ref} className={`${styles.art} ${className ?? ''}`} data-artwork={kind} data-active={active} viewBox="0 0 320 280" fill="none" aria-hidden="true" focusable="false"><g stroke="#36DDF2" strokeWidth="36" strokeLinecap="round"><path d="M37 87Q160 -10 283 87"/><path d="M80 140Q160 76 240 140"/><path d="M123 194Q160 164 197 194"/></g><circle cx="160" cy="248" r="28" fill="#36DDF2"/><g fill="#fff"><ellipse cx="148" cy="246" rx="12" ry="17"/><ellipse cx="172" cy="246" rx="12" ry="17"/></g><g className={styles.pupils} fill="#24252B"><ellipse cx="152" cy="246" rx="5" ry="8"/><ellipse cx="176" cy="246" rx="5" ry="8"/></g></svg>);
 if(kind==='metro')return (<svg ref={ref} className={`${styles.art} ${className ?? ''}`} data-artwork={kind} data-active={active} viewBox="0 0 520 400" fill="none" aria-hidden="true" focusable="false">
<g data-line="3"><path d="M152 -20L170 24Q178 42 198 51L230 65V112Q230 136 250 148L310 190Q338 209 325 235L305 263Q296 280 274 280H270L350 330L510 390" stroke="#FF9952" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/><g fill="white"><circle cx="170" cy="24" r="7"/><circle cx="230" cy="112" r="7"/><circle cx="310" cy="190" r="7"/><circle cx="350" cy="330" r="7"/></g></g>
<g data-line="2"><path d="M140 105H350Q400 105 400 155V230Q400 280 350 280H120Q70 280 70 230V155Q70 105 140 105Z" stroke="#48CC91" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/><g fill="white"><circle cx="140" cy="105" r="7"/><circle cx="230" cy="105" r="7"/><circle cx="400" cy="175" r="7"/><circle cx="350" cy="280" r="7"/><circle cx="270" cy="280" r="7"/><circle cx="170" cy="280" r="7"/><circle cx="70" cy="230" r="7"/></g><g fill="#fff"><ellipse cx="308" cy="103" rx="11" ry="16"/><ellipse cx="332" cy="103" rx="11" ry="16"/></g><g className={styles.pupils} fill="#24252B"><ellipse cx="311" cy="103" rx="4.5" ry="8"/><ellipse cx="335" cy="103" rx="4.5" ry="8"/></g></g>
<g data-line="1"><path d="M0 360L70 230L110 160L140 105L200 65H280L390 20L510 -10" stroke="#527FF0" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round"/><g fill="white"><circle cx="34" cy="297" r="7"/><circle cx="70" cy="230" r="7"/><circle cx="110" cy="160" r="7"/><circle cx="140" cy="105" r="7"/><circle cx="230" cy="65" r="7"/><circle cx="280" cy="65" r="7"/><circle cx="390" cy="20" r="7"/></g></g></svg>);
 if(kind==='grill')return (<svg ref={ref} className={`${styles.art} ${className ?? ''}`} data-artwork={kind} data-active={active} viewBox="0 0 320 320" fill="none" aria-hidden="true" focusable="false"><circle cx="160" cy="160" r="150" fill="#393A40"/><g stroke="#25262B" strokeWidth="12" strokeLinecap="round"><path d="M80 70V250M160 50V270M240 70V250"/></g><g transform="rotate(-8 150 100)"><rect x="85" y="55" width="130" height="82" rx="16" fill="#ED765E"/><path d="M85 85H215V103H85Z" fill="#F4E5CD"/></g><g transform="rotate(12 110 210)"><rect x="50" y="175" width="112" height="78" rx="16" fill="#ED765E"/><path d="M50 204H162V222H50Z" fill="#F4E5CD"/></g><g transform="rotate(-13 235 205)"><rect x="185" y="165" width="100" height="75" rx="16" fill="#ED765E"/><path d="M185 193H285V211H185Z" fill="#F4E5CD"/><g fill="#fff"><ellipse cx="222" cy="190" rx="12" ry="17"/><ellipse cx="248" cy="190" rx="12" ry="17"/></g><g className={styles.pupils} fill="#24252B"><ellipse cx="226" cy="191" rx="5" ry="8"/><ellipse cx="252" cy="191" rx="5" ry="8"/></g></g></svg>);
 return null;
}
