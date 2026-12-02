import Link from 'next/link';
import {HeroArtwork} from '@/components/hero-artwork';
import styles from './about.module.css';
export default function About(){return <main id="main-content" className={styles.page}>
 <section className={styles.layout} aria-labelledby="about-title">
  <div className={styles.copy}>
   <p className="eyebrow">ABOUT RMNE</p><h1 id="about-title">A little fun.<br/>A little more inside.</h1>
   <div className={styles.pair}><p>Almengi (알맹이) is a native Korean word for what’s inside once the shell is removed. It also means the essence—the part that matters.</p><p lang="ko" className={styles.korean}>알맹이는 순우리말로, 껍질을 벗기고 남은 속을 뜻해요. 핵심이나 실속을 비유하기도 해요.</p></div>
   <div className={styles.pair}><p>There’s more to Korea than meets the eye. Pick up a little of what’s inside, one lighthearted quiz at a time.</p><p lang="ko" className={styles.korean}>그냥 보면 보이지 않는 한국의 알맹이들을 가볍게 퀴즈로 가져가세요.</p></div>
   <div className={styles.pair}><p>RMNE is our shortened English take on 알맹이.</p><p lang="ko" className={styles.korean}>RMNE는 알맹이를 영어로 줄여 표현한 이름이에요.</p></div>
   <Link href="/start" className="primary">Start Quiz <span aria-hidden="true">→</span></Link>
  </div>
  <div className={styles.stage} aria-hidden="true"><div className={styles.figure}><HeroArtwork kind="almenge"/></div><span className={styles.question}>?</span></div>
 </section>
 </main>;}
