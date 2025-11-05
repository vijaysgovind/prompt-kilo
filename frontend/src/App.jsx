import React, { useEffect, useMemo, useState } from 'react'
import { listTodos, createTodo, updateTodo, deleteTodo } from './lib/api.js'
import TodoList from './components/TodoList.jsx'
import TodoForm from './components/TodoForm.jsx'
import Filters from './components/Filters.jsx'
import './index.css'

export default function App() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState({ q: '', priority: '', completed: 'all' })

  const effectiveFilters = useMemo(() => {
    const f = {}
    if (filters.q) f.q = filters.q
    if (filters.priority) f.priority = filters.priority
    if (filters.completed !== 'all') f.completed = filters.completed === 'true'
    return f
  }, [filters])

  async function refresh() {
    setLoading(true)
    setError(null)
    try {
      const data = await listTodos(effectiveFilters)
      setItems(data.items || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [JSON.stringify(effectiveFilters)])

  async function handleCreate(payload) { await createTodo(payload); await refresh() }
  async function handleToggleComplete(item) { await updateTodo(item.id, { completed: !item.completed }); await refresh() }
  async function handleUpdate(itemId, patch) { await updateTodo(itemId, patch); await refresh() }
  async function handleDelete(itemId) { await deleteTodo(itemId); await refresh() }

  return (
    <div className="container py-6">
      <h1 className="text-2xl font-bold mb-4">gyoza — TODOs</h1>

      <div className="grid gap-4 mb-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-3">Add TODO</h2>
          <TodoForm onSubmit={handleCreate} />
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-3">Filters</h2>
          <Filters filters={filters} onChange={setFilters} />
        </div>
      </div>

      {loading && <div className="text-sm text-gray-500">Loading…</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}

      <TodoList items={items} onToggleComplete={handleToggleComplete} onUpdate={handleUpdate} onDelete={handleDelete} />
    </div>
  )
}
