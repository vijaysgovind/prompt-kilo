import React, { useState } from 'react'

const empty = { title: '', description: '', priority: 'Medium', due_date: '' }

export default function TodoForm({ onSubmit }) {
  const [form, setForm] = useState(empty)
  const [busy, setBusy] = useState(false)

  function setField(k, v) { setForm(prev => ({ ...prev, [k]: v })) }

  async function submit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    setBusy(true)
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        priority: form.priority,
        due_date: form.due_date || null,
      }
      await onSubmit(payload)
      setForm(empty)
    } finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div>
        <label className="label">Title</label>
        <input className="input" value={form.title} onChange={e => setField('title', e.target.value)} placeholder="What needs to be done?" required maxLength={200} />
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input" rows={3} value={form.description} onChange={e => setField('description', e.target.value)} placeholder="Optional details" maxLength={2000} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="label">Priority</label>
          <select className="select" value={form.priority} onChange={e => setField('priority', e.target.value)}>
            <option>High</option><option>Medium</option><option>Low</option>
          </select>
        </div>
        <div>
          <label className="label">Due date</label>
          <input type="date" className="input" value={form.due_date} onChange={e => setField('due_date', e.target.value)} />
        </div>
        <div className="flex items-end">
          <button className="btn w-full" type="submit" disabled={busy}>Add</button>
        </div>
      </div>
    </form>
  )
}
