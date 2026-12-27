import Link from "next/link";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { pageUrl, paginationLabels } from "@/lib/pagination";
import type { Locale } from "@/lib/i18n";
import type { PaginationInfo } from "@/lib/strapi";

type Props = {
  locale: Locale;
  path: string;
  pagination: PaginationInfo;
};

function pageNumbers(page: number, count: number) {
  if (count <= 5) return Array.from({ length: count }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, 4, null, count];
  if (page >= count - 2) return [1, null, count - 3, count - 2, count - 1, count];
  return [1, null, page - 1, page, page + 1, null, count];
}

const control = "inline-flex h-10 w-10 min-w-0 items-center justify-center rounded-xl text-sm font-bold tabular-nums sm:h-11 sm:w-11";
const link = `${control} border border-[var(--color-border)] bg-white transition-colors duration-200 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]`;

export function Pagination({ locale, path, pagination }: Props) {
  const { page, pageCount } = pagination;
  if (pageCount <= 1) return null;
  const labels = paginationLabels[locale];

  function arrow(direction: "prev" | "next") {
    const target = direction === "prev" ? page - 1 : page + 1;
    const Icon = direction === "prev" ? ChevronLeftIcon : ChevronRightIcon;
    const icon = <Icon className="h-4 w-4" aria-hidden="true" />;

    return target < 1 || target > pageCount ? (
      <span aria-hidden="true" className={`${control} bg-[var(--color-panel)] opacity-40`}>{icon}</span>
    ) : (
      <Link href={pageUrl(path, target)} prefetch={false} aria-label={labels[direction]} rel={direction} className={link}>
        {icon}
      </Link>
    );
  }

  return (
    <nav aria-label={labels.nav} className="mt-10 flex items-center justify-center gap-1 sm:gap-2">
      {arrow("prev")}
      {pageNumbers(page, pageCount).map((number, index) => {
        if (number === null) {
          return <span aria-hidden="true" key={`gap-${index}`} className="text-[var(--color-muted-foreground)]">…</span>;
        }
        const label = `${labels.page} ${number}`;
        return number === page ? (
          <span key={number} aria-label={label} aria-current="page" className={`${control} bg-[var(--color-primary)] text-white`}>
            {number}
          </span>
        ) : (
          <Link key={number} href={pageUrl(path, number)} prefetch={false} aria-label={label} className={link}>
            {number}
          </Link>
        );
      })}
      {arrow("next")}
    </nav>
  );
}
