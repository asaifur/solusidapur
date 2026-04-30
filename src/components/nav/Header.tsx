'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { LanguageSwitch } from '@/components/ui/LanguageSwitch';
import styles from './Header.module.css';

const CAT_SLUGS = [
  'cooking-equipment',
  'working-equipment',
  'washing-equipment',
  'baking-equipment',
  'bar-display',
  'instalasi-gas',
  'fresh-air',
  'ducting',
] as const;

export interface HeaderProps {
  whatsappUrl: string;
  /**
   * Service submenu items. Each entry is a slug + localised title.
   * Pass from the parent (Server Component) to avoid fetching inside.
   */
  serviceItems?: ReadonlyArray<{ slug: string; title: string }>;
}

interface NavItem {
  labelKey: string;
  href: string;
  children?: ReadonlyArray<{ label: string; href: string }>;
}

export function Header({ whatsappUrl, serviceItems = [] }: HeaderProps) {
  const t = useTranslations('header');
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);

  // Close mobile menu on route changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [isOpen]);

  const nav: NavItem[] = [
    { labelKey: 'home', href: '/' },
    { labelKey: 'about', href: '/about/' },
    {
      labelKey: 'services',
      href: '/services/',
      children:
        serviceItems.length > 0
          ? serviceItems.map(({ slug, title }) => ({
              label: title,
              href: `/services/${slug}/`,
            }))
          : CAT_SLUGS.map((slug) => ({ label: slug, href: `/services/${slug}/` })),
    },
    { labelKey: 'articles', href: '/artikel/' },
    { labelKey: 'contact', href: '/contact/' },
  ];

  const isActive = (href: string) => {
    const normalize = (p: string) => p.replace(/\/$/, '') || '/';
    const np = normalize(href);
    const cp = normalize(pathname);
    return np === '/' ? cp === '/' : cp.startsWith(np);
  };

  const toggleMenu = () => setIsOpen((prev) => !prev);

  return (
    <>
      <header className={styles.header}>
        <div className={`shell shell--wide ${styles.inner}`}>
          <Link href="/" className={styles.brand} aria-label="Solusi Dapur Restoran — Home">
            <span className={styles.brandBadge} aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <text
                  x="16"
                  y="20"
                  textAnchor="middle"
                  fontFamily="Sora, Inter, sans-serif"
                  fontSize="10"
                  fontWeight="600"
                  fill="currentColor"
                >
                  SDR
                </text>
              </svg>
            </span>
            <span className={styles.brandWordmark}>
              <span className={styles.brandName}>Solusi Dapur Restoran</span>
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Main navigation">
            <ul className={styles.navList}>
              {nav.map((item) => (
                <li
                  key={item.labelKey}
                  className={[styles.navItem, item.children ? styles.hasChildren : '']
                    .filter(Boolean)
                    .join(' ')}
                >
                  <Link
                    href={item.href}
                    className={[styles.navLink, isActive(item.href) ? styles.isActive : '']
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {tNav(item.labelKey as Parameters<typeof tNav>[0])}
                  </Link>
                  {item.children && (
                    <ul className={styles.navMenu}>
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className={[
                              styles.navSublink,
                              isActive(child.href) ? styles.isActive : '',
                            ]
                              .filter(Boolean)
                              .join(' ')}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <LanguageSwitch />
            <a
              className={styles.headerWa}
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tCommon('whatsappLabel')}
            >
              {t('cta')}
            </a>
          </div>

          <button
            type="button"
            className={styles.hamburger}
            aria-label={isOpen ? t('menuClose') : t('menuOpen')}
            aria-expanded={isOpen}
            onClick={toggleMenu}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        className={[styles.mobileMenu, isOpen ? styles.mobileMenuOpen : '']
          .filter(Boolean)
          .join(' ')}
        aria-hidden={!isOpen}
      >
        <div className={styles.mobileMenuLang}>
          <LanguageSwitch />
        </div>
        <ul className={styles.mobileMenuList}>
          {nav.map((item) => (
            <li key={item.labelKey} className={styles.mobileMenuItem}>
              <Link href={item.href} className={styles.mobileMenuLink}>
                {tNav(item.labelKey as Parameters<typeof tNav>[0])}
              </Link>
              {item.children && (
                <ul className={styles.mobileMenuSublist}>
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link href={child.href} className={styles.mobileMenuSublink}>
                        {child.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
        <a
          className={styles.mobileMenuCta}
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('cta')} <span aria-hidden="true">→</span>
        </a>
      </div>
    </>
  );
}
