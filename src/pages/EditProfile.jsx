import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import { mockUser } from '../data/mockData'
import { getDisplayName } from '../utils/authUser'

export default function EditProfile() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: getDisplayName(),
    branch: mockUser.branch,
    semester: mockUser.semester,
    aboutMe: mockUser.aboutMe
  })
  const [picturePreview, setPicturePreview] = useState(mockUser.profilePicture)
  const [teachSkills, setTeachSkills] = useState(mockUser.teachSkills)
  const [learnSkills, setLearnSkills] = useState(mockUser.learnSkills)
  const [newTeachSkill, setNewTeachSkill] = useState('')
  const [newLearnSkill, setNewLearnSkill] = useState('')
  const [saved, setSaved] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handlePictureChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setPicturePreview(URL.createObjectURL(file))
      // TODO: upload the actual file to Cloudinary once backend is ready
    }
  }

  const addTeachSkill = () => {
    if (!newTeachSkill.trim()) return
    setTeachSkills([
      ...teachSkills,
      { id: Date.now(), name: newTeachSkill.trim(), level: 'Beginner' }
    ])
    setNewTeachSkill('')
  }

  const addLearnSkill = () => {
    if (!newLearnSkill.trim()) return
    setLearnSkills([
      ...learnSkills,
      { id: Date.now(), name: newLearnSkill.trim(), level: 'Beginner' }
    ])
    setNewLearnSkill('')
  }

  const removeTeachSkill = (id) => {
    setTeachSkills(teachSkills.filter((s) => s.id !== id))
  }

  const removeLearnSkill = (id) => {
    setLearnSkills(learnSkills.filter((s) => s.id !== id))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: send form, picture, teachSkills, learnSkills to the backend
    localStorage.setItem('loggedInName', form.name)
    setSaved(true)
    setTimeout(() => navigate('/profile'), 700)
  }

  return (
    <DashboardLayout>
      <h4 className="mb-4">Edit Profile</h4>

      {saved && <div className="alert alert-success">Profile saved.</div>}

      <form onSubmit={handleSubmit}>
        <div className="card stat-card p-4 mb-3">
          <div className="d-flex align-items-center gap-3 mb-3">
            <img
              src={picturePreview}
              alt="profile"
              width="80"
              height="80"
              className="rounded-circle"
            />
            <div>
              <label className="form-label d-block">Profile Picture</label>
              <input type="file" accept="image/*" onChange={handlePictureChange} />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              name="name"
              className="form-control"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Branch</label>
              <input
                name="branch"
                className="form-control"
                value={form.branch}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">Semester</label>
              <input
                type="number"
                name="semester"
                className="form-control"
                value={form.semester}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="mb-0">
            <label className="form-label">About Me</label>
            <textarea
              name="aboutMe"
              className="form-control"
              rows="3"
              value={form.aboutMe}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="row g-3 mb-3">
          <div className="col-md-6">
            <div className="card stat-card p-3 h-100">
              <h6 className="mb-3">Skills I Can Teach</h6>
              {teachSkills.map((skill) => (
                <div key={skill.id} className="d-flex justify-content-between align-items-center mb-2">
                  <span>{skill.name} <span className="text-muted small">({skill.level})</span></span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeTeachSkill(skill.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="d-flex gap-2 mt-2">
                <input
                  className="form-control form-control-sm"
                  placeholder="Add a skill you can teach"
                  value={newTeachSkill}
                  onChange={(e) => setNewTeachSkill(e.target.value)}
                />
                <button type="button" className="btn btn-sm btn-primary" onClick={addTeachSkill}>
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card stat-card p-3 h-100">
              <h6 className="mb-3">Skills I Want to Learn</h6>
              {learnSkills.map((skill) => (
                <div key={skill.id} className="d-flex justify-content-between align-items-center mb-2">
                  <span>{skill.name} <span className="text-muted small">({skill.level})</span></span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeLearnSkill(skill.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="d-flex gap-2 mt-2">
                <input
                  className="form-control form-control-sm"
                  placeholder="Add a skill you want to learn"
                  value={newLearnSkill}
                  onChange={(e) => setNewLearnSkill(e.target.value)}
                />
                <button type="button" className="btn btn-sm btn-primary" onClick={addLearnSkill}>
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary">
          Save Changes
        </button>
      </form>
    </DashboardLayout>
  )
}
