import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { mockAllSkills } from '../data/mockData'

export default function BrowseSkills() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const categories = ['All', ...new Set(mockAllSkills.map((s) => s.category))]

  const filtered = mockAllSkills.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) &&
      (category === 'All' || s.category === category)
  )

  return (
    <DashboardLayout>
      <h4 className="mb-3">Browse Skills</h4>

      <div className="row g-2 mb-4">
        <div className="col-md-8">
          <input
            className="form-control"
            placeholder="Search skills..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="row g-3">
        {filtered.map((skill) => (
          <div className="col-md-4" key={skill.id}>
            <div className="card stat-card p-3">
              <h6>{skill.name}</h6>
              <div className="text-muted small mb-2">{skill.category}</div>
              <div className="small">Taught by {skill.taughtBy} students</div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-muted">No skills found.</p>}
      </div>
    </DashboardLayout>
  )
}
