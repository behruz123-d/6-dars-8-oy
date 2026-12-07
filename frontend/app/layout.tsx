import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Mini Dokon",
  description: "Texnika do'koni: smartfonlar, noutbuklar, maishiy texnika",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className="h-full">
      <body className="flex min-h-full flex-col">
        <AppProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">{children}</main>
          <footer className="bg-slate-900 py-8 text-center text-sm text-slate-400">
            © Mini Dokon. Next.js + Express + MongoDB
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
