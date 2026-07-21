import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "SolveSprint",
  description:
    "SolveSprint is a high-school innovation league for real-world challenges, teams, submissions, and recognition.",
  icons: {
    icon: [{ url: "/brand/solvesprint-mark.png", type: "image/png" }],
    shortcut: "/brand/solvesprint-mark.png",
    apple: "/brand/solvesprint-mark.png"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
