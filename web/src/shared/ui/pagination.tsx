import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@/shared/lib/types";
import { Button } from "./button";
import { T, useT } from "@/shared/i18n/translate";

export function Pagination({
  meta,
  onPage,
}: {
  meta: PageMeta;
  onPage: (page: number) => void;
}) {
  const t = useT();
  if (meta.total === 0) return null;
  const from = (meta.page - 1) * meta.limit + 1;
  const to = Math.min(meta.page * meta.limit, meta.total);
  return (
    <div className="flex items-center justify-between gap-3 border-t border-zinc-100 px-5 py-3.5 text-[13px] font-medium text-zinc-500">
      <span>
        <T vars={{ from, to, total: meta.total }}>
          {"{from}-{to} of {total}"}
        </T>
      </span>
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={meta.page <= 1}
          onClick={() => onPage(meta.page - 1)}
          aria-label={t("Previous page")}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span>
          <T vars={{ page: meta.page, pages: meta.totalPages }}>
            {"Page {page} of {pages}"}
          </T>
        </span>
        <Button
          size="sm"
          variant="secondary"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPage(meta.page + 1)}
          aria-label={t("Next page")}
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
