"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  locales,
  localeLabels,
  localeHreflang,
  type Locale,
} from "@/lib/i18n";

interface LanguageSwitcherProps {
  lang: Locale;
  /** Post slugs available per locale — used to fall back when a translation is missing */
  postSlugsByLocale: Record<Locale, string[]>;
}

function stripLocalePrefix(pathname: string): string {
  // Match longer prefixes first so /zh-tw wins over /zh
  const sorted = [...locales].sort((a, b) => b.length - a.length);
  for (const locale of sorted) {
    if (pathname === `/${locale}`) return "";
    if (pathname.startsWith(`/${locale}/`)) {
      return pathname.slice(`/${locale}`.length); // e.g. "/posts"
    }
  }
  return pathname;
}

function resolveHref(
  target: Locale,
  pathWithoutLocale: string,
  postSlugsByLocale: Record<Locale, string[]>
): string {
  const postMatch = pathWithoutLocale.match(/^\/posts\/([^/#?]+)\/?$/);
  if (postMatch) {
    const slug = postMatch[1];
    const available = postSlugsByLocale[target] ?? [];
    if (!available.includes(slug)) {
      return `/${target}/posts`;
    }
  }
  return `/${target}${pathWithoutLocale}`;
}

export function LanguageSwitcher({
  lang,
  postSlugsByLocale,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${lang}`;
  const pathWithoutLocale = stripLocalePrefix(pathname);

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-neutral-400">
      {locales.map((locale, index) => {
        const href = resolveHref(locale, pathWithoutLocale, postSlugsByLocale);
        const label = localeLabels[locale];
        const isCurrent = locale === lang;
        return (
          <span key={locale} className="inline-flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true">/</span>}
            {isCurrent ? (
              <span className="text-neutral-900 dark:text-neutral-100">{label}</span>
            ) : (
              <Link
                href={href}
                className="hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
                hrefLang={localeHreflang[locale]}
              >
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </span>
  );
}
