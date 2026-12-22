import type { Metadata } from "next";
import "pretendard/dist/web/static/pretendard-dynamic-subset.css";
import "./tokens.css";
import "./globals.css";
import HashHistory from "@/components/HashHistory";
import SiteHeader from "@/components/SiteHeader";
import profile from "@/content/profile.json";

export const metadata: Metadata = {
  title: `펴봄 설명서 | ${profile.name}`,
  description: "답보다 근거를 먼저 확인하는 개발자",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>
        <HashHistory />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
