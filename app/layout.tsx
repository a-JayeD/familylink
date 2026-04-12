import "./globals.css";
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "FamilyLink",
  description: "Private-first family tree"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
