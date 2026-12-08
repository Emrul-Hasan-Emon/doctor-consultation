"use client";

import { PageHeader } from "@/shared/ui/page-header";
import { JoinRequests } from "@/shared/patients/join-requests";
import { api } from "@/apps/admin/lib/api";

export function AdminJoinRequestsView() {
  return (
    <>
      <PageHeader
        title="Join requests"
        description="Patients who entered a doctor's key in the app. Nothing is shared with the doctor until you or the doctor accepts."
      />
      <JoinRequests api={api} path="admin/patient-request" showDoctor />
    </>
  );
}
