'use client';

/**
 * Locale-switcher popover — Client Component.
 * Keyboard: ArrowDown/Up navigates items, Escape closes and returns focus to
 * trigger, Tab closes the panel. Click-outside also closes.
 */
import { useId, useRef, useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { routing, type Locale } from '@/i18n/routing';
import { useLocale } from 'next-intl';
import styles from './LanguageSwitch.module.css';

const LOCALES = routing.locales as unknown as Locale[];

/* Native-script display names — always shown in the locale's own script,
 * regardless of which language the UI is currently in (matches the
 * animate-ui.com / standard locale-picker convention). */
const NATIVE_NAMES: Record<Locale, string> = {
  id: 'Bahasa Indonesia',
  en: 'English',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  ar: 'العربية',
};

export function LanguageSwitch() {
  const t = useTranslations('languageSwitch');
  const router = useRouter();
  const pathname = usePathname();
  const currentLocale = useLocale() as Locale;

  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  const panelId = useId();

  const others = LOCALES.filter((l) => l !== currentLocale);

  const close = useCallback(() => setIsOpen(false), []);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Focus the first item after the panel becomes visible
  const focusItem = useCallback((idx: number) => {
    if (!panelRef.current) return;
    const items = Array.from(
      panelRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    );
    if (items.length === 0) return;
    const i = ((idx % items.length) + items.length) % items.length;
    items[i]?.focus();
  }, []);

  // Click-outside closes the panel
  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        close();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen, close]);

  // Focus first item when panel opens
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => focusItem(0));
    }
  }, [isOpen, focusItem]);

  const handleTriggerClick = () => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      open();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      open();
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      close();
    }
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (!panelRef.current) return;
    const items = Array.from(
      panelRef.current.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    );
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusItem(idx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusItem(idx - 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      close();
      triggerRef.current?.focus();
    } else if (e.key === 'Tab') {
      close();
    }
  };

  const handleLocaleSelect = (locale: Locale) => {
    close();
    router.replace(pathname, { locale });
  };

  return (
    <div ref={rootRef} className={styles.langCombo}>
      <button
        ref={triggerRef}
        type="button"
        className={[styles.trigger, isOpen ? styles.triggerOpen : '']
          .filter(Boolean)
          .join(' ')}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={t('switchTo')}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
      >
        {/* Globe icon */}
        <svg
          className={styles.globe}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path d="M3 12h18" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 3c2.6 3 2.6 15 0 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M12 3c-2.6 3-2.6 15 0 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>

        <span className={styles.code}>{t(currentLocale)}</span>

        {/* Caret icon */}
        <svg
          className={[styles.caret, isOpen ? styles.caretOpen : '']
            .filter(Boolean)
            .join(' ')}
          width="10"
          height="10"
          viewBox="0 0 12 12"
          aria-hidden="true"
        >
          <path
            d="M2 4l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <ul
        ref={panelRef}
        id={panelId}
        role="menu"
        aria-hidden={!isOpen}
        className={[styles.panel, isOpen ? styles.panelOpen : '']
          .filter(Boolean)
          .join(' ')}
        onKeyDown={handlePanelKeyDown}
      >
        {others.map((locale) => (
          <li key={locale} role="none">
            <button
              type="button"
              role="menuitem"
              lang={locale}
              tabIndex={isOpen ? 0 : -1}
              className={styles.item}
              onClick={() => handleLocaleSelect(locale)}
            >
              {NATIVE_NAMES[locale]}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
