import type { TemplateView } from "@/shared/prescription/types";

/** What the admin API answers for a doctor or chamber. */
export type Loaded = TemplateView & {
  source: "default" | "doctor" | "chamber";
};
