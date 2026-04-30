import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['id', 'en', 'zh', 'ja', 'ko', 'ar'] as const,
  defaultLocale: 'id',
  localePrefix: 'as-needed',
  localeDetection: false
});

export type Locale = (typeof routing.locales)[number];

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
