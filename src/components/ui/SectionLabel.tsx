/**
 * UPPERCASE eyebrow label — 13px / 700 / 1.5px tracking.
 * Used above section h2s as the BMW-style category mark.
 * Server Component.
 */
import styles from './SectionLabel.module.css';

export interface Props {
  num: string;
  label: string;
  sub?: string;
  variant?: 'default' | 'on-dark';
  className?: string;
}

export function SectionLabel({
  num,
  label,
  sub,
  variant = 'default',
  className = '',
}: Props) {
  const classes = [
    styles.sectionLabel,
    variant === 'on-dark' ? styles.sectionLabelOnDark : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes}>
      <span className={styles.sectionLabel__num}>{num}</span>
      <span className={styles.sectionLabel__sep} aria-hidden="true" />
      <span className={styles.sectionLabel__label}>{label}</span>
      {sub && <span className={styles.sectionLabel__sub}>{sub}</span>}
    </div>
  );
}
