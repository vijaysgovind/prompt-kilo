import React from 'react'

export default function Filters({ filters, onChange }) {
  function setField(k, v) { onChange({ ...filters, [k]: v }) }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label className="label">Search</label>
        <input className="input" value={filters.q} onChange={e => setField('q', e.target.value)} placeholder="Title or description" />
      </div>
      <div>
        <label className="label">Priority</label>
        <select className="select" value={filters.priority} onChange={e => setField('priority', e.target.value)}>
          <option value="">All</option><option>High</option><option>Medium</option><option>Low</option>
        </select>
      </div>
      <div>
        <label className="label">Completion</label>
        <select className="select" value={filters.completed} onChange={e => setField('completed', e.target.value)}>
          <option value="all">All</option><option value="false">Incomplete</option><option value="true">Completed</option>
        </select>
      </div>
    </div>
  )
}
