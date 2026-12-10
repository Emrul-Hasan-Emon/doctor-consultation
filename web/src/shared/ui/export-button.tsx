"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { errorMessage } from "@/shared/lib/api";
import { Button } from "./button";
import { useToast } from "./toast";

/** Downloads what the list shows, with its filters, as a file. */
export function ExportButton({
  onExport,
  label = "Export CSV",
}: {
  onExport: () => Promise<void>;
  label?: string;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      variant="secondary"
      loading={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await onExport();
        } catch (e) {
          toast.error(errorMessage(e));
        } finally {
          setBusy(false);
        }
      }}
    >
      <Download className="size-4" aria-hidden />
      {label}
    </Button>
  );
}
