import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Languages,
  Loader2,
  Wrench,
} from 'lucide-react'
import api from '../services/api'

const resources = [
  { key: 'projects', label: 'Projects', to: '/projects', icon: FolderKanban },
  { key: 'experiences', label: 'Experiences', to: '/experiences', icon: Briefcase },
  { key: 'educations', label: 'Education', to: '/educations', icon: GraduationCap },
  { key: 'certifications', label: 'Certifications', to: '/certifications', icon: Award },
  { key: 'skills', label: 'Skills', to: '/skills', icon: Wrench },
  { key: 'languages', label: 'Languages', to: '/languages', icon: Languages },
]

export default function Dashboard() {
  const [counts, setCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const fetchCounts = async () => {
      try {
        const results = await Promise.all(
          resources.map((r) => api.get(`/${r.key}`))
        )

        if (!active) return

        const nextCounts = {}
        resources.forEach((r, idx) => {
          const payload = results[idx].data
          nextCounts[r.key] = Array.isArray(payload?.data)
            ? payload.data.length
            : Array.isArray(payload)
            ? payload.length
            : 0
        })
        setCounts(nextCounts)
      } catch {
        if (active) {
          setError('Failed to load portfolio summary statistics.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchCounts()
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#f5f5f5]">Dashboard Overview</h2>
        <p className="mt-1 text-sm text-[#9ca3af]">
          Quick summary of all content stored in your portfolio API.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#9ca3af]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#ffeba7]" />
          <span className="text-sm font-medium">Loading statistics...</span>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {resources.map(({ key, label, to, icon: Icon }) => (
            <Link
              key={key}
              to={to}
              className="group rounded-xl border border-[#353746] bg-[#2a2b38] p-6 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:border-[#ffeba7]/50 hover:shadow-[0_10px_28px_0_rgb(255_235_167_/_8%)]"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#1f2029] text-[#ffeba7] transition group-hover:bg-[#ffeba7] group-hover:text-[#1f2029]">
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-[#5e6681] transition group-hover:translate-x-0.5 group-hover:text-[#ffeba7]" />
              </div>

              <div className="mt-5">
                <p className="text-3xl font-bold tracking-tight text-[#f5f5f5]">
                  {counts[key] ?? 0}
                </p>
                <p className="mt-1 text-sm font-medium text-[#9ca3af]">{label}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
