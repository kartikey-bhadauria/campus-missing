import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("student")
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || "Registration failed")
      localStorage.setItem("token", data.token)
      router.push("/student/dashboard")
    } catch (err: any) {
      setError(err.message || "Registration failed")
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6 md:p-8">
      <div className="max-w-md mx-auto bg-[--surface] rounded-3xl p-8 backdrop-blur-md shadow-2xl">
        <h2 className="text-3xl font-bold text-[--accent] text-center mb-6">Register</h2>

        {error && (
          <div className="bg-red-600/20 border border-red-500/50 rounded-md p-4 mb-6 text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-[--onix] border border-zinc-600 rounded-md px-4 py-3 text-white focus:outline-none focus:border-[--accent] transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              className="w-full bg-[--onix] border border-zinc-600 rounded-md px-4 py-3 text-white focus:outline-none focus:border-[--accent] transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              className="w-full bg-[--onix] border border-zinc-600 rounded-md px-4 py-3 text-white focus:outline-none focus:border-[--accent] transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-[--onix] border border-zinc-600 rounded-md px-4 py-3 text-white focus:outline-none focus:border-[--accent] transition-colors"
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[--accent] text-white font-medium py-3 rounded-md hover:opacity-90 transition-opacity"
          >
            Register
          </button>
        </form>

        <p className="mt-6 text-sm text-zinc-400 text-center">
          Already have an account? <Link href="/student/login" className="font-medium underline hover:text-[--accent]">Login</Link>
        </p>
      </div>
    </div>
  )
}
