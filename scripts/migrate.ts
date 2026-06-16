import { AppDataSource } from "../src/infrastructure/db/data-source";

async function run() {
  await AppDataSource.initialize();
  await AppDataSource.runMigrations();
  await AppDataSource.destroy();
  console.log("Migrations completed.");
}

run().catch((error) => {
  console.error("Migration failed", error);
  process.exit(1);
});
