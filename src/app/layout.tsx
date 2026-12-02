"use client"
import React from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { useEffect } from "react"

export default function RootLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gray-900 text-white">
          <nav className="fixed top-0 left-0 right-0 z-50 bg-[rgba(10,10,10,0.8)] backdrop-blur-md border-b border-white/[0.1]">
            <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="text-2xl font-bold text-[--accent] tracking-wider"
                >
                  Campus Missing
                </Link>
              </div>
              <div className="hidden md:flex items-center gap-8">
                <Link
                  href="/student/dashboard"
                  className="text-zinc-400 hover:text-[--accent] transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/dashboard"
                  className="text-zinc-400 hover:text-[--accent] transition-colors"
                >
                  Admin
                </Link>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-zinc-400 hover:text-white transition-colors text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-zinc-400 hover:text-white transition-colors text-sm font-medium"
                >
                  Register
                </Link>
              </div>
            </div>
          </nav>

          {children}

          <footer className="fixed bottom-0 left-0 right-0 mt-6 bg-[rgba(10,10,10,0.8)] backdrop-blur-md border-t border-white/[0.1] text-zinc-400 text-center py-4">
            <div className="max-w-7xl mx-auto px-6">
              <p className="text-sm">
{" "}
Built for Lloyd Institute of Management and Technology
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
