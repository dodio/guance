/** Build same-origin URL for `GET /api/reports/static/...` (relative to REPORTS_DIRECTORY). */
export const reportsStaticFileUrl = (relativePath: string, options?: { download?: boolean }): string => {
  const segments = relativePath.split("/").filter(Boolean).map((s) => encodeURIComponent(s));
  const q = options?.download ? "?download=1" : "";
  return `/api/reports/static/${segments.join("/")}${q}`;
};
