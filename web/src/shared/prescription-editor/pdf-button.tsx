"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { useToast } from "@/shared/ui/toast";
import { errorMessage } from "@/shared/lib/api";
import { useRxPortal } from "./portal";

/** Opens the server's PDF of a completed prescription in a new tab. */
export function PdfButton({ diagnosisId }: { diagnosisId: number }) {
  const toast = useToast();
  const { api, diagnosis } = useRxPortal();
  const [busy, setBusy] = useState(false);

  async function open() {
    // Opened while the click still counts, or the browser blocks the tab.
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy(true);
    try {
      const { url } = await api<{ url: string }>(
        `${diagnosis}/${diagnosisId}/pdf`,
        { method: "POST" },
      );
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } catch (error) {
      tab?.close();
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="secondary" loading={busy} onClick={open}>
      <FileDown className="size-4" aria-hidden />
      Open PDF
    </Button>
  );
}
