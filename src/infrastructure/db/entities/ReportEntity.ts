import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "reports" })
@Index(["createdAt"])
@Index(["title"])
@Index(["theme"])
@Index(["hasRead"])
export class ReportEntity {
  @PrimaryColumn({ type: "text" })
  id!: string;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text" })
  filepath!: string;

  @Column({ type: "text", nullable: true })
  summary!: string | null;

  @Column({ type: "text", name: "tags_json", default: "[]" })
  tagsJson!: string;

  @Column({ type: "text", default: "" })
  theme!: string;

  @Column({ type: "integer", name: "has_read", default: 0 })
  hasRead!: number;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "datetime", name: "updated_at" })
  updatedAt!: Date;
}
