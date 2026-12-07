/** Shapes every portal gets from the API. */

export type ChamberType = "SELF" | "HOSPITAL" | "ONLINE";
/** A patient's request is PENDING until confirmed; staff bookings start CONFIRMED. */
export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export interface Ref {
  id: number;
  name: string;
  nameBN: string | null;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}
