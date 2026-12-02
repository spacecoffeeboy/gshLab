import Link from 'next/link';
import styles from './hero.module.css';

export default function AlmengeHero() {
 return (
<section className={styles.hero} aria-labelledby="core-hero-title">
 <div className={styles.content}>
  <div className={styles.lockup} role="img" aria-label="R·MN·E — 알맹이"><img className={styles.wordmark} src="/brand/almenge-core/wordmark.svg" alt=""/><img className={styles.mascot} src="/brand/almenge-core/almenge.svg" alt=""/></div>
  <h1 id="core-hero-title" className={styles.title}><span>Get a little closer to Korea.</span><span>One quiz at a time.</span></h1>
  <div className={styles.action}><Link className={styles.cta} href="/start">Start quiz <span aria-hidden="true">→</span></Link><p className={styles.details}>About 3 min <span aria-hidden="true"> · </span> No login required</p></div>
 </div>
 <img className={styles.wifi} src="/brand/almenge-core/wifi.svg" alt="" aria-hidden="true"/>
 <img className={styles.metro} src="/brand/almenge-core/metro.svg" alt="" aria-hidden="true"/>
</section>
 );
}
