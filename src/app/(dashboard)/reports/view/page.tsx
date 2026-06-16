"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function extensionFromPath(filepath: string): string {
  const parts = filepath.split(".");
  if (parts.length < 2) return "";
  return parts[parts.length - 1].toLowerCase();
}

function ReportViewerInner() {
  const search = useSearchParams();
  const filepath = search.get("path") ?? "";

  const ext = useMemo(() => extensionFromPath(filepath), [filepath]);
  const staticUrl = useMemo(
    () => `/api/reports/static/${encodeURIComponent(filepath).replace(/%2F/g, "/")}`,
    [filepath],
  );

  if (!filepath) {
    return (
      <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-8 text-center text-[14px] text-[#8E8E8E]">
        缺少 path 参数。请从报告列表中选择一个报告。
      </div>
    );
  }

  const isHtml = ext === "html" || ext === "htm";
  const isPdf = ext === "pdf";
  const isImage = ["png", "jpg", "jpeg", "gif", "svg", "webp"].includes(ext);
  const isMarkdown = ext === "md" || ext === "markdown";

  return (
    <div className="flex h-full flex-col gap-3">
      {/* Header bar */}
      <div className="sticky top-[73px] z-10 flex w-full items-start justify-between gap-2 rounded-[4px] border border-[#EEEEEE] bg-white px-3 py-2 shadow-[0_4px_14px_rgba(0,0,0,0.08)] md:items-center md:px-4 md:py-3 md:shadow-none">
        <div className="flex min-w-0 items-start gap-2 md:items-center md:gap-3">
          <span className="whitespace-normal break-all text-[13px] font-medium leading-5 text-[#171A20] md:text-[14px]">
            {filepath.split("/").pop()}
          </span>
          <span className="shrink-0 rounded-[4px] bg-[#F4F4F4] px-1.5 py-0.5 text-[11px] text-[#5C5E62] md:px-2 md:text-[12px]">
            {ext.toUpperCase() || "无扩展名"}
          </span>
        </div>
        <a
          href={staticUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-2 inline-flex max-w-[86px] shrink-0 items-center justify-center rounded-[4px] border border-[#3E6AE1] px-2 py-1.5 text-center text-[12px] font-medium leading-4 text-[#3E6AE1] transition-colors hover:bg-[#3E6AE1] hover:text-white md:ml-4 md:max-w-none md:px-4 md:py-2 md:text-[14px] md:leading-5"
        >
          <span className="hidden md:inline">新窗口打开 ↗</span>
          <span className="md:hidden">新窗 ↗</span>
        </a>
      </div>

      {/* Content area */}
      {isHtml ? (
        <div
          className="overflow-hidden border-y border-[#EEEEEE] bg-white"
          style={{ width: "100vw", marginLeft: "calc(50% - 50vw)" }}
        >
          <iframe
            src={staticUrl}
            title={filepath}
            className="h-[calc(100vh-88px)] w-full border-0"
            sandbox="allow-scripts allow-same-origin"
          />
        </div>
      ) : isMarkdown ? (
        <div className="flex-1 overflow-auto bg-white">
          <div className="max-w-none text-[15px] leading-7 text-[#393C41] [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-[28px] [&_h1]:font-medium [&_h1]:leading-[1.2] [&_h1]:text-[#171A20] [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-[22px] [&_h2]:font-medium [&_h2]:leading-[1.25] [&_h2]:text-[#171A20] [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-[18px] [&_h3]:font-medium [&_h3]:leading-[1.3] [&_h3]:text-[#171A20] [&_p]:my-4 [&_p]:leading-7 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_blockquote]:my-5 [&_blockquote]:border-l-2 [&_blockquote]:border-[#D0D1D2] [&_blockquote]:pl-4 [&_blockquote]:text-[#5C5E62] [&_hr]:my-8 [&_hr]:border-[#EEEEEE] [&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[14px] [&_th]:border [&_th]:border-[#EEEEEE] [&_th]:bg-[#F4F4F4] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-medium [&_th]:text-[#171A20] [&_td]:border [&_td]:border-[#EEEEEE] [&_td]:px-3 [&_td]:py-2 [&_code]:rounded-[4px] [&_code]:bg-[#F4F4F4] [&_code]:px-1.5 [&_code]:py-0.5 [&_pre]:my-5 [&_pre]:overflow-auto [&_pre]:rounded-[4px] [&_pre]:bg-[#F4F4F4] [&_pre]:p-4">
            <MarkdownContent url={staticUrl} />
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-hidden rounded-[4px] border border-[#EEEEEE] bg-white">
          {isImage ? (
          <div className="flex h-full items-center justify-center p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={staticUrl}
              alt={filepath}
              className="max-h-full max-w-full object-contain"
            />
          </div>
          ) : isPdf ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-[14px] text-[#393C41]">
              PDF 文件不支持内嵌预览
            </p>
            <a
              href={staticUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[4px] bg-[#3E6AE1] px-6 py-2 text-[14px] font-medium text-white"
            >
              下载 / 打开 PDF
            </a>
          </div>
          ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
            <p className="text-[14px] text-[#393C41]">
              该文件类型（.{ext}）不支持预览
            </p>
            <a
              href={staticUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[4px] bg-[#3E6AE1] px-6 py-2 text-[14px] font-medium text-white"
            >
              下载文件
            </a>
          </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Fetch and render markdown content */
function MarkdownContent({ url }: { url: string }) {
  "use client";

  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then((r) => r.text())
      .then((t) => {
        if (!cancelled) setText(t);
      })
      .catch(() => {
        if (!cancelled) setText("加载失败");
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (text === null) {
    return <div className="text-[#8E8E8E]">加载中…</div>;
  }

  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>;
}

export default function ReportViewPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-[4px] border border-[#EEEEEE] bg-white p-8 text-center text-[14px] text-[#8E8E8E]">
          加载中…
        </div>
      }
    >
      <ReportViewerInner />
    </Suspense>
  );
}
