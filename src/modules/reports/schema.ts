import { z } from "zod";

export const createReportSchema = z.object({
  title: z.string().min(1),
  filepath: z.string().min(1),
  summary: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
  theme: z.string().default(""),
  hasRead: z.boolean().optional(),
});

export const patchReportSchema = z.object({
  hasRead: z.boolean().optional(),
});
