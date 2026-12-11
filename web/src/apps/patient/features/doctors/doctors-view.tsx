"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { Avatar } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardBody } from "@/shared/ui/card";
import { EmptyState, ErrorState } from "@/shared/ui/empty-state";
import { PageHeader } from "@/shared/ui/page-header";
import { Spinner } from "@/shared/ui/spinner";
import { FormError } from "@/shared/forms/form-error";
import { bilingual } from "@/shared/lib/format";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { JoinCard } from "@/apps/patient/features/doctors/join-card";
import { useSession } from "@/apps/patient/lib/queries";
import { SearchInput } from "@/shared/ui/search-input";
import { Select } from "@/shared/ui/input";
import type { Ref } from "@/shared/lib/types";
import type { PatientDoctor } from "@/apps/patient/lib/types";
import { T, useT } from "@/shared/i18n/translate";

/** The doctors a patient can book with; choosing one sets who they act with. */
export function DoctorsView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const t = useT();
  const [search, setSearch] = useState("");
  const [specialityId, setSpecialityId] = useState("");
  const specialities = useQuery({
    queryKey: ["specialities", "mine"],
    queryFn: () => api<Ref[]>("patient/speciality/mine"),
  });
  const list = useInfiniteQuery({
    queryKey: ["doctors", search, specialityId],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) =>
      api<{ items: PatientDoctor[]; nextCursor: number | null }>(
        "patient/doctor/browse",
        {
          query: {
            search: search || undefined,
            specialityId: specialityId || undefined,
            cursor: pageParam,
            limit: 20,
          },
        },
      ),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const { error, isLoading, refetch } = list;
  const data = list.data?.pages.flatMap((p) => p.items);
  const filtered = !!search || !!specialityId;

  const choose = useMutation({
    mutationFn: async (doctorId: number) => {
      const res = await fetch("/patient/api/auth/select-doctor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ doctorId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? "Could not choose this doctor");
      }
    },
    onSuccess: async () => {
      // Everything on screen belonged to the previous doctor.
      await queryClient.invalidateQueries();
      router.push("/patient");
    },
  });

  return (
    <>
      <PageHeader
        title="My doctor"
        description="Choose the doctor you want to book with."
      />
      <JoinCard />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="min-w-56 flex-1">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder={t("Search doctors")}
          />
        </div>
        {!!specialities.data?.length && (
          <Select
            aria-label={t("Speciality")}
            className="w-56"
            value={specialityId}
            onChange={(e) => setSpecialityId(e.target.value)}
          >
            <option value="">{t("All specialities")}</option>
            {specialities.data.map((s) => (
              <option key={s.id} value={s.id}>
                {bilingual(s.name, s.nameBN)}
              </option>
            ))}
          </Select>
        )}
      </div>
      {isLoading && <Spinner />}
      {error && <ErrorState message={errorMessage(error)} onRetry={refetch} />}
      {data?.length === 0 && (
        <Card>
          <EmptyState
            title={filtered ? "No doctor found" : "No doctor yet"}
            description={
              filtered
                ? "Try another name or speciality."
                : "Ask your clinic to link you to a doctor."
            }
          />
        </Card>
      )}
      <FormError error={choose.error} />
      <div className="grid gap-4 md:grid-cols-2">
        {data?.map((d) => {
          const current = d.id === session?.doctorId;
          return (
            <Card key={d.id}>
              <CardBody className="flex gap-4">
                <Avatar
                  name={d.name}
                  src={d.profilePicUrl}
                  className="size-14 text-base"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/patient/doctors/${d.id}`}
                    className="font-bold text-zinc-900 hover:text-teal-700"
                  >
                    {bilingual(d.name, d.nameBN)}
                  </Link>
                  <p className="text-sm text-zinc-500">
                    {d.specialities.map((s) => s.name).join(", ")}
                  </p>
                  <p className="text-[13px] text-zinc-500">
                    {d.degrees.map((x) => x.name).join(", ")}
                  </p>
                  {d.workingAt && (
                    <p className="mt-1 text-[13px] text-zinc-500">
                      {d.workingAt}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    {!d.canBook && !current ? (
                      <span className="text-[13px] text-zinc-500">
                        <T>This doctor is not taking new bookings.</T>
                      </span>
                    ) : current ? (
                      <Badge tone="teal">Your doctor now</Badge>
                    ) : (
                      <Button
                        size="sm"
                        loading={choose.isPending && choose.variables === d.id}
                        onClick={() => choose.mutate(d.id)}
                      >
                        Book with this doctor
                      </Button>
                    )}
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </>
  );
}
