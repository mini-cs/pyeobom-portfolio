import type { ReactNode } from "react";
import styles from "./IPhoneFrame.module.css";

// Side buttons: [side, top, height] in px.
const buttons = [
  ["left", 110, 30],
  ["left", 160, 56],
  ["left", 228, 56],
  ["right", 180, 86],
] as const;

export default function IPhoneFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className ? `${styles.iphone} ${className}` : styles.iphone}>
      {buttons.map(([side, top, height]) => (
        <span key={`${side}${top}`} aria-hidden="true" className={styles.button} style={{ [side]: -3, top, height }} />
      ))}
      <div className={styles.screen}>
        <div className={styles.bar} aria-hidden="true">
          <span>9:41</span>
          <span className={styles.battery} />
        </div>
        <span className={styles.island} aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}
