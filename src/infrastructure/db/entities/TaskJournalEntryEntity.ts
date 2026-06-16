import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from "typeorm";

export type TaskJournalEntryType = "MEMO" | "LOG" | "DECISION" | "ACTION";
export type TaskJournalSourceType = "AI" | "HUMAN" | "SYSTEM";

@Entity({ name: "task_journal_entries" })
@Index(["journalId", "eventTime"])
@Index(["entryType"])
@Index(["sourceType"])
export class TaskJournalEntryEntity {
  @PrimaryColumn({ type: "text" })
  id!: string;

  @Column({ type: "text", name: "journal_id" })
  journalId!: string;

  @Column({ type: "text", name: "entry_type" })
  entryType!: TaskJournalEntryType;

  @Column({ type: "text", name: "source_type" })
  sourceType!: TaskJournalSourceType;

  @Column({ type: "text" })
  message!: string;

  @Column({ type: "text", name: "payload_json", default: "{}" })
  payloadJson!: string;

  @Column({ type: "datetime", name: "event_time" })
  eventTime!: Date;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;
}
