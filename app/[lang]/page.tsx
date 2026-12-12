import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getThoughts, getPosts } from "@/lib/content";
import { buildAlternates, getDictionary, type Locale } from "@/lib/i18n";
import { ThoughtCard } from "@/components/thought-card";
import { PostCard } from "@/components/post-card";
import { ProfileIntro } from "@/components/profile-intro";
import { compileMDX } from "next-mdx-remote/rsc";
import { thoughtMdxOptions, thoughtMdxComponents } from "@/lib/thought-mdx";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { lang } = await params;
  return {
    alternates: buildAlternates(lang as Locale, ""),
  };
}

export default async function Home({ params }: PageProps) {
  const { lang: langParam } = await params;
  const lang = langParam as Locale;
  const dict = getDictionary(lang);
  const t = dict.home;
  const thoughts = getThoughts(lang).slice(0, 5);
  const posts = getPosts(lang).slice(0, 3);

  const compiledThoughts = await Promise.all(
    thoughts.map(async (thought) => {
      const { content: rendered } = await compileMDX({
        source: thought.content,
        options: thoughtMdxOptions,
        components: thoughtMdxComponents,
      });
      return { ...thought, rendered };
    })
  );

  return (
    <div>
      <div className="mb-10 overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800">
        <Image
          src="/images/brand/blog-cover-hero-v1.png"
          alt={dict.ui.brandCoverAlt}
          width={1500}
          height={900}
          sizes="(max-width: 767px) calc(100vw - 3rem), 672px"
          className="h-auto w-full"
          priority
        />
      </div>

      <section className="mb-12 space-y-4 text-neutral-600 dark:text-neutral-400 leading-relaxed">
        <ProfileIntro lang={lang} />
      </section>

      {compiledThoughts.length > 0 && (
        <section className="mb-12">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-semibold">{t.recentThoughts}</h2>
            <Link
              href={`/${lang}/thoughts`}
              className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              {t.all} &rarr;
            </Link>
          </div>
          {compiledThoughts.map((thought) => (
            <ThoughtCard key={thought.slug} lang={lang} {...thought} />
          ))}
        </section>
      )}

      {posts.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-semibold">{t.recentPosts}</h2>
            <Link
              href={`/${lang}/posts`}
              className="text-sm text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              {t.all} &rarr;
            </Link>
          </div>
          {posts.map((post) => (
            <PostCard key={post.slug} lang={lang} {...post} />
          ))}
        </section>
      )}
    </div>
  );
}
