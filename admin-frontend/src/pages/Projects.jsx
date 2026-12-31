import { useEffect, useState } from 'react'
import {
  Code2,
  ExternalLink,
  FolderKanban,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
} from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Toast from '../components/Toast'

const initialForm = {
  title: '',
  description: '',
  technologies: '',
  github_url: '',
  live_url: '',
  is_featured: false,
  image: null,
}

const inputCls =
  'w-full rounded bg-[#1f2029] px-3.5 py-2.5 text-sm text-[#d3d3d3] placeholder:text-[#7e808c] focus:outline-none focus:ring-1 focus:ring-[#ffeba7]/60'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(null)

  const fetchProjects = async () => {
    try {
      const { data } = await api.get('/projects')
      setProjects(data.data || [])
    } catch {
      setToast({ type: 'error', message: 'Failed to load projects.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProjects()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setPreview(null)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (project) => {
    setEditing(project)
    setForm({
      title: project.title || '',
      description: project.description || '',
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(', ')
        : '',
      github_url: project.github_url || '',
      live_url: project.live_url || '',
      is_featured: Boolean(project.is_featured),
      image: null,
    })
    setPreview(project.image_path || null)
    setFormError('')
    setModalOpen(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setForm((prev) => ({ ...prev, image: file }))
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      const techArray = form.technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)

      if (techArray.length === 0) {
        setFormError('Please provide at least one technology.')
        setSaving(false)
        return
      }

      const payload = new FormData()
      payload.append('title', form.title)
      payload.append('description', form.description)
      techArray.forEach((tech) => payload.append('technologies[]', tech))
      payload.append('github_url', form.github_url || '')
      payload.append('live_url', form.live_url || '')
      payload.append('is_featured', form.is_featured ? '1' : '0')
      if (form.image) {
        payload.append('image', form.image)
      }

      if (editing) {
        payload.append('_method', 'PUT')
        await api.post(`/projects/${editing.id}`, payload)
        setToast({ type: 'success', message: 'Project updated successfully.' })
      } else {
        await api.post('/projects', payload)
        setToast({ type: 'success', message: 'Project created successfully.' })
      }

      setModalOpen(false)
      await fetchProjects()
    } catch (err) {
      const errors = err.response?.data?.errors
      const firstError = errors
        ? Object.values(errors).flat()[0]
        : err.response?.data?.message || 'Failed to save project.'
      setFormError(firstError)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/projects/${deleteTarget.id}`)
      setDeleteTarget(null)
      setToast({ type: 'success', message: 'Project deleted successfully.' })
      await fetchProjects()
    } catch {
      setToast({ type: 'error', message: 'Failed to delete project.' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#f5f5f5]">Projects</h2>
          <p className="mt-1 text-sm text-[#9ca3af]">
            Showcase your portfolio projects with screenshots and links.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded bg-[#ffeba7] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#5e6681] shadow-[0_8px_24px_0_rgb(255_235_167_/_20%)] transition-all duration-300 hover:bg-[#5e6681] hover:text-[#ffeba7]"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#9ca3af]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#ffeba7]" />
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#353746] bg-[#2a2b38] py-16 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-[#5e6681]" />
          <p className="mt-3 text-sm font-medium text-[#f5f5f5]">No projects yet</p>
          <p className="mt-1 text-xs text-[#9ca3af]">
            Click &ldquo;Add Project&rdquo; to create your first project.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#353746] bg-[#2a2b38] shadow-lg transition hover:border-[#ffeba7]/40"
            >
              <div className="relative h-44 bg-[#1f2029]">
                {project.image_path ? (
                  <img
                    src={project.image_path}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#5e6681]">
                    <FolderKanban className="h-10 w-10" />
                  </div>
                )}
                {project.is_featured && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#ffeba7] px-2.5 py-0.5 text-xs font-bold text-[#1f2029] shadow-sm">
                    <Star className="h-3 w-3 fill-current" />
                    Featured
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-semibold text-[#f5f5f5]">
                  {project.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-[#9ca3af]">
                  {project.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(project.technologies || []).map((tech, idx) => (
                    <span
                      key={`${tech}-${idx}`}
                      className="rounded bg-[#1f2029] px-2 py-0.5 text-xs font-medium text-[#ffeba7]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-[#353746] pt-4 mt-4">
                  <div className="flex items-center gap-2">
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1.5 text-[#9ca3af] transition hover:bg-[#1f2029] hover:text-[#ffeba7]"
                        title="GitHub Repository"
                      >
                        <Code2 className="h-4 w-4" />
                      </a>
                    )}
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1.5 text-[#9ca3af] transition hover:bg-[#1f2029] hover:text-[#ffeba7]"
                        title="Live Demo"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="rounded-lg p-1.5 text-[#9ca3af] transition hover:bg-[#1f2029] hover:text-[#ffeba7]"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(project)}
                      className="rounded-lg p-1.5 text-[#9ca3af] transition hover:bg-red-500/15 hover:text-red-400"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'Add Project'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded bg-red-500/15 px-4 py-2.5 text-sm text-red-300 ring-1 ring-red-500/30">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Description *
            </label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Technologies * <span className="normal-case text-[#9ca3af]">(comma-separated)</span>
            </label>
            <input
              type="text"
              required
              placeholder="Laravel, React, PostgreSQL, Tailwind CSS"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                GitHub URL
              </label>
              <input
                type="url"
                placeholder="https://github.com/..."
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Live URL
              </label>
              <input
                type="url"
                placeholder="https://..."
                value={form.live_url}
                onChange={(e) => setForm({ ...form, live_url: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Project Image
            </label>
            <div className="flex items-center gap-4">
              {preview ? (
                <img
                  src={preview}
                  alt="Preview"
                  className="h-20 w-32 rounded border border-[#353746] object-cover"
                />
              ) : (
                <div className="flex h-20 w-32 items-center justify-center rounded border border-dashed border-[#5e6681] bg-[#1f2029] text-[#5e6681]">
                  <ImagePlus className="h-6 w-6" />
                </div>
              )}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="block w-full text-xs text-[#d3d3d3] file:mr-3 file:rounded file:border-0 file:bg-[#1f2029] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-[#ffeba7] hover:file:bg-[#353746]"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="h-4 w-4 rounded accent-[#ffeba7]"
            />
            <span className="text-sm font-medium text-[#d3d3d3]">
              Feature this project on portfolio
            </span>
          </label>

          <div className="flex justify-end gap-3 border-t border-[#353746] pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded bg-[#1f2029] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#d3d3d3] transition hover:bg-[#353746]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded bg-[#ffeba7] px-5 py-2 text-xs font-bold uppercase tracking-wide text-[#5e6681] shadow-[0_8px_24px_0_rgb(255_235_167_/_20%)] transition-all duration-300 hover:bg-[#5e6681] hover:text-[#ffeba7] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editing ? 'Update Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
