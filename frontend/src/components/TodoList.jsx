import React from 'react'
import TodoItem from './TodoItem.jsx'

export default function TodoList({ items, onToggleComplete, onUpdate, onDelete }) {
  if (!items.length) return <div className="text-sm text-gray-500">No TODOs yet. Add your first one above.</div>
  return (
    <ul className="grid gap-3">
      {items.map(it => (
        <TodoItem key={it.id} item={it} onToggleComplete={onToggleComplete} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </ul>
  )
}
