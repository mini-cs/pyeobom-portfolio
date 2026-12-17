import type { Metadata } from "next";
import "@fontsource/gothic-a1/400.css";
import "@fontsource/gothic-a1/600.css";
import "@fontsource/gothic-a1/800.css";
import "./tokens.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "펴봄 설명서",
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
