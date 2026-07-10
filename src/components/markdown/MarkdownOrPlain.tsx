"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { looksLikeMarkdown, markdownProseClassName } from "@/lib/markdown";
import { cn } from "@/lib/utils";

type MarkdownOrPlainProps = {
  content: string;
  className?: string;
  plainClassName?: string;
};

export function MarkdownOrPlain({ content, className, plainClassName }: MarkdownOrPlainProps) {
  if (!content) return null;

  if (!looksLikeMarkdown(content)) {
    return (
      <p className={cn("whitespace-pre-wrap text-[14px] text-[#393C41]", plainClassName, className)}>
        {content}
      </p>
    );
  }

  return (
    <div className={cn(markdownProseClassName, "text-[14px]", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
