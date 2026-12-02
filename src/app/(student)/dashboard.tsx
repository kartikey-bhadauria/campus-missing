"use client"
import React, { useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useRouter } from "next/navigation"

export default function StudentDashboard() {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Check authentication
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/student/login")
    }
  }, [router])

  const [reports, setReports] = useState([
    { id: "1", type: "lost", itemName: "Laptop", status: "active", createdAt: "2024-01-15" },
    { id: "2", type: "found", itemName: "Phone", status: "pending", createdAt: "2024-01-16" },
  ])

  useEffect(() => {
    // Fetch reports from API
    fetch("/api/reports", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((res) => res.json())
      .then(setReports)
      .catch(console.error)
  }, [router])

  return (
    <div className="min-h-screen bg-gray-900 text-white pt-20">
      <nav className="fixed top-0 left-0 right-0 z-10 bg-[rgba(10,10,10,0.8)] backdrop-blur-md border-b border-white/[0.1]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-[--accent] tracking-wider">
              Campus Missing
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="text-zinc-400 hover:text-[--accent] transition-colors"
            >
              Home
            </Link>
            <Link
              href="/student/dashboard"
              className="text-zinc-400 hover:text-[--accent] transition-colors"
            >
              Dashboard
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-zinc-300 text-sm">
              Welcome!
            </span>
            <Link
              href="/student/logout"
              className="text-zinc-400 hover:text-white transition-colors text-sm font-medium"
            >
              Logout
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 pb-24">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[--accent] tracking-tighter mb-2">
            Your Dashboard
          </h1>
          <p className="text-zinc-400">
            {" "}
            Manage your lost and found reports
          </p>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-[--surface] rounded-3xl p-6">
            <div className="text-3xl font-bold text-[--accent]">{reports.length}</div>
            <div className="text-zinc-400 text-sm">Total Reports</div>
          </div>
        </div>

        {/* Reports list */}
        <div className="bg-[--surface] rounded-3xl p-6">
          <h2 className="text-2xl font-bold text-[--accent] mb-4">
            Your Reports
          </h2>
          {reports.length === 0 && (
            <p className="text-zinc-500">
              No reports yet.{" "}
              <Link
                href="/student/report-lost"
                className="font-medium text-[--accent] underline"
              >
                Report a lost item
              </Link>
            </p>
          )}
          <ul className="space-y-3">
            {reports.map((report) => (
              <li
                key={report.id}
                className="flex items-center justify-between p-4 border-b border-zinc-700 last:border-0"
              >
                <span className="text-zinc-300">{report.itemName}</span>
                <span className="text-zinc-500 text-sm">{report.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  )
}
