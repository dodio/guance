"use client";

export async function fetchApi<T>(url: string, init?: RequestInit): Promise<T> {
  const hasJsonBody = Boolean(init?.body && typeof init.body === "string");
  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      ...(hasJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const payload = (await response.json()) as { ok: boolean; data: T };
  if (!payload.ok) {
    throw new Error("API payload is not ok");
  }
  return payload.data;
}
