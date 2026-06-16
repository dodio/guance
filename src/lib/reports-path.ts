import fs from "node:fs";
import path from "node:path";
import { HttpError } from "@/lib/http";

const slash = (p: string) => p.replace(/\\/g, "/");

const tryRelativeIfUnderRoot = (filepath: string, reportsRoot: string): string | null => {
  const raw = filepath.trim();
  if (!raw) return null;
  const rootResolved = path.resolve(reportsRoot);
  const abs = path.resolve(raw);
  const rel = path.relative(rootResolved, abs);
  if (!rel.startsWith("..") && rel !== "..") {
    return slash(rel);
  }
  return null;
};

/** Resolve a relative directory path under reports root (`""` = root). */
export const resolveDirectoryUnderRoot = (reportsRoot: string, relativeDir: string): string => {
  const trimmed = relativeDir.trim().replace(/\\/g, "/");
  if (trimmed.split("/").includes("..")) {
    throw new HttpError(400, "INVALID_PATH", "path must not contain '..'");
  }
  if (trimmed.startsWith("/") || /^[a-zA-Z]:/.test(trimmed)) {
    throw new HttpError(400, "INVALID_PATH", "path must be relative to REPORTS_DIRECTORY");
  }
  const rootResolved = path.resolve(reportsRoot);
  const full = trimmed === "" ? rootResolved : path.resolve(rootResolved, trimmed);
  const rel = path.relative(rootResolved, full);
  if (rel.startsWith("..") || rel === "..") {
    throw new HttpError(400, "INVALID_PATH", "path escapes reports directory");
  }
  return full;
};

export type BrowseEntry = {
  name: string;
  path: string;
  kind: "dir" | "file";
};

export const listDirectoryEntries = (reportsRoot: string, relativeDir: string): BrowseEntry[] => {
  const abs = resolveDirectoryUnderRoot(reportsRoot, relativeDir);
  if (!fs.existsSync(abs)) {
    throw new HttpError(404, "PATH_NOT_FOUND", "Directory not found");
  }
  const st = fs.statSync(abs);
  if (!st.isDirectory()) {
    throw new HttpError(400, "NOT_A_DIRECTORY", "Path is not a directory");
  }
  const names = fs.readdirSync(abs);
  const entries: BrowseEntry[] = [];
  for (const name of names) {
    if (name.startsWith(".")) continue;
    const childRel = relativeDir ? `${relativeDir.replace(/\\/g, "/")}/${name}` : name;
    const childAbs = path.join(abs, name);
    const cst = fs.statSync(childAbs);
    entries.push({
      name,
      path: childRel,
      kind: cst.isDirectory() ? "dir" : "file",
    });
  }
  entries.sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "dir" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  return entries;
};

/** Reject absolute paths and `..` segments in stored relative paths. */
export const assertSafeRelativeFilepath = (filepath: string) => {
  const trimmed = filepath.trim();
  if (!trimmed) {
    throw new HttpError(400, "INVALID_FILEPATH", "filepath is required");
  }
  const normalized = trimmed.replace(/\\/g, "/");
  if (normalized.startsWith("/") || /^[a-zA-Z]:/.test(normalized)) {
    throw new HttpError(400, "INVALID_FILEPATH", "filepath must be relative to REPORTS_DIRECTORY");
  }
  if (normalized.split("/").includes("..")) {
    throw new HttpError(400, "INVALID_FILEPATH", "filepath must not contain '..'");
  }
};

/**
 * Normalize user-provided filepath for DB save.
 * - If absolute path is under REPORTS_DIRECTORY, strip prefix to relative path.
 * - If already relative, keep it (after safety checks).
 */
export const normalizeReportFilepathInput = (filepath: string, reportsRoot: string): string => {
  const trimmed = filepath.trim();
  if (!trimmed) {
    throw new HttpError(400, "INVALID_FILEPATH", "filepath is required");
  }

  // If the input is absolute-like, it must point under reports root.
  const looksAbsolute = trimmed.startsWith("/") || /^[a-zA-Z]:[\\/]/.test(trimmed);
  if (looksAbsolute) {
    const rel = tryRelativeIfUnderRoot(trimmed, reportsRoot);
    if (!rel) {
      throw new HttpError(400, "INVALID_FILEPATH", "absolute filepath must be inside REPORTS_DIRECTORY");
    }
    assertSafeRelativeFilepath(rel);
    return rel;
  }

  const normalized = slash(trimmed);
  assertSafeRelativeFilepath(normalized);
  return normalized;
};

/**
 * Normalize filepath for API display.
 * - Legacy absolute paths under REPORTS_DIRECTORY are converted to relative paths.
 * - Invalid/unknown absolute paths are returned as-is to avoid breaking list/detail rendering.
 */
export const normalizeReportFilepathForDisplay = (filepath: string, reportsRoot: string): string => {
  const trimmed = filepath.trim();
  if (!trimmed) return trimmed;

  const looksAbsolute = trimmed.startsWith("/") || /^[a-zA-Z]:[\\/]/.test(trimmed);
  if (looksAbsolute) {
    const rel = tryRelativeIfUnderRoot(trimmed, reportsRoot);
    return rel ?? slash(trimmed);
  }

  return slash(trimmed);
};

/** Resolve a DB-stored relative path inside the reports root; throws if outside root. */
export const resolveReportAbsolutePath = (reportsRoot: string, filepath: string): string => {
  assertSafeRelativeFilepath(filepath);
  const rootResolved = path.resolve(reportsRoot);
  const full = path.resolve(rootResolved, filepath);
  const rel = path.relative(rootResolved, full);
  if (rel.startsWith("..") || rel === "..") {
    throw new HttpError(400, "INVALID_FILEPATH", "filepath escapes reports directory");
  }
  return full;
};

export const assertReportFileExists = (absolutePath: string) => {
  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    throw new HttpError(404, "REPORT_FILE_NOT_FOUND", "Report file not found on disk");
  }
};

export const extensionFromFilepath = (filepath: string): string => {
  const ext = path.extname(filepath).toLowerCase();
  return ext.startsWith(".") ? ext.slice(1) : ext;
};

export const mimeForExtension = (ext: string): string => {
  const e = ext.toLowerCase().replace(/^\./, "");
  switch (e) {
    case "md":
    case "markdown":
      return "text/markdown; charset=utf-8";
    case "html":
    case "htm":
      return "text/html; charset=utf-8";
    case "pdf":
      return "application/pdf";
    case "css":
      return "text/css; charset=utf-8";
    case "js":
      return "text/javascript; charset=utf-8";
    case "json":
      return "application/json; charset=utf-8";
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "svg":
      return "image/svg+xml";
    default:
      return "application/octet-stream";
  }
};
