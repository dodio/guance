import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "观数 · Sight Data",
  description: "AI 协作交易数据展示与审阅工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
