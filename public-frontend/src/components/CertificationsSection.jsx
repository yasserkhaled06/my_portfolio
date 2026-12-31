import { Award, Calendar, ExternalLink } from 'lucide-react'

export default function CertificationsSection({ certifications = [] }) {
  return (
    <section
      id="certifications"
      className="scroll-mt-20 border-t border-slate-800/80 py-16 sm:py-20"
    >
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Credentials
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
          Certifications
        </h2>
      </div>

      {certifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-6 py-14 text-center">
          <Award className="mx-auto h-10 w-10 text-slate-600" />
          <p className="mt-3 text-sm font-medium text-slate-400">
            No certifications added yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {certifications.map((cert) => (
            <article
              key={cert.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 transition hover:border-indigo-500/40"
            >
              {cert.image_path ? (
                <div className="h-40 overflow-hidden bg-slate-800/80">
                  <img
                    src={cert.image_path}
                    alt={cert.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-28 items-center justify-center bg-slate-800/50 text-slate-600">
                  <Award className="h-9 w-9" />
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-semibold text-white">
                  {cert.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-indigo-400">
                  {cert.issuing_organization}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Issued {cert.issue_date}
                </p>

                {cert.credential_url && (
                  <div className="mt-auto pt-4 mt-4 border-t border-slate-800">
                    <a
                      href={cert.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 transition hover:text-indigo-300"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Verify Credential
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
