import { z } from "zod";
import { HttpError, jsonError } from "@/lib/http";

export const parseBody = async <T>(request: Request, schema: z.ZodSchema<T>): Promise<T> => {
  const json = await request.json();
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new HttpError(400, "INVALID_REQUEST", "Request body validation failed", parsed.error.flatten());
  }
  return parsed.data;
};

export const parseQuery = <T>(schema: z.ZodSchema<T>, params: Record<string, unknown>) => {
  const parsed = schema.safeParse(params);
  if (!parsed.success) {
    throw new HttpError(400, "INVALID_QUERY", "Query validation failed", parsed.error.flatten());
  }
  return parsed.data;
};

export const handleRouteError = (error: unknown) => {
  if (error instanceof Error) return jsonError(error);
  return jsonError(new Error("Unknown error"));
};
