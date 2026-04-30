/**
 * 4px M-tricolor divider — the system's only true decorative element.
 * Used as a divider on motorsport chrome, brand-identity moments, hover-state indicators.
 * Never as a button fill or a surface background.
 * Server Component.
 */
import styles from './MStripe.module.css';

export interface Props {
  className?: string;
  height?: number;
}

export function MStripe({ className = '', height = 4 }: Props) {
  const classes = [styles.mStripe, className].filter(Boolean).join(' ');

  return (
    <hr
      className={classes}
      style={{ height: `${height}px` }}
      role="presentation"
    />
  );
}
