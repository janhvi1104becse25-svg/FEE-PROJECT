import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import InputField from '../components/InputField'
import { ConfirmModal } from '../components/Modal'
import PageState from '../components/PageState'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import useForm from '../hooks/useForm'
import { fetchEditProfile, simulate } from '../services/mockService'
import { getDisplayName } from '../utils/authUser'
import {
  compose,
  required,
  minLength,
  maxLength,
  pattern,
  numberBetween,
  notIn
} from '../utils/validators'

const schema = {
  name: compose(
    required('Name'),
    minLength(2, 'Name'),
    maxLength(50, 'Name'),
    pattern(/^[A-Za-z][A-Za-z .'-]*$/, 'Name can only contain letters and spaces')
  ),
  branch: compose(required('Branch'), minLength(2, 'Branch'), maxLength(60, 'Branch')),
  semester: compose(required('Semester'), numberBetween(1, 8, 'Semester')),
  aboutMe: maxLength(300, 'About me')
}

export default function EditProfile() {
  const { data, loading, error, reload } = useAsync(fetchEditProfile)

  return (
    <DashboardLayout>
      <h4 className="mb-4">Edit Profile</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading your profile...">
        {data && <EditProfileForm user={data} />}
      </PageState>
    </DashboardLayout>
  )
}

// Validates a skill name typed into the "add skill" boxes.
const skillRule = (existing) =>
  compose(
    required('Skill name'),
    minLength(2, 'Skill name'),
    maxLength(40, 'Skill name'),
    notIn(existing.map((s) => s.name), 'This skill is already in the list')
  )

function EditProfileForm({ user }) {
  const navigate = useNavigate()
  const toast = useToast()

  const { values, errors, handleChange, handleBlur, handleSubmit } = useForm(
    {
      name: getDisplayName(),
      branch: user.branch,
      semester: String(user.semester),
      aboutMe: user.aboutMe
    },
    schema
  )

  const [picturePreview, setPicturePreview] = useState(user.profilePicture)
  const [teachSkills, setTeachSkills] = useState(user.teachSkills)
  const [learnSkills, setLearnSkills] = useState(user.learnSkills)
  const [newTeachSkill, setNewTeachSkill] = useState('')
  const [newLearnSkill, setNewLearnSkill] = useState('')
  const [teachError, setTeachError] = useState('')
  const [learnError, setLearnError] = useState('')
  const [removing, setRemoving] = useState(null) // { list: 'teach' | 'learn', skill }
  const [saving, setSaving] = useState(false)

  const handlePictureChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file (JPG, PNG, ...).')
      e.target.value = ''
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be smaller than 2 MB.')
      e.target.value = ''
      return
    }
    setPicturePreview(URL.createObjectURL(file))
    // TODO: upload the actual file to Cloudinary once backend is ready
  }

  const addSkill = (list) => {
    const isTeach = list === 'teach'
    const name = isTeach ? newTeachSkill : newLearnSkill
    const current = isTeach ? teachSkills : learnSkills
    const err = skillRule(current)(name)
    if (err) {
      isTeach ? setTeachError(err) : setLearnError(err)
      return
    }
    const skill = { id: Date.now(), name: name.trim(), level: 'Beginner' }
    if (isTeach) {
      setTeachSkills([...teachSkills, skill])
      setNewTeachSkill('')
      setTeachError('')
    } else {
      setLearnSkills([...learnSkills, skill])
      setNewLearnSkill('')
      setLearnError('')
    }
    toast.success(`"${skill.name}" added`)
  }

  const confirmRemove = () => {
    const { list, skill } = removing
    if (list === 'teach') setTeachSkills(teachSkills.filter((s) => s.id !== skill.id))
    else setLearnSkills(learnSkills.filter((s) => s.id !== skill.id))
    toast.success(`"${skill.name}" removed`)
    setRemoving(null)
  }

  const onValid = async (form) => {
    setSaving(true)
    try {
      // TODO: send form, picture, teachSkills, learnSkills to the backend
      await simulate(() => localStorage.setItem('loggedInName', form.name.trim()), 700)
      toast.success('Profile saved successfully')
      navigate('/profile')
    } catch (err) {
      toast.error(err.message)
      setSaving(false)
    }
  }

  const renderSkillBox = (title, list, items, value, setValue, err, setErr, placeholder) => (
    <div className="col-md-6">
      <div className="card stat-card p-3 h-100">
        <h6 className="mb-3">{title}</h6>
        {items.map((skill) => (
          <div key={skill.id} className="d-flex justify-content-between align-items-center mb-2">
            <span>
              {skill.name} <span className="text-muted small">({skill.level})</span>
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => setRemoving({ list, skill })}
            >
              Remove
            </button>
          </div>
        ))}
        {items.length === 0 && <p className="text-muted small">Nothing added yet.</p>}
        <div className="d-flex gap-2 mt-2 align-items-start">
          <div className="flex-grow-1">
            <InputField
              small
              name={`${list}Skill`}
              placeholder={placeholder}
              value={value}
              onChange={(e) => {
                setValue(e.target.value)
                if (err) setErr('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addSkill(list)
                }
              }}
              error={err}
              className="mb-0"
            />
          </div>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => addSkill(list)}>
            Add
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <form onSubmit={handleSubmit(onValid)} noValidate>
        <div className="card stat-card p-4 mb-3">
          <div className="d-flex align-items-center gap-3 mb-3">
            <img src={picturePreview} alt="profile" width="80" height="80" className="rounded-circle" />
            <div>
              <label className="form-label d-block">Profile Picture</label>
              <input type="file" accept="image/*" onChange={handlePictureChange} />
              <div className="form-text">JPG or PNG, up to 2 MB.</div>
            </div>
          </div>

          <InputField
            label="Name"
            name="name"
            value={values.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.name}
          />

          <div className="row">
            <div className="col-md-6">
              <InputField
                label="Branch"
                name="branch"
                value={values.branch}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.branch}
              />
            </div>
            <div className="col-md-6">
              <InputField
                label="Semester"
                type="number"
                name="semester"
                value={values.semester}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.semester}
              />
            </div>
          </div>

          <InputField
            as="textarea"
            rows="3"
            label="About Me"
            name="aboutMe"
            value={values.aboutMe}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.aboutMe}
            helpText={`${values.aboutMe.length}/300 characters`}
            className="mb-0"
          />
        </div>

        <div className="row g-3 mb-3">
          {renderSkillBox(
            'Skills I Can Teach',
            'teach',
            teachSkills,
            newTeachSkill,
            setNewTeachSkill,
            teachError,
            setTeachError,
            'Add a skill you can teach'
          )}
          {renderSkillBox(
            'Skills I Want to Learn',
            'learn',
            learnSkills,
            newLearnSkill,
            setNewLearnSkill,
            learnError,
            setLearnError,
            'Add a skill you want to learn'
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <ConfirmModal
        show={Boolean(removing)}
        title="Remove skill?"
        message={removing ? `Remove "${removing.skill.name}" from your list?` : ''}
        confirmLabel="Remove"
        onConfirm={confirmRemove}
        onCancel={() => setRemoving(null)}
      />
    </>
  )
}
