import Link from "next/link";

import { ArrowRightIcon, MapPinIcon } from "@/components/icons";
import { ListingFilters } from "@/components/listing-filters";
import { Pagination } from "@/components/pagination";
import { StrapiImage } from "@/components/strapi-image";
import type { Locale } from "@/lib/i18n";
import { withLocale } from "@/lib/i18n";
import { inferProjectThemeColor } from "@/lib/project-presentation";
import type { Category, PaginationInfo, Project, ProjectsPage } from "@/lib/strapi";

type Props = {
  locale: Locale;
  pagination: PaginationInfo;
  path: string;
  activeSlug?: string;
  projects: Project[];
  categories: Category[];
  page: Pick<ProjectsPage, "filterAllLabel" | "viewProjectLabel">;
};

export function ProjectsBrowser({ locale, projects, page, categories, pagination, path, activeSlug }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-10">
        <ListingFilters
          path={withLocale(locale, "/projects")}
          allLabel={page.filterAllLabel}
          activeSlug={activeSlug}
          categories={categories.map(({ slug, name, themeColor }) => ({
            slug, name, color: themeColor || inferProjectThemeColor(name),
          }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => {
          return (
            <Link
              key={project.slug}
              className="group overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white text-left transition-all hover:border-[color:rgba(255,69,0,0.24)] hover:shadow-xl"
              href={withLocale(locale, `/projects/${project.slug}`)}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-panel)]">
                {project.imageUrl ? (
                  <StrapiImage
                    alt={project.imageUrl.alt}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    fill
                    image={project.imageUrl}
                    sizes="(min-width: 1280px) 26vw, (min-width: 768px) 50vw, 100vw"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                <div className="absolute left-3 top-3 flex max-w-[70%] flex-wrap gap-1">
                  {project.categories.slice(0, 2).map((category) => (
                    <span
                      key={`${project.slug}-${category.slug}`}
                      className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
                      style={{ backgroundColor: category.themeColor }}
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
                {project.countryFlag ? (
                  <div className="absolute right-3 top-3 text-2xl">{project.countryFlag}</div>
                ) : null}
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
                  <p className="font-display text-sm font-bold text-white">{project.title}</p>
                  {project.yearLabel ? (
                    <p className="shrink-0 text-xs text-white/75">{project.yearLabel}</p>
                  ) : null}
                </div>
              </div>

              <div className="p-5">
                <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--color-muted-foreground)]">
                  {project.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPinIcon className="h-3.5 w-3.5" />
                      {project.location}
                    </span>
                  ) : null}
                  {project.area ? <span>{project.area}</span> : null}
                  {project.clientName ? <span>{project.clientName}</span> : null}
                </div>

                <p className="text-sm text-[var(--color-foreground)]/75">{project.subtitle}</p>

                {project.testimonial ? (
                  <p className="mt-3 text-xs italic text-[var(--color-muted-foreground)]">
                    “{project.testimonial.quote}”
                  </p>
                ) : null}

                <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] transition-all group-hover:gap-2">
                  {page.viewProjectLabel}
                  <ArrowRightIcon className="h-3 w-3" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <Pagination locale={locale} path={path} pagination={pagination} />
    </div>
  );
}
