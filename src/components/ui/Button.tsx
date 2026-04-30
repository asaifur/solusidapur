/**
 * Polymorphic button — renders <a> if href is provided, <button> otherwise.
 * Server Component.
 */
import styles from './Button.module.css';

export interface Props {
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'ghost' | 'secondary' | 'outline' | 'on-dark' | 'pill' | 'wa';
  size?: 'sm' | 'md' | 'lg';
  external?: boolean;
  className?: string;
  ariaLabel?: string;
  children?: React.ReactNode;
}

const variantClass: Record<NonNullable<Props['variant']>, string> = {
  primary:    styles.btnPrimary,
  ghost:      styles.btnGhost,
  secondary:  styles.btnSecondary,
  outline:    styles.btnOutline,
  'on-dark':  styles.btnOnDark,
  pill:       styles.btnPill,
  wa:         styles.btnWa,
};

const sizeClass: Record<NonNullable<Props['size']>, string> = {
  sm: styles.btnSm,
  md: styles.btnMd,
  lg: styles.btnLg,
};

export function Button({
  href,
  type = 'button',
  variant = 'primary',
  size = 'md',
  external = false,
  className = '',
  ariaLabel,
  children,
}: Props) {
  const classes = [
    styles.btn,
    variantClass[variant],
    sizeClass[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const externalAttrs =
    external && href?.startsWith('http')
      ? { target: '_blank', rel: 'noopener noreferrer' }
      : {};

  if (href) {
    return (
      <a href={href} className={classes} aria-label={ariaLabel} {...externalAttrs}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
