import { z } from "zod";

const statusEnum = z.enum(["PENDING", "WITHDRAWN", "REJECTED", "APPROVED"]);

export const createProposalSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
  status: statusEnum.optional().default("PENDING"),
});

export const patchProposalSchema = z
  .object({
    status: statusEnum.optional(),
    note: z.string().optional().nullable(),
  })
  .refine((data) => data.status !== undefined || data.note !== undefined, {
    message: "至少需要更新 status 或 note 之一",
  });
