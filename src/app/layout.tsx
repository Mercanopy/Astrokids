import type { Metadata } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  title: "Cosmic Thinkers — Kids Space Explorer",
  description:
    "Explore real NASA discoveries, watch downloadable space videos, invent cosmic theories with the Chief Astronomer, and build planets in the lab!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="font-body cosmic-bg min-h-screen text-slate-100 antialiased relative">
        <div
          aria-hidden="true"
          className="starfield pointer-events-none fixed inset-0 z-0 opacity-80"
        />
        <div className="relative z-10 flex min-h-screen flex-col">
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
            {children}
          </main>
          <footer className="border-t border-white/10 bg-slate-950/40 py-6 text-center text-sm text-slate-400">
            <p className="font-semibold text-slate-300">
              Cosmic Thinkers 🚀 Live NASA Data + Curious Young Minds
            </p>
            <p className="mt-1 text-xs text-slate-400/90">
              All progress, stars, lessons, and theories are saved right on this device — no passwords needed!
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
