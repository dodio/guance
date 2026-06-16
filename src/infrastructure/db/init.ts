import { getDataSource } from "@/infrastructure/db/data-source";

let migrated = false;

export const ensureDbReady = async () => {
  const dataSource = await getDataSource();
  if (!migrated) {
    await dataSource.runMigrations();
    migrated = true;
  }
  return dataSource;
};
