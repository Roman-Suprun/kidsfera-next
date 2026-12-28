import { sectionSeo } from "@/lib/page-copy";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ProjectsBrowser } from "@/components/projects-browser";
import { StrapiImage } from "@/components/strapi-image";
import { getEnabledLocaleStaticParams } from "@/lib/locale-routing";
import { isLocale, withLocale } from "@/lib/i18n";
import { paginatedMetadata, readSectionParams, type ListingSearchParams } from "@/lib/pagination";
import { getProjectCategories, getProjectsPage, getProjectPage } from "@/lib/strapi";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<ListingSearchParams>;
};

export async function generateStaticParams() {
  return getEnabledLocaleStaticParams();
}

async function loadProjects({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const { pageNumber, slug, path } = readSectionParams(withLocale(locale, "/projects"), await searchParams);
  const [page, categories, { projects, pagination }] = await Promise.all([
    getProjectsPage(locale),
    getProjectCategories(locale),
    getProjectPage(locale, pageNumber, slug),
  ]);
  if (!page || !projects.length) notFound();
  if (slug && !categories.some((category) => category.slug === slug)) notFound();

  return { locale, path, page, categories, projects, pagination, activeSlug: slug };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, path, page, projects, pagination, activeSlug } = await loadProjects(props);
  return paginatedMetadata({
    section: "projects",
    locale,
    path,
    pagination,
    filtered: Boolean(activeSlug),
    seo: sectionSeo(locale, "projects", page.seo),
    title: page.title,
    description: page.subtitle,
    imageUrl: projects[0]?.imageUrl?.url,
  });
}

export default async function ProjectsPage(props: PageProps) {
  const listing = await loadProjects(props);
  const { page, projects } = listing;
  const heroImage = projects.find((project) => project.imageUrl)?.imageUrl;

  return (
    <section className="page-offset min-h-screen bg-[var(--color-background)]">
      <div className="relative h-72 overflow-hidden bg-[var(--color-surface-strong)] md:h-96">
        {heroImage ? (
          <StrapiImage
            alt={heroImage.alt}
            className="object-cover opacity-40"
            fill
            image={heroImage}
            priority
            sizes="100vw"
          />
        ) : null}
        <div className="absolute inset-0 flex w-full flex-col justify-end px-8 pb-12 md:px-16">
          <div className="mx-auto w-full max-w-7xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
              {page.eyebrow}
            </p>
            <h1 className="font-display whitespace-pre-line text-4xl font-bold text-white md:text-6xl">
              {page.title}
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/60">{page.subtitle}</p>
          </div>
        </div>
      </div>

      <ProjectsBrowser {...listing} />
    </section>
  );
}
