import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Award,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/experiences', label: 'Experiences', icon: Briefcase },
  { to: '/educations', label: 'Education', subtitle: 'Parcours Scolaire', icon: GraduationCap },
  { to: '/certifications', label: 'Certifications', icon: Award },
  { to: '/skills', label: 'Skills', icon: Wrench },
  { to: '/languages', label: 'Languages', icon: Languages },
]

const pageTitles = {
  '/': 'Overview',
  '/projects': 'Projects',
  '/experiences': 'Experiences',
  '/educations': 'Education / Parcours Scolaire',
  '/certifications': 'Certifications',
  '/skills': 'Skills',
  '/languages': 'Languages',
}

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentTitle = pageTitles[location.pathname] || 'Dashboard'

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#1f2029] text-[#f5f5f5]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed left sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#353746] bg-[#2a2b38] text-[#f5f5f5] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#353746] px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#ffeba7] text-[#1f2029] shadow-[0_6px_18px_0_rgb(255_235_167_/_20%)]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-[#f5f5f5]">
                Portfolio Admin
              </p>
              <p className="text-[11px] text-[#9ca3af]">Management Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#9ca3af] hover:bg-[#1f2029] hover:text-[#ffeba7] lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          {navItems.map(({ to, label, subtitle, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#ffeba7] text-[#1f2029] shadow-[0_6px_20px_0_rgb(255_235_167_/_18%)]'
                    : 'text-[#d3d3d3] hover:bg-[#1f2029] hover:text-[#ffeba7]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <span className="block truncate">{label}</span>
                {subtitle && (
                  <span className="block truncate text-[10px] font-normal opacity-75">
                    {subtitle}
                  </span>
                )}
              </div>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[#353746] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#d3d3d3] transition hover:bg-red-500/15 hover:text-red-300"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#353746] bg-[#2a2b38]/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#d3d3d3] hover:bg-[#1f2029] hover:text-[#ffeba7] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold text-[#f5f5f5]">{currentTitle}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-[#f5f5f5]">
                {user?.name || 'Admin'}
              </p>
              <p className="text-xs text-[#9ca3af]">{user?.email || ''}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f2029] text-sm font-bold text-[#ffeba7] ring-1 ring-[#ffeba7]/40">
              {(user?.name || 'A').charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
