"use client"
import Image from "next/image"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem("token")
    if (token) {
      router.push("/student/dashboard")
    }
  }, [router])

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Image
        src="/next.svg"
        alt="Campus Missing logo"
        width={100}
        height={100}
        className="mt-20 dark:invert h-32 w-auto"
        priority
      />

      <main className="flex flex-col items-center justify-center py-24 px-6">
        <h1 className="text-5xl font-bold text-[--accent] tracking-tighter mb-6">
                  Find Your Missing Items
                </h1>
                <p className="text-2xl text-zinc-400 max-w-2xl mb-12 leading-relaxed">
                  A comprehensive Lost & Found Management System for Lloyd Institute of
                  Management and Technology students.
                </p>

        <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
          <Link
            href="/student/register"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[--accent] px-8 text-white font-semibold transition-colors hover:scale-[1.05]"
          >
            <Image
              src="/vercel.svg"
              className="dark:invert h-[14px] w-4"
              alt="Vercel"
              width={16}
              height={14}
            />
            Register as Student
          </Link>

          <Link
            href="/student/login"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full border border-white/[0.2] px-8 text-white font-semibold transition-colors hover:scale-[1.05]"
          >
            <Image
              src="/next.svg"
              className="dark:invert h-[14px] w-4"
              alt="Next.js"
              width={16}
              height={14}
            />
            Login
          </Link>
        </div>

        {/* Features highlight */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl">
          <div className="group bg-[--surface] rounded-3xl p-6 hover:scale-[1.02] transition-transform">
            <div className="text-4xl text-[--accent] mb-3">📝</div>
            <h3 className="font-semibold mb-2">Report Lost</h3>
            <p className="text-zinc-400 text-sm">Document your missing belongings</p>
          </div>
          <div className="group bg-[--surface] rounded-3xl p-6 hover:scale-[1.02] transition-transform">
            <div className="text-4xl text-[--accent] mb-3">📋</div>
            <h3 className="font-semibold mb-2">Report Found</h3>
            <p className="text-zinc-400 text-sm">Help return items to owners</p>
          </div>
          <div className="group bg-[--surface] rounded-3xl p-6 hover:scale-[1.02] transition-transform">
            <div className="text-4xl text-[--accent] mb-3">🔍</div>
            <h3 className="font-semibold mb-2">Search & Match</h3>
            <p className="text-zinc-400 text-sm">Find possible matches</p>
          </div>
        </div>
      </main>
    </div>
  )
}
