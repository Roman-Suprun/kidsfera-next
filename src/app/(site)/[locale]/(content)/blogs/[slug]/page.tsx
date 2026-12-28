import { RelatedLinks } from "@/components/related-links";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { CalendarIcon, ChevronLeftIcon, ClockIcon } from "@/components/icons";
import { StrapiImage } from "@/components/strapi-image";
import { buildBreadcrumbSchema, StructuredData } from "@/components/structured-data";
import { getLocalizedStaticParams } from "@/lib/locale-routing";
import { buildMetadata } from "@/lib/metadata";
import { isLocale, type Locale, withLocale } from "@/lib/i18n";
import {
  getBaseSiteUrl,
  getBlogPage,
  getBlogPostBySlug,
  getBlogPosts,
} from "@/lib/strapi";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

const dateLocales: Record<Locale, string> = {
  en: "en-GB",
  uk: "uk-UA",
  ru: "ru-RU",
  pl: "pl-PL",
};

function formatBlogDate(locale: Locale, isoDate: string) {
  return new Intl.DateTimeFormat(dateLocales[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(isoDate));
}

type ArticleTextBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

function parseArticleText(text: string): ArticleTextBlock[] {
  const blocks: ArticleTextBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const addParagraph = () => {
    const paragraph = paragraphLines.join("\n").trim();

    if (paragraph) {
      blocks.push({ type: "paragraph", text: paragraph });
    }

    paragraphLines = [];
  };
  const addList = () => {
    if (listItems.length) {
      blocks.push({ type: "list", items: listItems });
    }

    listItems = [];
  };

  for (const line of text.split(/\r?\n/)) {
    const listItem = line.match(/^\s*[*•-]\s+(.+)$/);

    if (listItem) {
      addParagraph();
      listItems.push(listItem[1]);
    } else if (line.trim()) {
      addList();
      paragraphLines.push(line);
    } else {
      addParagraph();
      addList();
    }
  }

  addParagraph();
  addList();

  return blocks;
}

export async function generateStaticParams() {
  return getLocalizedStaticParams(getBlogPosts);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const post = await getBlogPostBySlug(locale, slug);

  if (!post) {
    return {};
  }

  return buildMetadata(post.seo, {
    title: post.title,
    description: post.excerpt,
    baseUrl: getBaseSiteUrl(),
    canonicalPath: withLocale(locale, `/blogs/${slug}`),
    imageUrl: post.coverImage?.url,
    openGraphType: "article",
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const [page, post, allPosts] = await Promise.all([
    getBlogPage(typedLocale),
    getBlogPostBySlug(typedLocale, slug),
    getBlogPosts(typedLocale),
  ]);

  if (!page || !post) {
    notFound();
  }

  const relatedPosts = allPosts
    .filter(
      (entry) =>
        entry.slug !== post.slug &&
        entry.category?.slug &&
        entry.category.slug === post.category?.slug,
    )
    .slice(0, 3);
  const categoryColor = post.category?.color ?? "#FF4500";
  const hasAuthor = post.authorName.length > 0;
  const hasAuthorRole = post.authorRole.length > 0;
  const origin = getBaseSiteUrl();
  const postPath = withLocale(typedLocale, `/blogs/${post.slug}`);
  const structuredData = [
    buildBreadcrumbSchema(origin, [
      { name: "Home", path: withLocale(typedLocale) },
      { name: page.heroTitle, path: withLocale(typedLocale, "/blogs") },
      { name: post.title, path: postPath },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.excerpt,
      mainEntityOfPage: new URL(postPath, `${origin}/`).toString(),
      datePublished: post.publishDate,
      ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
      ...(post.coverImage ? { image: [post.coverImage.url] } : {}),
      author: hasAuthor
        ? { "@type": "Person", name: post.authorName }
        : { "@id": `${origin}/#organization` },
      publisher: { "@id": `${origin}/#organization` },
      ...(post.category ? { articleSection: post.category.name } : {}),
    },
  ];

  return (
    <>
      <StructuredData data={structuredData} />
      <section className="page-offset min-h-screen bg-[var(--color-background)]">
      <div className="relative h-[50vh] overflow-hidden bg-[var(--color-surface-strong)]">
        {post.coverImage ? (
          <StrapiImage
            alt={post.coverImage.alt}
            className="h-full w-full object-cover opacity-80"
            fill
            image={post.coverImage}
            priority
            sizes="100vw"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <Link
          href={withLocale(typedLocale, "/blogs")}
          className="absolute left-6 top-6 flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/25"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          {page.backToBlogLabel}
        </Link>

        <div className="absolute bottom-0 left-0 right-0 mx-auto max-w-4xl px-6 pb-10">
          {post.category ? (
            <span
              className="mb-4 inline-block rounded-full px-3 py-1.5 text-xs font-bold text-white"
              style={{ backgroundColor: categoryColor }}
            >
              {post.category.name}
            </span>
          ) : null}
          <h1 className="font-display text-2xl font-bold leading-tight text-white md:text-4xl">
            {post.title}
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-10 flex flex-wrap items-center gap-5 border-b border-[var(--color-border)] pb-8">
          {hasAuthor ? (
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold"
                style={{
                  backgroundColor: `${categoryColor}30`,
                  color: categoryColor,
                }}
              >
                {post.authorName.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold">{post.authorName}</p>
                {hasAuthorRole ? (
                  <p className="text-xs text-[var(--color-muted-foreground)]">
                    {post.authorRole}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <div
            className={`${hasAuthor ? "ml-auto " : ""}flex flex-wrap items-center gap-4 text-xs text-[var(--color-muted-foreground)]`}
          >
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon className="h-3.5 w-3.5" />
              {formatBlogDate(typedLocale, post.publishDate)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="h-3.5 w-3.5" />
              {post.readTimeMinutes} {page.readTimeLabel}
            </span>
          </div>
        </div>

        <p
          className="mb-10 border-l-4 pl-5 text-lg font-medium leading-relaxed text-[var(--color-muted-foreground)]"
          style={{ borderColor: categoryColor }}
        >
          {post.excerpt}
        </p>

        <div className="flex flex-col gap-10">
          {post.bodySections.map((section) => (
            <div key={`${post.slug}-${section.heading}`}>
              <h2 className="font-display mb-4 text-lg font-bold">{section.heading}</h2>
              <div className="space-y-5 text-base leading-relaxed text-[color:rgba(20,18,16,0.8)]">
                {parseArticleText(section.text).map((block, index) =>
                  block.type === "paragraph" ? (
                    <p key={index} className="whitespace-pre-line">
                      {block.text}
                    </p>
                  ) : (
                    <ul key={index} className="list-disc space-y-3 pl-6 marker:text-[var(--color-primary)]">
                      {block.items.map((item, itemIndex) => (
                        <li key={itemIndex}>{item}</li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>

        <RelatedLinks locale={typedLocale} group={post.relatedLinks} />

        {hasAuthor ? (
          <div className="mt-16 flex items-start gap-5 rounded-[2rem] bg-[var(--color-panel)] p-8">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white"
              style={{ backgroundColor: categoryColor }}
            >
              {post.authorName.charAt(0)}
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-widest text-[var(--color-muted-foreground)]">
                {page.authorLabel}
              </p>
              <p className="font-bold">{post.authorName}</p>
              {hasAuthorRole ? (
                <p className="text-sm text-[var(--color-muted-foreground)]">{post.authorRole}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {relatedPosts.length ? (
          <div className="mt-16">
            <h2 className="font-display mb-7 text-xl font-bold">{page.relatedArticlesTitle}</h2>
            <div className="grid gap-5 sm:grid-cols-3">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.slug}
                  href={withLocale(typedLocale, `/blogs/${relatedPost.slug}`)}
                  className="group overflow-hidden rounded-[1.5rem] border border-[var(--color-border)] bg-white transition-all hover:border-[color:rgba(255,69,0,0.2)] hover:shadow-md"
                >
                  <div className="relative aspect-video overflow-hidden bg-[var(--color-panel)]">
                    {relatedPost.coverImage ? (
                      <StrapiImage
                        alt={relatedPost.coverImage.alt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        fill
                        image={relatedPost.coverImage}
                        sizes="(min-width: 640px) 33vw, 100vw"
                      />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <p className="font-display text-xs font-bold leading-snug transition-colors group-hover:text-[var(--color-primary)]">
                      {relatedPost.title}
                    </p>
                    <p className="mt-2 text-xs text-[var(--color-muted-foreground)]">
                      {relatedPost.readTimeMinutes} {page.minutesShortLabel}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-12 text-center">
          <Link
            href={withLocale(typedLocale, "/blogs")}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-primary)] px-7 py-3.5 font-semibold text-white transition-colors hover:bg-[#e03d00]"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            {page.backToBlogLabel}
          </Link>
        </div>
      </div>
      </section>
    </>
  );
}
