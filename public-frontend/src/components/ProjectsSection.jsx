import { Code2, ExternalLink, FolderKanban, Star } from 'lucide-react'

export default function ProjectsSection({ projects = [] }) {
  return (
    <section id="projects" className="scroll-mt-20 py-16 sm:py-20">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Work
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Projects
        </h2>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">
            No projects added yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 transition hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-950/30"
            >
              <div className="relative h-48 overflow-hidden bg-slate-800/80">
                {project.image_path ? (
                  <img
                    src={project.image_path}
                    alt={project.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-600">
                    <FolderKanban className="h-10 w-10" />
                  </div>
                )}
                {project.is_featured && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-semibold text-amber-950 shadow">
                    <Star className="h-3 w-3 fill-current" />
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-semibold text-white">
                  {project.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
                  {project.description}
                </p>

                {Array.isArray(project.technologies) &&
                  project.technologies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech, idx) => (
                        <span
                          key={`${tech}-${idx}`}
                          className="rounded-md border border-slate-700/80 bg-slate-800/80 px-2 py-0.5 text-xs font-medium text-indigo-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                <div className="mt-auto flex items-center gap-4 border-t border-slate-800 pt-4 mt-5">
                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
                    >
                      <Code2 className="h-4 w-4" />
                      Source
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 transition hover:text-indigo-300"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
