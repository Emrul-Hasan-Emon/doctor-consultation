"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Api, Query } from "@/shared/lib/api";

/**
 * Where a portal's prescription screens call and link. The doctor writes the
 * prescription; the admin writes the same one on the doctor's behalf, through
 * its own routes.
 */
export interface RxPortal {
  api: Api;
  /** Prescription routes, e.g. `doctor/diagnosis`. */
  diagnosis: string;
  /** Search of the medicine catalog (an array of medicines). */
  catalog: string;
  savedMedicines: string;
  /** Extra query for the doctor's saved lists, e.g. which doctor. */
  scope: Query;
  /** The appointments of the portal, e.g. `/doctor/appointments`. */
  appointments: string;
  /** Staff may prepare a draft; only the doctor signs it off. */
  isStaff: boolean;
}

const Context = createContext<RxPortal | null>(null);

export function RxPortalProvider({
  value,
  children,
}: {
  value: RxPortal;
  children: ReactNode;
}) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useRxPortal(): RxPortal {
  const portal = useContext(Context);
  if (!portal) throw new Error("Prescription screens need an RxPortalProvider");
  return portal;
}
