import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = { title: "Inventory Management System", description: "Sistem pengelolaan persediaan untuk perusahaan manufaktur" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id"><body><AuthProvider><StoreProvider>{children}</StoreProvider></AuthProvider></body></html>
  );
}
