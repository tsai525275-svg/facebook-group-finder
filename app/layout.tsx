import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "社團雷達 · Facebook 社團名單整理系統",
  description: "透過您已登入的 Chrome 搜尋 Facebook 社團，去重、分類並匯出名單。",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "社團雷達", description: "Facebook 社團研究、去重與名單整理工作台。" },
  twitter: { card: "summary", title: "社團雷達", description: "Facebook 社團研究、去重與名單整理工作台。" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body className={`${geist.variable} ${mono.variable}`}>{children}</body></html>;
}
