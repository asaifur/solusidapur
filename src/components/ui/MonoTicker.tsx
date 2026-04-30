/**
 * Infinite CSS marquee strip — pure keyframe animation, no JS required.
 * Server Component.
 */
import styles from './MonoTicker.module.css';

export interface Props {
  items?: string[];
  speed?: number;
  variant?: 'default' | 'on-dark';
  className?: string;
}

const DEFAULT_ITEMS = [
  'Sejak 2016',
  'Workshop · Depok ID',
  'Stainless 201 / 304 / 316',
  'WhatsApp Ready',
  'Custom Fabrication',
  'Gas · Ducting · Fresh Air',
];

export function MonoTicker({
  items = DEFAULT_ITEMS,
  speed = 50,
  variant = 'default',
  className = '',
}: Props) {
  // Quadruple the items so the seamless-loop translation (-25%) always has
  // enough content on screen — matches the original Astro implementation.
  const repeated = [...items, ...items, ...items, ...items];

  const rootClass = [
    styles.monoTicker,
    variant === 'on-dark' ? styles.monoTickerOnDark : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={rootClass}
      role="marquee"
      aria-hidden="true"
      style={{ '--ticker-speed': `${speed}s` } as React.CSSProperties}
    >
      <div className={styles.monoTickerTrack}>
        {repeated.map((text, i) => (
          <span key={i} className={styles.monoTickerItem}>
            <span className={styles.monoTickerSep} aria-hidden="true">·</span>
            <span>{text}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
