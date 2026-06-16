import path from "node:path";

const requireEnv = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "./data/app.db",
  appAccessToken: requireEnv("APP_ACCESS_TOKEN", "dev-access-token"),
  /** Absolute directory where report files live; AI writes files here, DB stores paths relative to this root. */
  get reportsDirectory(): string {
    const raw = process.env.REPORTS_DIRECTORY;
    if (raw) return path.resolve(raw);
    return path.resolve(process.cwd(), "data", "reports");
  },
};
