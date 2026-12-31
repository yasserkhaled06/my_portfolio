import { useEffect, useState } from 'react'
import { Briefcase, Loader2, Pencil, Plus, Trash2 } from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Toast from '../components/Toast'

const initialForm = {
  company: '',
  position: '',
  description: '',
  start_date: '',
  end_date: '',
  is_current: false,
}

const inputCls =
  'w-full rounded bg-[#1f2029] px-3.5 py-2.5 text-sm text-[#d3d3d3] placeholder:text-[#7e808c] focus:outline-none focus:ring-1 focus:ring-[#ffeba7]/60 disabled:opacity-40'

export default function Experiences() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState(null)

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/experiences')
      setItems(data.data || [])
    } catch {
      setToast({ type: 'error', message: 'Failed to load experiences.' })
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
    setFormError('')
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setForm({
      company: item.company || '',
      position: item.position || '',
      description: item.description || '',
      start_date: item.start_date || '',
      end_date: item.end_date || '',
      is_current: Boolean(item.is_current),
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)

    try {
      const payload = {
        ...form,
        end_date: form.is_current ? null : form.end_date || null,
      }

      if (editing) {
        await api.put(`/experiences/${editing.id}`, payload)
        setToast({ type: 'success', message: 'Experience updated successfully.' })
      } else {
        await api.post('/experiences', payload)
        setToast({ type: 'success', message: 'Experience created successfully.' })
      }

      setModalOpen(false)
      await fetchItems()
    } catch (err) {
      const errors = err.response?.data?.errors
      const firstError = errors
        ? Object.values(errors).flat()[0]
        : err.response?.data?.message || 'Failed to save experience.'
      setFormError(firstError)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/experiences/${deleteTarget.id}`)
      setDeleteTarget(null)
      setToast({ type: 'success', message: 'Experience deleted successfully.' })
      await fetchItems()
    } catch {
      setToast({ type: 'error', message: 'Failed to delete experience.' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#f5f5f5]">Experiences</h2>
          <p className="mt-1 text-sm text-[#9ca3af]">
            Manage your professional work history and roles.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded bg-[#ffeba7] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#5e6681] shadow-[0_8px_24px_0_rgb(255_235_167_/_20%)] transition-all duration-300 hover:bg-[#5e6681] hover:text-[#ffeba7]"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#9ca3af]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#ffeba7]" />
          Loading experiences...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#353746] bg-[#2a2b38] py-16 text-center">
          <Briefcase className="mx-auto h-10 w-10 text-[#5e6681]" />
          <p className="mt-3 text-sm font-medium text-[#f5f5f5]">No experiences yet</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#353746] bg-[#2a2b38] shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#353746] bg-[#1f2029]/60 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
                <tr>
                  <th className="px-5 py-3.5">Position</th>
                  <th className="px-5 py-3.5">Company</th>
                  <th className="px-5 py-3.5">Period</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#353746]/70">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-[#1f2029]/40">
                    <td className="px-5 py-4 font-medium text-[#f5f5f5]">
                      {item.position}
                    </td>
                    <td className="px-5 py-4 text-[#d3d3d3]">{item.company}</td>
                    <td className="px-5 py-4 text-[#9ca3af]">
                      {item.start_date} — {item.is_current ? 'Present' : item.end_date || 'N/A'}
                    </td>
                    <td className="px-5 py-4">
                      {item.is_current ? (
                        <span className="inline-flex rounded-full bg-[#ffeba7]/15 px-2.5 py-0.5 text-xs font-medium text-[#ffeba7]">
                          Current
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-[#1f2029] px-2.5 py-0.5 text-xs font-medium text-[#9ca3af]">
                          Past
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Experience' : 'Add Experience'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded bg-red-500/15 px-4 py-2.5 text-sm text-red-300 ring-1 ring-red-500/30">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Company *
              </label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Position *
              </label>
              <input
                type="text"
                required
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className={inputCls}
              />
            </div>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
                End Date
              </label>
              <input
                type="date"
                disabled={form.is_current}
                value={form.is_current ? '' : form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.is_current}
              onChange={(e) =>
                setForm({
                  ...form,
                  is_current: e.target.checked,
                  end_date: e.target.checked ? '' : form.end_date,
                })
              }
              className="h-4 w-4 rounded accent-[#ffeba7]"
            />
            <span className="text-sm font-medium text-[#d3d3d3]">
              I currently work here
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
              {editing ? 'Update Experience' : 'Create Experience'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Experience"
        message={`Are you sure you want to delete "${deleteTarget?.position}" at "${deleteTarget?.company}"?`}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
