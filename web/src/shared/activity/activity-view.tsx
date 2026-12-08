"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { History } from "lucide-react";
import { ListCard } from "@/shared/ui/list-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Field } from "@/shared/ui/field";
import { Input, Select } from "@/shared/ui/input";
import { PageBanner } from "@/shared/ui/page-banner";
import { Pagination } from "@/shared/ui/pagination";
import { SearchInput } from "@/shared/ui/search-input";
import { formatDateTime, todayDhaka } from "@/shared/lib/format";
import { useListParams } from "@/shared/lib/use-list-params";
import type { Paginated } from "@/shared/lib/types";
import { appointmentText, areaTone } from "./activity-list";
import {
  ACTOR_LABEL,
  AREA_LABEL,
  type ActivityArea,
  type ActivityItem,
  type ActivityQuery,
  type ActorType,
} from "./types";

const LIMIT = 25;

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * The activity screen of a portal. The portal passes its own `load`, so its
 * own proxy and sign in are used, and where an entry's record opens.
 */
export function ActivityView({
  portal,
  load,
  errorText,
  recordHref,
  extraFilter,
  filterKeys = [],
  title = "Activity",
  description = "Who did what and when, newest first",
}: {
  portal: string;
  load: (query: ActivityQuery) => Promise<Paginated<ActivityItem>>;
  errorText: (error: unknown) => string;
  /** The page of the record an entry is about, when the portal has one. */
  recordHref?: (item: ActivityItem) => string | null;
  /** A filter only this portal has, such as the doctor in the admin portal. */
  extraFilter?: React.ReactNode;
  /** The URL keys `extraFilter` uses, to send and to clear. */
  filterKeys?: string[];
  title?: string;
  description?: string;
}) {
  const router = useRouter();
  const lp = useListParams();
  const area = lp.get("area");
  const actorType = lp.get("actorType");
  const from = lp.get("from");
  const to = lp.get("to");
  const search = lp.get("search");
  const extra = Object.fromEntries(filterKeys.map((k) => [k, lp.get(k)]));

  const query: ActivityQuery = {
    page: lp.page,
    limit: LIMIT,
    area,
    actorType,
    from,
    to,
    search,
    ...extra,
  };
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: [portal, "activity", query],
    queryFn: () => load(query),
    placeholderData: (prev) => prev,
  });

  const today = todayDhaka();
  const chips = [
    { label: "Today", from: today, to: today },
    { label: "Last 7 days", from: addDays(today, -6), to: today },
  ];
  const hasFilters = !!(
    area ||
    actorType ||
    from ||
    to ||
    search ||
    Object.values(extra).some(Boolean)
  );

  const columns: Column<ActivityItem>[] = [
    {
      header: "When",
      cell: (i) => (
        <span className="whitespace-nowrap">{formatDateTime(i.at)}</span>
      ),
    },
    {
      header: "Who",
      cell: (i) => (
        <div>
          <p className="font-medium">{i.actor.name ?? `#${i.actor.id}`}</p>
          <p className="text-xs text-zinc-500">
            {ACTOR_LABEL[i.actor.type]}
            {i.ip ? ` · ${i.ip}` : ""}
          </p>
        </div>
      ),
    },
    {
      header: "What",
      cell: (i) => (
        <div>
          <p className="font-medium">{i.label}</p>
          {i.detail && <p className="text-xs text-zinc-600">{i.detail}</p>}
        </div>
      ),
    },
    {
      header: "Record",
      cell: (i) => {
        const href = recordHref?.(i) ?? null;
        const about = appointmentText(i);
        return (
          <div>
            <Badge tone={areaTone(i.action)}>{i.entityType}</Badge>
            {about && <p className="mt-1 text-xs text-zinc-600">{about}</p>}
            {href && (
              <Link
                href={href}
                className="mt-1 block text-xs font-medium text-teal-700 hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                Open
              </Link>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageBanner icon={History} title={title} description={description} />
      <ListCard
        toolbar={
          <div className="w-full space-y-3">
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => {
                const active = from === c.from && to === c.to;
                return (
                  <Button
                    key={c.label}
                    size="sm"
                    variant={active ? "primary" : "secondary"}
                    aria-pressed={active}
                    onClick={() =>
                      lp.set(
                        active
                          ? { from: null, to: null }
                          : { from: c.from, to: c.to },
                      )
                    }
                  >
                    {c.label}
                  </Button>
                );
              })}
              {hasFilters && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    lp.set({
                      area: null,
                      actorType: null,
                      from: null,
                      to: null,
                      search: null,
                      ...Object.fromEntries(
                        filterKeys.map((k) => [k, null] as const),
                      ),
                    })
                  }
                >
                  Clear filters
                </Button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <Field label="Group">
                <Select
                  value={area}
                  onChange={(e) => lp.set({ area: e.target.value })}
                >
                  <option value="">Everything</option>
                  {(Object.keys(AREA_LABEL) as ActivityArea[]).map((a) => (
                    <option key={a} value={a}>
                      {AREA_LABEL[a]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Done by">
                <Select
                  value={actorType}
                  onChange={(e) => lp.set({ actorType: e.target.value })}
                >
                  <option value="">Anyone</option>
                  {(Object.keys(ACTOR_LABEL) as ActorType[]).map((t) => (
                    <option key={t} value={t}>
                      {ACTOR_LABEL[t]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="From">
                <Input
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(e) => lp.set({ from: e.target.value })}
                />
              </Field>
              <Field label="To">
                <Input
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(e) => lp.set({ to: e.target.value })}
                />
              </Field>
              {extraFilter}
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-zinc-700">
                  Search
                </span>
                <SearchInput
                  value={search}
                  onChange={(v) => lp.set({ search: v })}
                  placeholder="Name, action or detail"
                />
              </div>
            </div>
          </div>
        }
      >
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(i) => i.id}
          loading={isLoading}
          error={error ? errorText(error) : null}
          onRetry={() => refetch()}
          onRowClick={(i) => {
            const href = recordHref?.(i);
            if (href) router.push(href);
          }}
          empty={{
            title: hasFilters
              ? "No activity matches these filters"
              : "No activity yet",
          }}
        />
        {data && (
          <Pagination meta={data.meta} onPage={(p) => lp.set({ page: p })} />
        )}
      </ListCard>
    </>
  );
}
