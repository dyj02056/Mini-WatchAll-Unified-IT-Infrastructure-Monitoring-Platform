import "./globals.css";
import type { ReactNode } from "react";
export const metadata = { title: "Mini WatchAll", description: "통합 IT 인프라 관제 플랫폼 (시뮬레이터)" };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (<html lang="ko"><body>{children}</body></html>);
}
