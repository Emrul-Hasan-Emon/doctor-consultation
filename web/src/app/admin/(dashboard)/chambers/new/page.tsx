import { ChamberFormView } from "@/apps/admin/features/chambers/chamber-form";

export const metadata = { title: "Add chamber" };

export default async function NewChamberPage({
  searchParams,
}: {
  searchParams: Promise<{ doctorId?: string; type?: string }>;
}) {
  const { doctorId, type } = await searchParams;
  const id = Number(doctorId);
  return (
    <ChamberFormView
      type={type === "ONLINE" ? "ONLINE" : undefined}
      doctorId={Number.isInteger(id) && id > 0 ? id : undefined}
    />
  );
}
