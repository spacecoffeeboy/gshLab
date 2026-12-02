import Link from 'next/link';
import styles from './almenge-hero.module.css';
export function AlmengeHero(){return <main id="main-content" className={styles.landing}>
 <section className={styles.hero} aria-labelledby="hero-title">
  <div className={styles.content}>
   <div className={styles.lockup} role="img" aria-label="R·MN·E — Almeng-E"><img className={styles.wordmark} src="/brand/almenge-core/wordmark.svg" width="780" height="171" alt=""/><img className={styles.seed} src="/brand/almenge-core/almenge.svg" width="116" height="116" alt=""/></div>
   <h1 id="hero-title" className={styles.title}><span>Get a little closer to Korea.</span><span>One quiz at a time.</span></h1>
   <div className={styles.action}><Link className={styles.start} href="/start">Start quiz <span aria-hidden="true">→</span></Link><p className={styles.details}>About 3 min <span aria-hidden="true">·</span> No login required</p></div>
  </div>
  <img className={styles.wifi} src="/brand/almenge-core/wifi.svg" alt="" aria-hidden="true"/>
  <img className={styles.metro} src="/brand/almenge-core/metro.svg" alt="" aria-hidden="true"/>
  <img className={styles.grill} src="/brand/almenge-core/grill.svg" alt="" aria-hidden="true"/>
 </section>
 </main>;}
