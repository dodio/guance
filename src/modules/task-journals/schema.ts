import { z } from "zod";

export const taskJournalStatusSchema = z.enum(["OPEN", "IN_PROGRESS", "BLOCKED", "DONE", "ARCHIVED"]);
export const taskJournalEntryTypeSchema = z.enum(["MEMO", "LOG", "DECISION", "ACTION"]);
export const taskJournalSourceTypeSchema = z.enum(["AI", "HUMAN", "SYSTEM"]);

export const createTaskJournalSchema = z.object({
  title: z.string().min(1),
  briefMd: z.string().min(1),
  scope: z.string().default("task-journal"),
  tags: z.array(z.string()).default([]),
  createdBy: z.string().optional().nullable(),
  status: taskJournalStatusSchema.default("OPEN"),
  startedAt: z.string().datetime().optional(),
});

export const patchTaskJournalSchema = z
  .object({
    title: z.string().min(1).optional(),
    briefMd: z.string().min(1).optional(),
    scope: z.string().optional(),
    tags: z.array(z.string()).optional(),
    status: taskJournalStatusSchema.optional(),
  })
  .refine((value) => Object.values(value).some((item) => item !== undefined), {
    message: "At least one field must be provided",
  });

export const listTaskJournalQuerySchema = z.object({
  status: taskJournalStatusSchema.optional(),
  scope: z.string().optional(),
  tag: z.string().optional(),
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

export const createTaskJournalEntrySchema = z.object({
  entryType: taskJournalEntryTypeSchema.default("MEMO"),
  sourceType: taskJournalSourceTypeSchema.default("HUMAN"),
  message: z.string().min(1),
  payload: z.record(z.string(), z.unknown()).optional(),
  eventTime: z.string().datetime().optional(),
});
