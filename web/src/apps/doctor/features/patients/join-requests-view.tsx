"use client";

import { UserPlus } from "lucide-react";
import { PageBanner } from "@/shared/ui/page-banner";
import { JoinRequests } from "@/shared/patients/join-requests";
import { api } from "@/apps/doctor/lib/api";

export function DoctorJoinRequestsView() {
  return (
    <>
      <PageBanner
        icon={UserPlus}
        title="Join requests"
        description="Patients who entered your key in the app. Accept the ones you know; refuse the rest."
      />
      <JoinRequests api={api} path="doctor/patient-request" bare />
    </>
  );
}
