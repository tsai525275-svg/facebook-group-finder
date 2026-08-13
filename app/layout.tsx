import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VietGroup Radar · 越南社群市場情報",
  description: "專為台越商務團隊設計的 Facebook 社團研究、分類與雲端整理工作台。",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "VietGroup Radar", description: "從社群訊號，看見越南市場機會。", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title: "VietGroup Radar", description: "從社群訊號，看見越南市場機會。", images: ["/og.png"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><body className={`${geist.variable} ${mono.variable}`}>{children}</body></html>;
}
