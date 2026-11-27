import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import InputField from '../components/InputField'
import { ConfirmModal } from '../components/Modal'
import PageState from '../components/PageState'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import useForm from '../hooks/useForm'
import { fetchMySkills } from '../services/mockService'
import { compose, required, minLength, maxLength, notIn, pattern } from '../utils/validators'

const LEVELS = ['Beginner', 'Intermediate', 'Advanced']

export default function MySkills() {
  const { data, loading, error, reload } = useAsync(fetchMySkills)

  return (
    <DashboardLayout>
      <h4 className="mb-4">My Skills</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading your skills...">
        {data && <SkillsManager initialSkills={data} />}
      </PageState>
    </DashboardLayout>
  )
}

function SkillsManager({ initialSkills }) {
  const toast = useToast()
  const [skills, setSkills] = useState(initialSkills)
  const [editingId, setEditingId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  // Rebuilt each render so the duplicate check always sees the latest list.
  const otherNames = skills.filter((s) => s.id !== editingId).map((s) => s.name)
  const schema = {
    name: compose(
      required('Skill name'),
      minLength(2, 'Skill name'),
      maxLength(40, 'Skill name'),
      pattern(/^[\w .+#&/-]+$/, 'Skill name has invalid characters'),
      notIn(otherNames, 'You already added this skill')
    ),
    level: required('Level')
  }

  const { values, errors, handleChange, handleBlur, handleSubmit, reset } = useForm(
    { name: '', level: 'Beginner' },
    schema
  )

  const onValid = ({ name, level }) => {
    const clean = name.trim()
    if (editingId) {
      setSkills(skills.map((s) => (s.id === editingId ? { ...s, name: clean, level } : s)))
      toast.success(`"${clean}" updated`)
      setEditingId(null)
    } else {
      setSkills([...skills, { id: Date.now(), name: clean, level }])
      toast.success(`"${clean}" added to your skills`)
    }
    reset()
  }

  const startEdit = (skill) => {
    setEditingId(skill.id)
    reset({ name: skill.name, level: skill.level })
  }

  const cancelEdit = () => {
    setEditingId(null)
    reset()
  }

  const confirmDelete = () => {
    setSkills(skills.filter((s) => s.id !== toDelete.id))
    if (editingId === toDelete.id) cancelEdit()
    toast.success(`"${toDelete.name}" deleted`)
    setToDelete(null)
  }

  return (
    <>
      <div className="card stat-card p-3 mb-4">
        <h6 className="mb-3">{editingId ? 'Edit Skill' : 'Add a Skill'}</h6>
        <form className="row g-2 align-items-start" onSubmit={handleSubmit(onValid)} noValidate>
          <div className="col-md-5">
            <InputField
              label="Skill Name"
              name="name"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.name}
              className="mb-0"
            />
          </div>
          <div className="col-md-4">
            <InputField
              as="select"
              label="Level"
              name="level"
              value={values.level}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.level}
              className="mb-0"
            >
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </InputField>
          </div>
          <div className="col-md-3 d-flex gap-2" style={{ marginTop: '2rem' }}>
            <button type="submit" className="btn btn-primary flex-grow-1">
              {editingId ? 'Save' : 'Add Skill'}
            </button>
            {editingId && (
              <button type="button" className="btn btn-outline-secondary" onClick={cancelEdit}>
                Cancel
              </button>
            )}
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
              <button className="btn btn-sm btn-outline-secondary" onClick={() => startEdit(skill)}>
                Edit
              </button>
              <button className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(skill)}>
                Delete
              </button>
            </div>
          </div>
        ))}
        {skills.length === 0 && <p className="text-muted mb-0">No skills added yet.</p>}
      </div>

      <ConfirmModal
        show={Boolean(toDelete)}
        title="Delete skill?"
        message={toDelete ? `Are you sure you want to delete "${toDelete.name}"? This cannot be undone.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
