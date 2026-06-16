import { Column, CreateDateColumn, Entity, Index, PrimaryColumn, UpdateDateColumn } from "typeorm";

export type ProposalStatus = "PENDING" | "WITHDRAWN" | "REJECTED" | "APPROVED";

@Entity({ name: "proposals" })
@Index(["status"])
@Index(["createdAt"])
export class ProposalEntity {
  @PrimaryColumn({ type: "text" })
  id!: string;

  @Column({ type: "text" })
  title!: string;

  @Column({ type: "text" })
  body!: string;

  @Column({ type: "text" })
  status!: ProposalStatus;

  @Column({ type: "text", nullable: true })
  note!: string | null;

  @CreateDateColumn({ type: "datetime", name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "datetime", name: "updated_at" })
  updatedAt!: Date;
}
