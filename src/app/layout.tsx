import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";
import SearchBar from "@/components/SearchBar";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "VideoPanel",
  description: "Premium video content platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} font-[family-name:var(--font-geist-sans)] antialiased bg-black text-white min-h-screen flex flex-col`}>
        {/* Header */}
        <header className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <span className="text-xl font-bold text-white hidden sm:block">VideoPanel</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-gray-300 hover:text-orange-400 transition-colors text-sm font-medium">
                Home
              </Link>
              <Link href="/categories" className="text-gray-300 hover:text-orange-400 transition-colors text-sm font-medium">
                Categories
              </Link>
              <Link href="/stars" className="text-gray-300 hover:text-orange-400 transition-colors text-sm font-medium">
                Stars
              </Link>
              <Link href="/sites" className="text-gray-300 hover:text-orange-400 transition-colors text-sm font-medium">
                Sites
              </Link>
            </nav>

            {/* Search */}
            <SearchBar />
          </div>

          {/* Mobile navigation */}
          <nav className="md:hidden flex items-center justify-center gap-6 px-4 pb-2">
            <Link href="/" className="text-gray-300 hover:text-orange-400 transition-colors text-xs font-medium">
              Home
            </Link>
            <Link href="/categories" className="text-gray-300 hover:text-orange-400 transition-colors text-xs font-medium">
              Categories
            </Link>
            <Link href="/stars" className="text-gray-300 hover:text-orange-400 transition-colors text-xs font-medium">
              Stars
            </Link>
            <Link href="/sites" className="text-gray-300 hover:text-orange-400 transition-colors text-xs font-medium">
              Sites
            </Link>
          </nav>
        </header>

        {/* Main content */}
        <main className="flex-1">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-gray-900 border-t border-gray-800 mt-12">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-gray-400">VideoPanel</span>
              </div>
              <div className="flex items-center gap-6 text-xs text-gray-500">
                <Link href="/" className="hover:text-gray-300 transition-colors">Home</Link>
                <Link href="/categories" className="hover:text-gray-300 transition-colors">Categories</Link>
                <Link href="/stars" className="hover:text-gray-300 transition-colors">Stars</Link>
                <Link href="/sites" className="hover:text-gray-300 transition-colors">Sites</Link>
              </div>
              <p className="text-xs text-gray-600">
                All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
