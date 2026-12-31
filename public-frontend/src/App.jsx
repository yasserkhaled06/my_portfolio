import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { usePortfolioData } from './hooks/usePortfolioData'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsSection from './components/ProjectsSection'
import ExperienceSection from './components/ExperienceSection'
import EducationSection from './components/EducationSection'
import CertificationsSection from './components/CertificationsSection'
import SkillsAndLanguagesSection from './components/SkillsAndLanguagesSection'

export default function App() {
  const { data, loading, error, refetch } = usePortfolioData()

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <Hero />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
            <p className="mt-3 text-sm font-medium">Loading portfolio data...</p>
          </div>
        ) : error ? (
          <div className="my-16 rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-red-400" />
            <p className="mt-3 text-sm font-medium text-red-200">{error}</p>
            <button
              type="button"
              onClick={refetch}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-500/20 px-4 py-2 text-xs font-semibold text-red-100 transition hover:bg-red-500/30"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : (
          <>
            <ProjectsSection projects={data.projects} />
            <ExperienceSection experiences={data.experiences} />
            <EducationSection educations={data.educations} />
            <CertificationsSection certifications={data.certifications} />
            <SkillsAndLanguagesSection
              skills={data.skills}
              languages={data.languages}
            />
          </>
        )}
      </main>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>© {new Date().getFullYear()} DevPortfolio. Built with Laravel & React.</p>
      </footer>
    </div>
  )
}
