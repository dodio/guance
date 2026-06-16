import { NextResponse } from "next/server";

export class HttpError extends Error {
  statusCode: number;

  code: string;

  details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const jsonOk = <T>(data: T, init?: ResponseInit) =>
  NextResponse.json(
    {
      ok: true,
      data,
    },
    init,
  );

export const jsonError = (error: HttpError | Error) => {
  if (error instanceof HttpError) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      { status: error.statusCode },
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error: {
        code: "INTERNAL_ERROR",
        message: error.message || "Unexpected error",
      },
    },
    { status: 500 },
  );
};
