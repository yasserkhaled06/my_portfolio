import { Calendar, GraduationCap } from 'lucide-react'

export default function EducationSection({ educations = [] }) {
  return (
    <section
      id="education"
      className="scroll-mt-20 border-t border-slate-800/80 py-16 sm:py-20"
    >
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Academic Background
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Education
        </h2>
      </div>

      {educations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
          <GraduationCap className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">
            No education records added yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {educations.map((edu) => (
            <div
              key={edu.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition hover:border-slate-700"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-semibold text-white">
                    {edu.degree}
                  </h3>
                  <p className="text-sm font-medium text-indigo-400">
                    {edu.institution}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-300">
                    {edu.field_of_study}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {edu.start_date} — {edu.end_date || 'Present'}
                  </p>
                  {edu.description && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">
                      {edu.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
