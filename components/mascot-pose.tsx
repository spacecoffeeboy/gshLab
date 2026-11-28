import styles from './mascot-pose.module.css';

/** Decorative companions: never convey correctness, score or an actionable state. */
export function MascotPose({pose}:{pose:'gari-wave'|'roro-wink'}) {
  return <span aria-hidden="true" data-mascot-pose={pose} className={`${styles.pose} ${pose==='gari-wave'?styles.gari:styles.roro}`} />;
}
