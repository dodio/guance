import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "@/lib/constants";

export const normalizePagination = (page?: string | null, pageSize?: string | null) => {
  const normalizedPage = Math.max(Number(page ?? DEFAULT_PAGE), 1) || DEFAULT_PAGE;
  const normalizedPageSize =
    Math.min(Math.max(Number(pageSize ?? DEFAULT_PAGE_SIZE), 1), MAX_PAGE_SIZE) || DEFAULT_PAGE_SIZE;

  return {
    page: normalizedPage,
    pageSize: normalizedPageSize,
    offset: (normalizedPage - 1) * normalizedPageSize,
  };
};
