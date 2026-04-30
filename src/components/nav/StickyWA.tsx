'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import styles from './StickyWA.module.css';

export interface StickyWAProps {
  /** Pre-built WhatsApp URL (wa.me/... with encoded message). */
  whatsappUrl: string;
  /**
   * Scroll threshold (px from top) before the button appears.
   * Defaults to 300 — roughly past the hero section.
   */
  threshold?: number;
}

export function StickyWA({ whatsappUrl, threshold = 300 }: StickyWAProps) {
  const tCommon = useTranslations('common');
  const [visible, setVisible] = useState(false);
  const scrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      scrollY.current = y;
      setVisible(y > threshold);
    };

    // Check on mount in case page is already scrolled
    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return (
    <a
      className={[styles.stickyWa, visible ? styles.visible : ''].filter(Boolean).join(' ')}
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={tCommon('whatsappLabel')}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M17.6 14.2c-.3-.2-1.7-.9-2-1s-.5-.2-.7.2c-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.2-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-1-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.1.2 2.1 3.2 5 4.4.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.1-.6-.3z" />
        <path d="M12 2C6.5 2 2 6.5 2 12c0 1.7.4 3.3 1.2 4.7L2 22l5.4-1.2c1.4.7 3 1.2 4.6 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3c-.8-1.3-1.3-2.8-1.3-4.4 0-4.5 3.7-8.2 8.2-8.2s8.2 3.7 8.2 8.2-3.7 8.2-8.2 8.2z" />
      </svg>
    </a>
  );
}
