import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { Footer } from "@/components/layout/Footer";
import { SettingsProvider } from "@/lib/SettingsContext";
import { MatchDataProvider } from "@/components/data/MatchDataProvider";
import { LiveMatchProvider } from "@/components/live/LiveMatchProvider";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

export const metadata: Metadata = {
  title: "PitchIQ | Cricket Match Intelligence",
  description:
    "AI-powered cricket match predictions and analytics for coaches, analysts, and strategists.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased">
        <SettingsProvider>
          <MatchDataProvider>
            <LiveMatchProvider>
            <div className="flex h-screen overflow-hidden">
              <Sidebar />
              <div className="flex flex-1 flex-col overflow-hidden">
                <Topbar />
                <main className="flex-1 overflow-y-auto px-8 py-7">
                  <div className="mx-auto max-w-[1440px]">{children}</div>
                  <Footer />
                </main>
              </div>
            </div>
            </LiveMatchProvider>
          </MatchDataProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
