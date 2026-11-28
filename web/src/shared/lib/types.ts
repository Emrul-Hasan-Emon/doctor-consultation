/** Shapes every portal gets from the API. */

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
