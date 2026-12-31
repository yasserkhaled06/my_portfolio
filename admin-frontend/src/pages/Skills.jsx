import { useEffect, useState } from 'react'
import { Loader2, Pencil, Plus, Trash2, Wrench } from 'lucide-react'
import api from '../services/api'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Toast from '../components/Toast'

const initialForm = {
  name: '',
  category: 'Backend',
  proficiency: 80,
}

const suggestedCategories = ['Frontend', 'Backend', 'Database', 'DevOps', 'Tools', 'Other']

const inputCls =
  'w-full rounded bg-[#1f2029] px-3.5 py-2.5 text-sm text-[#d3d3d3] placeholder:text-[#7e808c] focus:outline-none focus:ring-1 focus:ring-[#ffeba7]/60'

export default function Skills() {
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
      const { data } = await api.get('/skills')
      setItems(data.data || [])
    } catch {
      setToast({ type: 'error', message: 'Failed to load skills.' })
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
      name: item.name || '',
      category: item.category || '',
      proficiency: item.proficiency ?? 0,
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
        name: form.name,
        category: form.category,
        proficiency:
          form.proficiency === '' || form.proficiency === null
            ? null
            : Number(form.proficiency),
      }

      if (editing) {
        await api.put(`/skills/${editing.id}`, payload)
        setToast({ type: 'success', message: 'Skill updated successfully.' })
      } else {
        await api.post('/skills', payload)
        setToast({ type: 'success', message: 'Skill created successfully.' })
      }

      setModalOpen(false)
      await fetchItems()
    } catch (err) {
      const errors = err.response?.data?.errors
      const firstError = errors
        ? Object.values(errors).flat()[0]
        : err.response?.data?.message || 'Failed to save skill.'
      setFormError(firstError)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await api.delete(`/skills/${deleteTarget.id}`)
      setDeleteTarget(null)
      setToast({ type: 'success', message: 'Skill deleted successfully.' })
      await fetchItems()
    } catch {
      setToast({ type: 'error', message: 'Failed to delete skill.' })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#f5f5f5]">Skills</h2>
          <p className="mt-1 text-sm text-[#9ca3af]">
            Manage your technical skills grouped by category.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded bg-[#ffeba7] px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-[#5e6681] shadow-[0_8px_24px_0_rgb(255_235_167_/_20%)] transition-all duration-300 hover:bg-[#5e6681] hover:text-[#ffeba7]"
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-[#9ca3af]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#ffeba7]" />
          Loading skills...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#353746] bg-[#2a2b38] py-16 text-center">
          <Wrench className="mx-auto h-10 w-10 text-[#5e6681]" />
          <p className="mt-3 text-sm font-medium text-[#f5f5f5]">No skills yet</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#353746] bg-[#2a2b38] shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#353746] bg-[#1f2029]/60 text-xs font-semibold uppercase tracking-wide text-[#9ca3af]">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Proficiency</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#353746]/70">
                {items.map((item) => (
                  <tr key={item.id} className="transition hover:bg-[#1f2029]/40">
                    <td className="px-5 py-4 font-medium text-[#f5f5f5]">{item.name}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded bg-[#1f2029] px-2.5 py-0.5 text-xs font-medium text-[#ffeba7]">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex max-w-xs items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#1f2029]">
                          <div
                            className="h-full rounded-full bg-[#ffeba7]"
                            style={{ width: `${item.proficiency ?? 0}%` }}
                          />
                        </div>
                        <span className="w-10 text-xs font-medium text-[#d3d3d3]">
                          {item.proficiency ?? 0}%
                        </span>
                      </div>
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
        title={editing ? 'Edit Skill' : 'Add Skill'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded bg-red-500/15 px-4 py-2.5 text-sm text-red-300 ring-1 ring-red-500/30">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Skill Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Laravel, React, Docker"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              Category *
            </label>
            <input
              type="text"
              required
              list="skill-categories"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputCls}
            />
            <datalist id="skill-categories">
              {suggestedCategories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-medium uppercase tracking-wide text-[#d3d3d3]">
              <span>Proficiency (0–100)</span>
              <span className="font-bold text-[#ffeba7]">{form.proficiency}%</span>
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                value={form.proficiency}
                onChange={(e) => setForm({ ...form, proficiency: Number(e.target.value) })}
                className="flex-1 accent-[#ffeba7]"
              />
              <input
                type="number"
                min="0"
                max="100"
                value={form.proficiency}
                onChange={(e) => setForm({ ...form, proficiency: e.target.value })}
                className="w-20 rounded bg-[#1f2029] px-3 py-1.5 text-center text-sm text-[#d3d3d3] focus:outline-none focus:ring-1 focus:ring-[#ffeba7]/60"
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
              {editing ? 'Update Skill' : 'Create Skill'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Skill"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
