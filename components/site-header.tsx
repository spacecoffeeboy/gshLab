'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './site-header.module.css';

export function SiteHeader() {
  const candidate = usePathname() === '/landing-b';
  if (candidate) return (
    <header className={styles.candidate}>
      <Link href="/" className={styles.identity} aria-label="Almeng-E home — R·MN·E">
        <img src="/brand/rmne/favicon.svg" width="40" height="40" alt="" />
        <span>R·MN·E</span>
      </Link>
    </header>
  );
  return (
    <header className="masthead">
      <a href="/" className="brand" aria-label="Almeng-E home">
        <span className="brand-mark" aria-hidden="true"><img src="/brand/almengi-al.svg" width="40" height="40" alt="" /></span>
        <span className="brand-copy"><span className="brand-wordmark">Almeng-E</span><span className="brand-tagline">A little more Korea</span></span>
      </a>
    </header>
  );
}
