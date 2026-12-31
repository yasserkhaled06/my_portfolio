import { useEffect, useState } from 'react'
import {
  Award,
  ExternalLink,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Toast from '../components/Toast'

const initialForm = {
  name: '',
  issuing_organization: '',
  issue_date: '',
  credential_url: '',
  image: null,
}

const inputCls =
  'w-full rounded bg-[#1f2029] px-3.5 py-2.5 text-sm text-[#d3d3d3] placeholder:text-[#7e808c] focus:outline-none focus:ring-1 focus:ring-[#ffeba7]/60'

export default function Certifications() {
  const [items, setItems] = useState([])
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

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/certifications')
      setItems(data.data || [])
    } catch {
      setToast({ type: 'error', message: 'Failed to load certifications.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  }, [])

  const openCreate = () => {
    setEditing(null)
    setForm(initialForm)
    setPreview(null)
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name || '',
      issuing_organization: item.issuing_organization || '',
      issue_date: item.issue_date || '',
      credential_url: item.credential_url || '',
      image: null,
    })
    setPreview(item.image_path || null)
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
      const payload = new FormData()
      payload.append('name', form.name)
      payload.append('issuing_organization', form.issuing_organization)
      payload.append('issue_date', form.issue_date)
      payload.append('credential_url', form.credential_url || '')
      if (form.image) {
        payload.append('image', form.image)
      }

      if (editing) {
        payload.append('_method', 'PUT')
        await api.post(`/certifications/${editing.id}`, payload)
        setToast({ type: 'success', message: 'Certification updated successfully.' })
      } else {
        await api.post('/certifications', payload)
        setToast({ type: 'success', message: 'Certification created successfully.' })
      }

      setModalOpen(false)
      await fetchItems()
    } catch (err) {
      const errors = err.response?.data?.errors
      const firstError = errors
        ? Object.values(errors).flat()[0]
        : err.response?.data?.message || 'Failed to save certification.'
      setFormError(firstError)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/certifications/${deleteTarget.id}`)
      setDeleteTarget(null)
      setToast({ type: 'success', message: 'Certification deleted successfully.' })
      await fetchItems()
    } catch {
      setToast({ type: 'error', message: 'Failed to delete certification.' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#f5f5f5]">Certifications</h2>
          <p className="mt-1 text-sm text-[#9ca3af]">
            Manage your certificates, badges, and credential links.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded bg-[#ffeba7] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#5e6681] shadow-[0_8px_24px_0_rgb(255_235_167_/_20%)] transition-all duration-300 hover:bg-[#5e6681] hover:text-[#ffeba7]"
        >
          <Plus className="h-4 w-4" />
          Add Certification
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#9ca3af]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#ffeba7]" />
          Loading certifications...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#353746] bg-[#2a2b38] py-16 text-center">
          <Award className="mx-auto h-10 w-10 text-[#5e6681]" />
          <p className="mt-3 text-sm font-medium text-[#f5f5f5]">No certifications yet</p>
          <p className="mt-1 text-xs text-[#9ca3af]">
            Click &ldquo;Add Certification&rdquo; to add your first certificate.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#353746] bg-[#2a2b38] shadow-lg transition hover:border-[#ffeba7]/40"
            >
              <div className="h-40 bg-[#1f2029]">
                {item.image_path ? (
                  <img
                    src={item.image_path}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#5e6681]">
                    <Award className="h-10 w-10" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-semibold text-[#f5f5f5]">{item.name}</h3>
                <p className="mt-1 text-sm font-medium text-[#ffeba7]">
                  {item.issuing_organization}
                </p>
                <p className="mt-1 text-xs text-[#9ca3af]">Issued: {item.issue_date}</p>

                <div className="mt-auto flex items-center justify-between border-t border-[#353746] pt-4 mt-4">
                  <div>
                    {item.credential_url && (
                      <a
                        href={item.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#ffeba7] transition hover:text-[#f5f5f5]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View Credential
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="rounded-lg p-1.5 text-[#9ca3af] transition hover:bg-[#1f2029] hover:text-[#ffeba7]"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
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
        title={editing ? 'Edit Certification' : 'Add Certification'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded bg-red-500/15 px-4 py-2.5 text-sm text-red-300 ring-1 ring-red-500/30">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Issuing Organization *
              </label>
              <input
                type="text"
                required
                value={form.issuing_organization}
                onChange={(e) =>
                  setForm({ ...form, issuing_organization: e.target.value })
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Issue Date *
              </label>
              <input
                type="date"
                required
                value={form.issue_date}
                onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Credential URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={form.credential_url}
              onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Certificate Image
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
              {editing ? 'Update Certification' : 'Create Certification'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Certification"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
