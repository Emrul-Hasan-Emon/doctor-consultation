"use client";

import { PageHeader } from "@/shared/ui/page-header";
import { JoinRequests } from "@/shared/patients/join-requests";
import { api } from "@/apps/doctor/lib/api";

export function DoctorJoinRequestsView() {
  return (
    <>
      <PageHeader
        title="Join requests"
        description="Patients who entered your key in the app. Accept the ones you know; refuse the rest."
      />
      <JoinRequests api={api} path="doctor/patient-request" />
    </>
  );
}
