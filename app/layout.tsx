import type { Metadata } from "next";
import "@fontsource/gothic-a1/400.css";
import "@fontsource/gothic-a1/600.css";
import "@fontsource/gothic-a1/800.css";
import "./tokens.css";
import "./globals.css";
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
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
