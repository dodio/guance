import "reflect-metadata";
import path from "node:path";
import fs from "node:fs";
import { DataSource } from "typeorm";
import { env } from "@/lib/env";
import { TaskJournalEntity } from "@/infrastructure/db/entities/TaskJournalEntity";
import { ReportEntity } from "@/infrastructure/db/entities/ReportEntity";
import { TaskJournalEntryEntity } from "@/infrastructure/db/entities/TaskJournalEntryEntity";
import { ProposalEntity } from "@/infrastructure/db/entities/ProposalEntity";
import { InitSchema1745490000000 } from "@/infrastructure/db/migrations/1745490000000-init-schema";

const dbFile = path.join(/* turbopackIgnore: true */ process.cwd(), env.databaseUrl);
const dbDir = path.dirname(dbFile);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const AppDataSource = new DataSource({
  type: "better-sqlite3",
  database: dbFile,
  entities: [TaskJournalEntity, ReportEntity, TaskJournalEntryEntity, ProposalEntity],
  migrations: [InitSchema1745490000000],
  synchronize: false,
  logging: false,
});

let initPromise: Promise<DataSource> | null = null;

export const getDataSource = async (): Promise<DataSource> => {
  if (AppDataSource.isInitialized) {
    return AppDataSource;
  }

  if (!initPromise) {
    initPromise = AppDataSource.initialize();
  }

  return initPromise;
};
