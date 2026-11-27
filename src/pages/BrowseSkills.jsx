import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import InputField from '../components/InputField'
import Modal from '../components/Modal'
import PageState from '../components/PageState'
import Pagination from '../components/Pagination'
import { useToast } from '../components/Toast'
import { SKILL_LEVELS, SKILL_TYPES } from '../data/mockData'
import useAsync from '../hooks/useAsync'
import useDebounce from '../hooks/useDebounce'
import useForm from '../hooks/useForm'
import { fetchBrowseSkills, fetchSuggestions, sendExchangeRequest } from '../services/mockService'
import { compose, required, minLength, maxLength } from '../utils/validators'

const PAGE_SIZE = 6
const SLOTS = ['Weekday evening', 'Weekend morning', 'Weekend evening', 'Flexible']
const NO_SWAP = 'Nothing (just want to learn)'

const SORTS = {
  newest: { label: 'Newest first', fn: (a, b) => new Date(b.createdAt) - new Date(a.createdAt) },
  az: { label: 'A → Z', fn: (a, b) => a.name.localeCompare(b.name) },
  za: { label: 'Z → A', fn: (a, b) => b.name.localeCompare(a.name) }
}

const requestSchema = {
  offerSkill: required('This'),
  preferredSlot: required('Preferred time'),
  message: compose(required('Message'), minLength(10, 'Message'), maxLength(300, 'Message'))
}

const LEVEL_BADGE = { Beginner: 'bg-success', Intermediate: 'bg-warning text-dark', Advanced: 'bg-danger' }

export default function BrowseSkills() {
  const { data, loading, error, reload } = useAsync(fetchBrowseSkills)

  return (
    <DashboardLayout>
      <h4 className="mb-3">Browse Skills</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading skills...">
        {data && <SkillBrowser data={data} />}
      </PageState>
    </DashboardLayout>
  )
}

function SkillBrowser({ data }) {
  const toast = useToast()

  // --- filters / sort / page ---
  const [params] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') || '') // /browse-skills?q=Node.js
  const debouncedSearch = useDebounce(search, 400) // waits 400ms after typing stops

  // Type-ahead suggestions from the Java backend (TreeMap prefix lookup)
  const suggestTerm = useDebounce(search, 200)
  const [suggestions, setSuggestions] = useState([])
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)
  useEffect(() => {
    let active = true
    if (!suggestOpen || suggestTerm.trim().length < 1) {
      setSuggestions([])
      return undefined
    }
    fetchSuggestions(suggestTerm)
      .then((list) => {
        if (!active) return
        setSuggestions(list)
        setActiveIdx(-1)
      })
      .catch(() => active && setSuggestions([]))
    return () => {
      active = false
    }
  }, [suggestTerm, suggestOpen])

  const pickSuggestion = (text) => {
    setSearch(text)
    setSuggestOpen(false)
    setSuggestions([])
  }

  const onSearchKey = (e) => {
    if (!suggestOpen || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault()
      pickSuggestion(suggestions[activeIdx].text)
    } else if (e.key === 'Escape') {
      setSuggestOpen(false)
    }
  }
  const [level, setLevel] = useState('All')
  const [type, setType] = useState('All')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  // --- request exchange ---
  const [requestedIds, setRequestedIds] = useState(data.sent.map((r) => r.skillId))
  const [target, setTarget] = useState(null) // skill the modal is open for
  const [submitting, setSubmitting] = useState(false)

  // any filter change -> back to page 1
  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, level, type, sort])

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()
    return data.skills
      .filter(
        (s) =>
          (!q || `${s.name} ${s.category} ${s.teacher}`.toLowerCase().includes(q)) &&
          (level === 'All' || s.level === level) &&
          (type === 'All' || s.type === type)
      )
      .sort(SORTS[sort].fn)
  }, [data.skills, debouncedSearch, level, type, sort])

  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const hasFilters = search || level !== 'All' || type !== 'All' || sort !== 'newest'
  const searching = search !== debouncedSearch

  const clearFilters = () => {
    setSearch('')
    setLevel('All')
    setType('All')
    setSort('newest')
  }

  const { values, errors, handleChange, handleBlur, handleSubmit, reset } = useForm(
    { offerSkill: '', preferredSlot: '', message: '' },
    requestSchema
  )

  const openRequest = (skill) => {
    reset()
    setTarget(skill)
  }

  const closeRequest = () => {
    if (!submitting) setTarget(null)
  }

  const submitRequest = async (form) => {
    setSubmitting(true)
    try {
      await sendExchangeRequest({
        skillId: target.id,
        skillName: target.name,
        teacherId: target.teacherId,
        teacher: target.teacher,
        offerSkill: form.offerSkill,
        preferredSlot: form.preferredSlot,
        message: form.message.trim()
      })
      setRequestedIds((ids) => [...ids, target.id])
      toast.success(`Request sent to ${target.teacher} for ${target.name}`)
      setTarget(null)
    } catch (err) {
      toast.error(err.message || 'Could not send request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="row g-2 mb-3">
        <div className="col-lg-4 suggest-wrap">
          <input
            className="form-control"
            placeholder="Search skill, category or teacher..."
            aria-label="Search skills"
            role="combobox"
            aria-expanded={suggestOpen && suggestions.length > 0}
            aria-autocomplete="list"
            autoComplete="off"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setSuggestOpen(true)
            }}
            onFocus={() => setSuggestOpen(true)}
            onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
            onKeyDown={onSearchKey}
          />
          {suggestOpen && suggestions.length > 0 && (
            <ul className="suggest-list" role="listbox" aria-label="Suggestions">
              {suggestions.map((sg, i) => (
                <li
                  key={sg.kind + sg.text}
                  role="option"
                  aria-selected={i === activeIdx}
                  className={`suggest-item ${i === activeIdx ? 'active' : ''}`}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    pickSuggestion(sg.text)
                  }}
                >
                  <span>{sg.text}</span>
                  <span className="suggest-kind">{sg.kind}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="col-6 col-lg-2">
          <select
            className="form-select"
            aria-label="Filter by level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="All">All levels</option>
            {SKILL_LEVELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="col-6 col-lg-3">
          <select
            className="form-select"
            aria-label="Filter by skill type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="All">All skill types</option>
            {SKILL_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="col-12 col-lg-3">
          <select
            className="form-select"
            aria-label="Sort skills"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {Object.entries(SORTS).map(([key, { label }]) => (
              <option key={key} value={key}>
                Sort: {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3 small text-muted">
        <span>
          {searching ? 'Searching...' : `${filtered.length} skill${filtered.length === 1 ? '' : 's'} found`}
        </span>
        {hasFilters && (
          <button className="btn btn-link btn-sm p-0" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      <div className="row g-3">
        {pageItems.map((skill) => {
          const isMine = skill.teacherId === 1
          const requested = requestedIds.includes(skill.id)
          return (
            <div className="col-md-6 col-xl-4" key={skill.id}>
              <div className="card stat-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <h6 className="mb-0">{skill.name}</h6>
                  <span className={`badge ${LEVEL_BADGE[skill.level]}`}>{skill.level}</span>
                </div>
                <div className="text-muted small mb-2">
                  {skill.type} · {skill.category}
                </div>
                <p className="small skill-card-desc mb-2">{skill.description}</p>
                <div className="small mb-3">
                  Taught by <strong>{isMine ? 'You' : skill.teacher}</strong>
                </div>
                <div className="mt-auto">
                  {isMine ? (
                    <button className="btn btn-sm btn-outline-secondary w-100" disabled>
                      Your skill
                    </button>
                  ) : requested ? (
                    <Link to="/exchanges" className="btn btn-sm btn-success w-100">
                      ✓ Requested — view
                    </Link>
                  ) : (
                    <button className="btn btn-sm btn-primary w-100" onClick={() => openRequest(skill)}>
                      Request Exchange
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center text-muted py-4">
            <p className="mb-2">No skills match your filters.</p>
            <button className="btn btn-outline-primary btn-sm" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      <Pagination page={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} />

      <Modal
        show={Boolean(target)}
        title={target ? `Request Exchange — ${target.name}` : ''}
        onClose={closeRequest}
        busy={submitting}
        footer={
          <>
            <button type="button" className="btn btn-outline-secondary" onClick={closeRequest} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" form="request-exchange-form" className="btn btn-primary" disabled={submitting}>
              {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {submitting ? 'Sending...' : 'Send Request'}
            </button>
          </>
        }
      >
        {target && (
          <form id="request-exchange-form" onSubmit={handleSubmit(submitRequest)} noValidate>
            <p className="text-muted small">
              Ask <strong>{target.teacher}</strong> to teach you <strong>{target.name}</strong>.
            </p>
            <InputField
              as="select"
              label="What can you offer in return?"
              name="offerSkill"
              value={values.offerSkill}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.offerSkill && 'Please choose what you can offer'}
            >
              <option value="">Select...</option>
              {data.mySkills.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} ({s.level})
                </option>
              ))}
              <option value={NO_SWAP}>{NO_SWAP}</option>
            </InputField>
            <InputField
              as="select"
              label="Preferred time"
              name="preferredSlot"
              value={values.preferredSlot}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.preferredSlot}
            >
              <option value="">Select...</option>
              {SLOTS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </InputField>
            <InputField
              as="textarea"
              rows="3"
              label="Message"
              name="message"
              placeholder="Say hi and tell them what you'd like to learn..."
              value={values.message}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errors.message}
              helpText={`${values.message.length}/300 characters`}
              className="mb-0"
            />
          </form>
        )}
      </Modal>
    </>
  )
}
