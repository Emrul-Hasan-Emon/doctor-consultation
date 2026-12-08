"use client";

import { followUpText, reportText } from "@/shared/chamber/fee-rules";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Building2, Video } from "lucide-react";
import { PanelCard } from "@/shared/ui/panel-card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { Pagination } from "@/shared/ui/pagination";
import { ActiveBadge } from "@/shared/ui/badge";
import { ChamberTypeBadge } from "@/shared/chamber/chamber-types";
import { Button } from "@/shared/ui/button";
import { api, errorMessage } from "@/apps/admin/lib/api";
import { bilingual, formatMoney, weekdayName } from "@/shared/lib/format";
import type { ChamberListItem, Paginated } from "@/apps/admin/lib/types";

const columns: Column<ChamberListItem>[] = [
  {
    header: "Chamber",
    cell: (c) => (
      <Link
        className="text-teal-700 hover:underline"
        href={`/admin/chambers/${c.id}/edit`}
      >
        {bilingual(c.name, c.nameBN) || c.address}
      </Link>
    ),
  },
  {
    header: "Type",
    cell: (c) => <ChamberTypeBadge type={c.chamberType} />,
  },
  {
    header: "Hospital",
    cell: (c) =>
      c.hospital ? bilingual(c.hospital.name, c.hospital.nameBN) : "",
  },
  {
    header: "Location",
    cell: (c) => bilingual(c.district?.name, c.district?.nameBN),
  },
  { header: "Fee", cell: (c) => formatMoney(c.fee) },
  { header: "Follow-up", cell: (c) => followUpText(c.feeRules) },
  { header: "Report show", cell: (c) => reportText(c) },
  {
    header: "Open days",
    cell: (c) => c.openDays.map((d) => weekdayName(d).slice(0, 3)).join(", "),
  },
  { header: "Status", cell: (c) => <ActiveBadge active={c.isActive} /> },
];

export function DoctorChambersTab({ doctorId }: { doctorId: number }) {
  const [page, setPage] = useState(1);
  const params = { page, limit: 10, doctorId };
  const { data, error, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["doctor-chambers", params],
    queryFn: () =>
      api<Paginated<ChamberListItem>>("admin/chamber", { query: params }),
    placeholderData: (prev) => prev,
  });

  const online = useQuery({
    queryKey: ["doctor-chambers", "online", doctorId],
    queryFn: () =>
      api<Paginated<ChamberListItem>>("admin/chamber", {
        query: { doctorId, chamberType: "ONLINE" },
      }),
  });
  const onlineChamber = online.data?.items[0];

  return (
    <div className="flex flex-col gap-5">
      <PanelCard
        icon={Video}
        title="Online consultation"
        description={
          !online.data
            ? "Checking..."
            : !onlineChamber
              ? "Not set up. Add weekly online hours and fees to switch it on."
              : onlineChamber.isActive
                ? `On. Fee ${formatMoney(onlineChamber.fee)}. Follow-up: ${followUpText(onlineChamber.feeRules)}.`
                : "Off. Turn it on from its settings."
        }
        actions={
          online.data && (
            <Link
              href={
                onlineChamber
                  ? `/admin/chambers/${onlineChamber.id}/edit`
                  : `/admin/chambers/new?doctorId=${doctorId}&type=ONLINE`
              }
            >
              <Button
                size="sm"
                variant={onlineChamber ? "secondary" : "primary"}
              >
                {onlineChamber ? "Hours and fees" : "Add online consultation"}
              </Button>
            </Link>
          )
        }
        bodyClassName="hidden"
      >
        {null}
      </PanelCard>
      <PanelCard
        icon={Building2}
        title="Chambers"
        description="Where this doctor sees patients."
        bodyClassName="p-0"
        actions={
          <Link href={`/admin/chambers/new?doctorId=${doctorId}`}>
            <Button size="sm">Add chamber</Button>
          </Link>
        }
      >
        <DataTable
          columns={columns}
          rows={data?.items}
          rowKey={(c) => c.id}
          loading={isLoading || isFetching}
          error={error ? errorMessage(error) : null}
          onRetry={() => refetch()}
          empty={{ title: "No chambers for this doctor" }}
        />
        {data && <Pagination meta={data.meta} onPage={setPage} />}
      </PanelCard>
    </div>
  );
}
