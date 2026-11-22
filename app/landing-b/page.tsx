import type { Metadata } from 'next';
import styles from './landing.module.css';
import { RollingHero } from './rolling-hero';
import { CharacterStories } from './character-stories';
export const metadata: Metadata = {
 title: 'Almeng-E — Landing B',
 robots: { index: false, follow: false },
};

export default function LandingB() {
 return (
  <main id="main-content" className={styles.landing}>
   <RollingHero />
   <CharacterStories />
  </main>
 );
}
