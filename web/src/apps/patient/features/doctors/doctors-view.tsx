"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { useSession } from "@/apps/patient/lib/queries";
import type { PatientDoctor } from "@/apps/patient/lib/types";

/** The doctors a patient can book with; choosing one sets who they act with. */
export function DoctorsView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => api<PatientDoctor[]>("patient/doctor"),
  });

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
      {isLoading && <Spinner />}
      {error && <ErrorState message={errorMessage(error)} onRetry={refetch} />}
      {data?.length === 0 && (
        <Card>
          <EmptyState
            title="No doctor yet"
            description="Ask your clinic to link you to a doctor."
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
                  <p className="font-bold text-zinc-900">
                    {bilingual(d.name, d.nameBN)}
                  </p>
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
                    {current ? (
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
