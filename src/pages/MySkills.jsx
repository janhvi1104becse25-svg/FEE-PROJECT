import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { mockUser } from '../data/mockData'

export default function MySkills() {
  const [skills, setSkills] = useState(mockUser.teachSkills)
  const [name, setName] = useState('')
  const [level, setLevel] = useState('Beginner')
  const [editingId, setEditingId] = useState(null)

  const addSkill = (e) => {
    e.preventDefault()
    if (!name.trim()) return

    if (editingId) {
      setSkills(
        skills.map((s) => (s.id === editingId ? { ...s, name, level } : s))
      )
      setEditingId(null)
    } else {
      setSkills([...skills, { id: Date.now(), name: name.trim(), level }])
    }
    setName('')
    setLevel('Beginner')
  }

  const startEdit = (skill) => {
    setEditingId(skill.id)
    setName(skill.name)
    setLevel(skill.level)
  }

  const removeSkill = (id) => {
    setSkills(skills.filter((s) => s.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setName('')
    }
  }

  return (
    <DashboardLayout>
      <h4 className="mb-4">My Skills</h4>

      <div className="card stat-card p-3 mb-4">
        <h6 className="mb-3">{editingId ? 'Edit Skill' : 'Add a Skill'}</h6>
        <form className="row g-2 align-items-end" onSubmit={addSkill}>
          <div className="col-md-5">
            <label className="form-label">Skill Name</label>
            <input
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Level</label>
            <select
              className="form-select"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn btn-primary w-100">
              {editingId ? 'Save' : 'Add Skill'}
            </button>
          </div>
        </form>
      </div>

      <div className="card stat-card p-3">
        <h6 className="mb-3">View My Skills</h6>
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="d-flex justify-content-between align-items-center border-bottom py-2"
          >
            <div>
              {skill.name} <span className="badge bg-primary ms-2">{skill.level}</span>
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => startEdit(skill)}
              >
                Edit
              </button>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={() => removeSkill(skill.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {skills.length === 0 && <p className="text-muted mb-0">No skills added yet.</p>}
      </div>
    </DashboardLayout>
  )
}
