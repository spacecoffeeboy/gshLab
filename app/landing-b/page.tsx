import type { Metadata } from 'next';
import Link from 'next/link';
import styles from './landing.module.css';

export const metadata: Metadata = {
  title: 'R·MN·E — A little closer to Korea',
  description: 'Get a little closer to Korea. One quiz at a time.',
  robots: { index: false, follow: false },
  icons: { icon: '/brand/rmne/favicon.svg' },
};

export default function LandingB() {
  return (
    <main id="main-content" className={styles.candidate}>
      <section className={styles.hero} aria-labelledby="candidate-title">
        <div className={styles.lockup} aria-hidden="true">
          <div className={styles.wordmark}><img src="/brand/rmne/wordmark.svg" width="780" height="171" alt="" /></div>
          <div className={styles.seed}><img src="/brand/rmne/almenge.svg" width="116" height="116" alt="" /></div>
        </div>
        <h1 id="candidate-title" className={styles.message}><span>Get a little closer to Korea.</span><span>One quiz at a time.</span></h1>
        <div className={styles.action}>
          <Link className={styles.start} href="/start">Start quiz <img src="/brand/rmne/start-arrow.svg" width="20" height="20" alt="" /></Link>
          <p className={styles.details}><span>About 3 min</span><span aria-hidden="true">·</span><span>No login required</span></p>
        </div>
        <div className={styles.illustration} aria-hidden="true">
          <img className={styles.stones} src="/brand/rmne/stones.svg" alt="" />
          <img className={styles.ripples} src="/brand/rmne/ripples.svg" alt="" />
          <img className={styles.gari} src="/brand/rmne/gari.svg" alt="" />
          <img className={styles.roro} src="/brand/rmne/roro.svg" alt="" />
        </div>
      </section>
    </main>
  );
}
