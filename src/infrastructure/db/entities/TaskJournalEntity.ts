import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from "typeorm";

export type TaskJournalStatus = "OPEN" | "IN_PROGRESS" | "BLOCKED" | "DONE" | "ARCHIVED";

@Entity({ name: "task_journals" })
@Index(["status"])
@Index(["updatedAt"])
export class TaskJournalEntity {
  @PrimaryColumn({ type: "text" })
  id!: string;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text", name: "brief_md" })
  briefMd!: string;

  @Column({ type: "text", default: "task-journal" })
  scope!: string;

  @Column({ type: "text" })
  status!: TaskJournalStatus;

  @Column({ type: "text", name: "tags_json", default: "[]" })
  tagsJson!: string;

  @Column({ type: "text", name: "created_by", nullable: true })
  createdBy!: string | null;

  @Column({ type: "datetime", name: "started_at" })
  startedAt!: Date;

  @Column({ type: "datetime", name: "ended_at", nullable: true })
  endedAt!: Date | null;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "datetime", name: "updated_at" })
  updatedAt!: Date;
}
