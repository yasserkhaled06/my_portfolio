import { useEffect, useState } from 'react'
import {
  Code2,
  ExternalLink,
  FolderKanban,
  ImagePlus,
  Images,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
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
}

const inputCls =
  'w-full rounded bg-[#1f2029] px-3.5 py-2.5 text-sm text-[#d3d3d3] placeholder:text-[#7e808c] focus:outline-none focus:ring-1 focus:ring-[#ffeba7]/60'

export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [existingImages, setExistingImages] = useState([])
  const [newImages, setNewImages] = useState([]) // [{ file, url }]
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

  const clearNewImagePreviews = (items) => {
    items.forEach((item) => URL.revokeObjectURL(item.url))
  }

  const closeModal = () => {
    clearNewImagePreviews(newImages)
    setNewImages([])
    setExistingImages([])
    setModalOpen(false)
  }

  const openCreate = () => {
    clearNewImagePreviews(newImages)
    setEditing(null)
    setForm(initialForm)
    setExistingImages([])
    setNewImages([])
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (project) => {
    clearNewImagePreviews(newImages)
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
    })
    const currentImages = Array.isArray(project.images) && project.images.length > 0
      ? project.images
      : project.image_path
      ? [project.image_path]
      : []
    setExistingImages(currentImages)
    setNewImages([])
    setFormError('')
    setModalOpen(true)
  }

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    const totalCount = existingImages.length + newImages.length + files.length
    if (totalCount > 10) {
      setFormError('You can upload up to 10 images per project.')
      e.target.value = ''
      return
    }

    const added = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }))
    setNewImages((prev) => [...prev, ...added])
    setFormError('')
    e.target.value = ''
  }

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, idx) => idx !== index))
  }

  const removeNewImage = (index) => {
    setNewImages((prev) => {
      const target = prev[index]
      if (target) URL.revokeObjectURL(target.url)
      return prev.filter((_, idx) => idx !== index)
    })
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

      newImages.forEach(({ file }) => {
        payload.append('images[]', file)
      })

      if (editing) {
        payload.append('_method', 'PUT')
        payload.append('keep_existing_images', '1')
        existingImages.forEach((url) => {
          payload.append('existing_images[]', url)
        })
        await api.post(`/projects/${editing.id}`, payload)
        setToast({ type: 'success', message: 'Project updated successfully.' })
      } else {
        await api.post('/projects', payload)
        setToast({ type: 'success', message: 'Project created successfully.' })
      }

      closeModal()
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

  const totalPreviewCount = existingImages.length + newImages.length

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
          {projects.map((project) => {
            const gallery =
              Array.isArray(project.images) && project.images.length > 0
                ? project.images
                : project.image_path
                ? [project.image_path]
                : []

            return (
              <div
                key={project.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#353746] bg-[#2a2b38] shadow-lg transition hover:border-[#ffeba7]/40"
              >
                <div className="relative h-44 bg-[#1f2029]">
                  {gallery[0] ? (
                    <img
                      src={gallery[0]}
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
                  {gallery.length > 1 && (
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#1f2029]/85 px-2.5 py-0.5 text-[11px] font-medium text-[#ffeba7] ring-1 ring-[#ffeba7]/30">
                      <Images className="h-3 w-3" />
                      {gallery.length}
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
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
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
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Project Images <span className="normal-case text-[#9ca3af]">(up to 10)</span>
              </label>
              <span className="text-xs text-[#ffeba7]">
                {totalPreviewCount}/10 selected
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {existingImages.map((url, idx) => (
                <div
                  key={`existing-${idx}`}
                  className="group relative h-20 overflow-hidden rounded border border-[#353746] bg-[#1f2029]"
                >
                  <img
                    src={url}
                    alt={`Existing ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(idx)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white opacity-90 transition hover:bg-red-500"
                    title="Remove image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {idx === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-[#ffeba7] px-1.5 py-0.5 text-[9px] font-bold text-[#1f2029]">
                      Cover
                    </span>
                  )}
                </div>
              ))}

              {newImages.map((item, idx) => (
                <div
                  key={`new-${idx}`}
                  className="group relative h-20 overflow-hidden rounded border border-[#ffeba7]/50 bg-[#1f2029]"
                >
                  <img
                    src={item.url}
                    alt={`New ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeNewImage(idx)}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white opacity-90 transition hover:bg-red-500"
                    title="Remove image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                  {existingImages.length === 0 && idx === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-[#ffeba7] px-1.5 py-0.5 text-[9px] font-bold text-[#1f2029]">
                      Cover
                    </span>
                  )}
                </div>
              ))}

              {totalPreviewCount < 10 && (
                <label className="flex h-20 cursor-pointer flex-col items-center justify-center gap-1 rounded border border-dashed border-[#5e6681] bg-[#1f2029] text-[#9ca3af] transition hover:border-[#ffeba7] hover:text-[#ffeba7]">
                  <ImagePlus className="h-5 w-5" />
                  <span className="text-[10px] font-medium">Add images</span>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImagesChange}
                    className="hidden"
                  />
                </label>
              )}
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
              onClick={closeModal}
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
