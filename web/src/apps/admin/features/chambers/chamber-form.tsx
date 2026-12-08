"use client";

import { api } from "@/apps/admin/lib/api";
import type { Doctor, DoctorOption } from "@/apps/admin/lib/types";
import {
  ChamberEditor,
  type ChamberPortal,
} from "@/shared/chamber/chamber-form";
import { ChamberBookings } from "./chamber-bookings";

const ADMIN: ChamberPortal = {
  api,
  scope: "admin",
  schedulePath: (id) => `admin/schedule/doctors/${id}`,
  listHref: "/admin/chambers",
  editHref: (id) => `/admin/chambers/${id}/edit`,
  historyHref: (id) => `/admin/chambers/${id}/history`,
  bookings: (id) => <ChamberBookings chamberId={id} />,
  searchDoctors: async (search) =>
    (
      await api<DoctorOption[]>("admin/doctor/options", { query: { search } })
    ).map((d) => ({ id: d.id, label: d.name, sublabel: d.specialityName })),
  loadDoctor: async (id) => {
    const doctor = await api<Doctor>(`admin/doctor/${id}`);
    return { id: doctor.id, label: doctor.name };
  },
};

export function ChamberFormView(props: {
  chamberId?: number;
  doctorId?: number;
  /** Preselects online consultation on a new chamber. */
  type?: "ONLINE";
}) {
  return <ChamberEditor portal={ADMIN} {...props} />;
}
