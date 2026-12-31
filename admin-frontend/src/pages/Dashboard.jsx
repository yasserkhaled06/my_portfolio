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
  {
    key: 'projects',
    label: 'Projects',
    to: '/projects',
    icon: FolderKanban,
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    key: 'experiences',
    label: 'Experiences',
    to: '/experiences',
    icon: Briefcase,
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    key: 'educations',
    label: 'Education',
    to: '/educations',
    icon: GraduationCap,
    color: 'bg-amber-50 text-amber-600',
  },
  {
    key: 'certifications',
    label: 'Certifications',
    to: '/certifications',
    icon: Award,
    color: 'bg-rose-50 text-rose-600',
  },
  {
    key: 'skills',
    label: 'Skills',
    to: '/skills',
    icon: Wrench,
    color: 'bg-sky-50 text-sky-600',
  },
  {
    key: 'languages',
    label: 'Languages',
    to: '/languages',
    icon: Languages,
    color: 'bg-purple-50 text-purple-600',
  },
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
        <h2 className="text-xl font-bold text-slate-900">Dashboard Overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          Quick summary of all content stored in your portfolio API.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          <span className="text-sm font-medium">Loading statistics...</span>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {resources.map(({ key, label, to, icon: Icon, color }) => (
            <Link
              key={key}
              to={to}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
              </div>

              <div className="mt-5">
                <p className="text-3xl font-bold tracking-tight text-slate-900">
                  {counts[key] ?? 0}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
