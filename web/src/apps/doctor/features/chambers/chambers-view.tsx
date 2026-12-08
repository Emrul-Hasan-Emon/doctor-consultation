"use client";

import { followUpText, reportText } from "@/shared/chamber/fee-rules";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Building2, CheckCircle2, Plus, Video } from "lucide-react";
import { ChamberTypeBadge } from "@/shared/chamber/chamber-types";
import type { Chamber } from "@/shared/chamber/types";
import { ActiveBadge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ListCard } from "@/shared/ui/list-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { PageBanner } from "@/shared/ui/page-banner";
import { chamberLabel } from "@/shared/lib/chamber";
import { formatMoney, WEEKDAYS } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/doctor/lib/api";

const openDays = (c: Chamber) =>
  WEEKDAYS.filter((w) => {
    const day = c.days.find((d) => d.weekday === w.value);
    return day && !day.isOff && day.turns.some((t) => t.isActive !== false);
  })
    .map((w) => w.en.slice(0, 3))
    .join(", ");

const columns: Column<Chamber>[] = [
  {
    header: "Chamber",
    cell: (c) => (
      <Link href={`/doctor/chambers/${c.id}/edit`} className="block">
        <span className="block font-semibold text-zinc-900">
          {chamberLabel(c)}
        </span>
        <span className="block text-xs text-zinc-500">
          {c.chamberType === "HOSPITAL" ? c.hospital?.name : c.address}
        </span>
      </Link>
    ),
  },
  { header: "Type", cell: (c) => <ChamberTypeBadge type={c.chamberType} /> },
  { header: "Fee", cell: (c) => formatMoney(c.fee) },
  { header: "Follow-up", cell: (c) => followUpText(c.feeRules) },
  { header: "Report show", cell: (c) => reportText(c) },
  { header: "Open days", cell: (c) => openDays(c) || "No hours yet" },
  { header: "Status", cell: (c) => <ActiveBadge active={c.isActive} /> },
];

export function ChambersView() {
  const router = useRouter();
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["chambers"],
    queryFn: () => api<Chamber[]>("doctor/chamber"),
  });
  const hasOnline = data?.some((c) => c.chamberType === "ONLINE");

  return (
    <>
      <PageBanner
        icon={Building2}
        title="Chambers"
        description="Where you see patients, with the hours and fees of each."
        stats={[
          { icon: Building2, label: "Chambers", value: data?.length },
          {
            icon: CheckCircle2,
            label: "Open for booking",
            value: data?.filter((c) => c.isActive).length,
          },
          {
            icon: Video,
            label: "Online consultation",
            value: data ? (hasOnline ? "On" : "Not set up") : undefined,
          },
        ]}
        actions={
          <>
            {data && !hasOnline && (
              <Link href="/doctor/chambers/new?type=ONLINE">
                <Button variant="secondary">
                  <Video className="size-4" aria-hidden />
                  Add online consultation
                </Button>
              </Link>
            )}
            <Link href="/doctor/chambers/new">
              <Button>
                <Plus className="size-4" aria-hidden />
                Add chamber
              </Button>
            </Link>
          </>
        }
      />
      <ListCard>
        <DataTable
          columns={columns}
          rows={data}
          rowKey={(c) => c.id}
          loading={isLoading}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{ title: "No chambers yet" }}
          onRowClick={(c) => router.push(`/doctor/chambers/${c.id}/edit`)}
        />
      </ListCard>
    </>
  );
}
