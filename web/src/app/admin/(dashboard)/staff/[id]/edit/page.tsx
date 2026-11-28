import { StaffEditView } from "@/apps/admin/features/doctor-staff/staff-form";

export const metadata = { title: "Edit staff" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StaffEditView id={Number(id)} />;
}
