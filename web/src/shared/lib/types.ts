/** Shapes every portal gets from the API. */

export type ChamberType = "SELF" | "HOSPITAL" | "ONLINE";
export type AppointmentStatus =
  "SCHEDULED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";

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
