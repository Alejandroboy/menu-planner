export const CATALOG_PAGE_SIZE = 24;

export type PageResult<T> = {
  items: T[];
  total: number;
  limit: number;
  offset: number;
};

export function pageCount(total: number, limit: number) {
  return Math.max(1, Math.ceil(total / limit));
}
