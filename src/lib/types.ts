export type ApiResponse<T> = {
  ok: boolean;
  data: T;
};

export type ReportItem = {
  id: string;
  title: string;
  filepath: string;
  summary: string | null;
  tags: string[];
  theme: string;
  hasRead: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProposalItem = {
  id: string;
  title: string;
  body: string;
  status: "PENDING" | "WITHDRAWN" | "REJECTED" | "APPROVED";
  note: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskJournalItem = {
  id: string;
  title: string;
  scope: string;
  briefMd: string;
  status: "OPEN" | "IN_PROGRESS" | "BLOCKED" | "DONE" | "ARCHIVED";
  tags: string[];
  createdBy: string | null;
  startedAt: string;
  endedAt: string | null;
  latestEventTime?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskJournalEntryItem = {
  id: string;
  journalId: string;
  entryType: "MEMO" | "LOG" | "DECISION" | "ACTION";
  sourceType: "AI" | "HUMAN" | "SYSTEM";
  message: string;
  payload: Record<string, unknown>;
  eventTime: string;
  createdAt: string;
};
