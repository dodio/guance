import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1745490000000 implements MigrationInterface {
  name = "InitSchema1745490000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS task_journals (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        brief_md TEXT NOT NULL,
        scope TEXT NOT NULL DEFAULT 'task-journal',
        status TEXT NOT NULL,
        tags_json TEXT NOT NULL DEFAULT '[]',
        created_by TEXT NULL,
        started_at DATETIME NOT NULL,
        ended_at DATETIME NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_task_journals_status ON task_journals(status);`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_task_journals_updated_at ON task_journals(updated_at);`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS reports (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        filepath TEXT NOT NULL,
        summary TEXT NULL,
        tags_json TEXT NOT NULL DEFAULT '[]',
        theme TEXT NOT NULL DEFAULT '',
        has_read INTEGER NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at DESC);`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_reports_title ON reports(title);`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_reports_theme ON reports(theme);`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_reports_has_read ON reports(has_read);`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS task_journal_entries (
        id TEXT PRIMARY KEY NOT NULL,
        journal_id TEXT NOT NULL,
        entry_type TEXT NOT NULL,
        source_type TEXT NOT NULL,
        message TEXT NOT NULL,
        payload_json TEXT NOT NULL DEFAULT '{}',
        event_time DATETIME NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(journal_id) REFERENCES task_journals(id) ON DELETE CASCADE
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_task_journal_entries_journal_time ON task_journal_entries(journal_id, event_time DESC);`,
    );
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_task_journal_entries_entry_type ON task_journal_entries(entry_type);`);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_task_journal_entries_source_type ON task_journal_entries(source_type);`,
    );

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS proposals (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        status TEXT NOT NULL,
        note TEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_proposals_status ON proposals(status);`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS idx_proposals_created_at ON proposals(created_at DESC);`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS proposals;`);
    await queryRunner.query(`DROP TABLE IF EXISTS task_journal_entries;`);
    await queryRunner.query(`DROP TABLE IF EXISTS reports;`);
    await queryRunner.query(`DROP TABLE IF EXISTS task_journals;`);
  }
}
