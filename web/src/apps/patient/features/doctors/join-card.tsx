"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardBody, CardHeader } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { useToast } from "@/shared/ui/toast";
import { FormError } from "@/shared/forms/form-error";
import { bilingual, formatDate } from "@/shared/lib/format";
import { api } from "@/apps/patient/lib/api";
import type { MyRequest } from "@/apps/patient/lib/types";
import { useT } from "@/shared/i18n/translate";

/** Ask a doctor to take you on, with the code the doctor gave you. */
export function JoinCard() {
  const t = useT();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [key, setKey] = useState("");
  const requests = useQuery({
    queryKey: ["join-requests"],
    queryFn: () => api<MyRequest[]>("patient/patient/requests"),
  });
  const join = useMutation({
    mutationFn: () =>
      api<MyRequest>("patient/patient/join", {
        method: "POST",
        body: { key: key.trim().toUpperCase() },
      }),
    onSuccess: async (sent) => {
      setKey("");
      toast.success(
        sent.approval === "APPROVED"
          ? t("You are now linked to this doctor")
          : t("Request sent. The doctor will answer soon."),
      );
      await Promise.all(
        ["join-requests", "doctors", "session"].map((k) =>
          queryClient.invalidateQueries({ queryKey: [k] }),
        ),
      );
    },
  });

  return (
    <Card className="mb-6">
      <CardHeader title="Join another doctor" />
      <CardBody className="space-y-4">
        <form
          className="flex flex-wrap items-start gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (key.trim()) join.mutate();
          }}
        >
          <div className="min-w-56 flex-1">
            <Input
              value={key}
              maxLength={12}
              placeholder={t("The doctor's code")}
              aria-label={t("The doctor's code")}
              onChange={(e) => setKey(e.target.value)}
            />
          </div>
          <Button type="submit" loading={join.isPending} disabled={!key.trim()}>
            <KeyRound className="size-4" aria-hidden />
            Send request
          </Button>
        </form>
        <FormError error={join.error} />
        {requests.data && requests.data.length > 0 && (
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-100">
            {requests.data.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
              >
                <span className="font-semibold text-zinc-800">
                  {bilingual(r.doctor.name, r.doctor.nameBN)}
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-xs text-zinc-500">
                    {formatDate(r.requestedAt)}
                  </span>
                  <Badge tone={r.approval === "REJECTED" ? "red" : "amber"}>
                    {r.approval === "REJECTED" ? "Refused" : "Waiting"}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
