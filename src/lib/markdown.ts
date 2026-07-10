/** Common Markdown syntax patterns for lightweight content detection. */
const MARKDOWN_PATTERNS: RegExp[] = [
  /^#{1,6}\s+.+/m,
  /^\s*[-*+]\s+.+/m,
  /^\s*\d+\.\s+.+/m,
  /^>\s+.+/m,
  /```[\s\S]*?```/,
  /`[^`\n]+`/,
  /\*\*[^*\n]+\*\*/,
  /__[^_\n]+__/,
  /\[[^\]\n]+\]\([^)\n]+\)/,
  /!\[[^\]\n]*\]\([^)\n]+\)/,
  /^\|.+\|.+/m,
  /^(\*{3,}|-{3,}|_{3,})\s*$/m,
  /^\s*~~[^~\n]+~~/m,
];

export function looksLikeMarkdown(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  return MARKDOWN_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/** Tailwind utility classes for rendered Markdown content. */
export const markdownProseClassName =
  "max-w-none leading-7 text-[#393C41] [&_h1]:mb-3 [&_h1]:mt-4 [&_h1]:text-[20px] [&_h1]:font-medium [&_h1]:text-[#171A20] [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-[18px] [&_h2]:font-medium [&_h2]:text-[#171A20] [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-[16px] [&_h3]:font-medium [&_h3]:text-[#171A20] [&_p]:my-2 [&_p]:leading-7 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-0.5 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-[#D0D1D2] [&_blockquote]:pl-3 [&_blockquote]:text-[#5C5E62] [&_hr]:my-4 [&_hr]:border-[#EEEEEE] [&_table]:my-3 [&_table]:w-full [&_table]:border-collapse [&_table]:text-[13px] [&_th]:border [&_th]:border-[#EEEEEE] [&_th]:bg-[#F4F4F4] [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-medium [&_th]:text-[#171A20] [&_td]:border [&_td]:border-[#EEEEEE] [&_td]:px-2 [&_td]:py-1.5 [&_code]:rounded-[4px] [&_code]:bg-[#F4F4F4] [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[13px] [&_pre]:my-3 [&_pre]:overflow-auto [&_pre]:rounded-[4px] [&_pre]:bg-[#F4F4F4] [&_pre]:p-3 [&_pre]:text-[13px] [&_a]:text-[#3E6AE1] [&_a]:underline";
