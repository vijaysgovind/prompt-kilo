import React, { useState } from 'react'

export default function TodoItem({ item, onToggleComplete, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({
    title: item.title,
    description: item.description || '',
    priority: item.priority,
    due_date: item.due_date || '',
  })

  function setField(k, v) { setDraft(prev => ({ ...prev, [k]: v })) }

  async function save() {
    const patch = {
      title: draft.title.trim(),
      description: draft.description || null,
      priority: draft.priority,
      due_date: draft.due_date || null,
    }
    await onUpdate(item.id, patch)
    setEditing(false)
  }

  function cancel() {
    setEditing(false)
    setDraft({
      title: item.title,
      description: item.description || '',
      priority: item.priority,
      due_date: item.due_date || '',
    })
  }

  return (
    <li className="card">
      {!editing ? (
        <div className="grid gap-2">
          <div className="flex items-start gap-3">
            <input id={`cb-${item.id}`} type="checkbox" checked={item.completed} onChange={() => onToggleComplete(item)} className="mt-1" />
            <div className={`flex-1 ${item.completed ? 'line-through opacity-60' : ''}`}>
              <div className="font-medium">{item.title}</div>
              {item.description && <div className="text-sm text-gray-600 dark:text-gray-400">{item.description}</div>}
              <div className="mt-1 text-xs text-gray-500">
                <span className="mr-2">Priority: {item.priority}</span>
                {item.due_date && <span>Due: {item.due_date}</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-secondary" onClick={() => setEditing(true)}>Edit</button>
              <button className="btn-secondary" onClick={() => onDelete(item.id)}>Delete</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          <div>
            <label className="label">Title</label>
            <input className="input" value={draft.title} onChange={e => setField('title', e.target.value)} maxLength={200} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={3} value={draft.description} onChange={e => setField('description', e.target.value)} maxLength={2000} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="label">Priority</label>
              <select className="select" value={draft.priority} onChange={e => setField('priority', e.target.value)}>
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input" value={draft.due_date} onChange={e => setField('due_date', e.target.value)} />
            </div>
            <div className="flex items-end gap-2">
              <button className="btn" onClick={save}>Save</button>
              <button className="btn-secondary" onClick={cancel}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </li>
  )
}
