import { Briefcase, Calendar } from 'lucide-react'

export default function ExperienceSection({ experiences = [] }) {
  return (
    <section
      id="experience"
      className="scroll-mt-20 border-t border-slate-800/80 py-16 sm:py-20"
    >
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Career
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Experience
        </h2>
      </div>

      {experiences.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">
            No experience entries added yet.
          </p>
        </div>
      ) : (
        <div className="relative space-y-6 border-l border-slate-800 pl-6 sm:pl-8">
          {experiences.map((exp) => (
            <div key={exp.id} className="relative">
              <span className="absolute -left-[31px] top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-indigo-500 bg-slate-950 sm:-left-[39px]" />

              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {exp.position}
                    </h3>
                    <p className="text-sm font-medium text-indigo-400">
                      {exp.company}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1 text-xs font-medium text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                    {exp.start_date} —{' '}
                    {exp.is_current ? 'Present' : exp.end_date || 'N/A'}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {exp.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
