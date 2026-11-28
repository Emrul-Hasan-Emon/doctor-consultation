import { Suspense } from "react";
import { Spinner } from "@/shared/ui/spinner";
import { LocationsView } from "@/apps/admin/features/locations/locations-view";

export const metadata = { title: "Locations" };

export default function LocationsPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <LocationsView />
    </Suspense>
  );
}
