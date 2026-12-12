import Link from "next/link";
import { getDictionary, type Locale, locales } from "@/lib/i18n";
import { getPosts } from "@/lib/content";
import { LanguageSwitcher } from "@/components/language-switcher";

export function Footer({ lang }: { lang: Locale }) {
  const ui = getDictionary(lang).ui;
  const postSlugsByLocale = Object.fromEntries(
    locales.map((locale) => [locale, getPosts(locale).map((p) => p.slug)])
  ) as Record<Locale, string[]>;

  return (
    <footer className="py-8 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-4 flex-wrap">
      <p className="text-sm text-neutral-500">Bryant Chen</p>
      <div className="flex items-center gap-3 flex-wrap justify-end">
        <Link
          href={`/${lang}/evolution`}
          className="text-sm text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
        >
          {ui.evolution}
        </Link>
        <a
          href={`/${lang}/feed.xml`}
          className="text-sm text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
          target="_blank"
          rel="noopener noreferrer"
        >
          RSS
        </a>
        <LanguageSwitcher lang={lang} postSlugsByLocale={postSlugsByLocale} />
      </div>
    </footer>
  );
}
