import { Code2, Globe2, Wrench } from 'lucide-react'

export default function SkillsAndLanguagesSection({
  skills = [],
  languages = [],
}) {
  const groupedSkills = skills.reduce((acc, skill) => {
    const category = skill.category || 'Other'
    if (!acc[category]) acc[category] = []
    acc[category].push(skill)
    return acc
  }, {})

  const skillCategories = Object.entries(groupedSkills)
  const programmingLanguages = languages.filter(
    (lang) => lang.type === 'programming'
  )
  const humanLanguages = languages.filter((lang) => lang.type === 'human')

  return (
    <>
      <section
        id="skills"
        className="scroll-mt-20 border-t border-slate-800/80 py-16 sm:py-20"
      >
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Expertise
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Skills
          </h2>
        </div>

        {skillCategories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
            <Wrench className="mx-auto h-10 w-10 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-400">
              No skills added yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {skillCategories.map(([category, items]) => (
              <div
                key={category}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
              >
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-indigo-400">
                  {category}
                </h3>
                <div className="space-y-4">
                  {items.map((skill) => (
                    <div key={skill.id}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-700/80 bg-slate-800/80">
                            {skill.icon_url ? (
                              <img
                                src={skill.icon_url}
                                alt={skill.name}
                                className="h-4 w-4 object-contain"
                              />
                            ) : (
                              <Wrench className="h-3.5 w-3.5 text-indigo-400" />
                            )}
                          </div>
                          <span className="font-medium text-slate-200">
                            {skill.name}
                          </span>
                        </div>
                        {skill.proficiency !== null &&
                          skill.proficiency !== undefined && (
                            <span className="text-xs text-slate-400">
                              {skill.proficiency}%
                            </span>
                          )}
                      </div>
                      {skill.proficiency !== null &&
                        skill.proficiency !== undefined && (
                          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section
        id="languages"
        className="scroll-mt-20 border-t border-slate-800/80 py-16 sm:py-20"
      >
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Communication & Code
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
            Languages
          </h2>
        </div>

        {languages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
            <Globe2 className="mx-auto h-10 w-10 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-400">
              No languages added yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="mb-4 flex items-center gap-2 text-indigo-400">
                <Code2 className="h-5 w-5" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">
                  Programming Languages
                </h3>
              </div>
              {programmingLanguages.length === 0 ? (
                <p className="text-sm text-slate-500">None added yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {programmingLanguages.map((lang) => (
                    <div
                      key={lang.id}
                      className="rounded-xl border border-slate-700/80 bg-slate-800/70 px-3.5 py-2"
                    >
                      <span className="text-sm font-medium text-white">
                        {lang.name}
                      </span>
                      <span className="ml-2 text-xs text-indigo-300">
                        {lang.level}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
              <div className="mb-4 flex items-center gap-2 text-cyan-400">
                <Globe2 className="h-5 w-5" />
                <h3 className="text-sm font-semibold uppercase tracking-wider">
                  Human Languages
                </h3>
              </div>
              {humanLanguages.length === 0 ? (
                <p className="text-sm text-slate-500">None added yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {humanLanguages.map((lang) => (
                    <div
                      key={lang.id}
                      className="rounded-xl border border-slate-700/80 bg-slate-800/70 px-3.5 py-2"
                    >
                      <span className="text-sm font-medium text-white">
                        {lang.name}
                      </span>
                      <span className="ml-2 text-xs text-cyan-300">
                        {lang.level}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  )
}
