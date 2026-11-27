import { useEffect, useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import InputField from '../components/InputField'
import Modal, { ConfirmModal } from '../components/Modal'
import PageState from '../components/PageState'
import StarRating from '../components/StarRating'
import { useToast } from '../components/Toast'
import useAsync from '../hooks/useAsync'
import { cancelExchangeRequest, fetchExchanges, getSentRequests, submitRating } from '../services/mockService'
import { compose, required, minLength, maxLength } from '../utils/validators'

const reviewRule = compose(required('Review'), minLength(5, 'Review'), maxLength(200, 'Review'))

export default function Exchanges() {
  const { data, loading, error, reload } = useAsync(fetchExchanges)

  return (
    <DashboardLayout>
      <h4 className="mb-3">Skill Exchanges</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading exchanges...">
        {data && <ExchangesContent initial={data} />}
      </PageState>
    </DashboardLayout>
  )
}

function ExchangesContent({ initial }) {
  const toast = useToast()
  const [tab, setTab] = useState('incoming')
  const [data, setData] = useState(initial.exchanges)
  const [sent, setSent] = useState(initial.sent)
  const [reviewingId, setReviewingId] = useState(null)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [toReject, setToReject] = useState(null)
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)
  const [rateTarget, setRateTarget] = useState(null) // accepted request being rated
  const [rateStars, setRateStars] = useState(5)
  const [rateComment, setRateComment] = useState('')
  const [rateError, setRateError] = useState('')
  const [rateBusy, setRateBusy] = useState(false)

  // Refresh sent requests every 4 s so a teacher's reply shows up live.
  useEffect(() => {
    let active = true
    const id = setInterval(() => {
      getSentRequests()
        .then((list) => active && setSent(list))
        .catch(() => {})
    }, 4000)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [])

  const acceptedSent = sent.filter((r) => r.status === 'accepted')

  const acceptRequest = (id) => {
    const req = data.incoming.find((r) => r.id === id)
    setData({
      ...data,
      incoming: data.incoming.filter((r) => r.id !== id),
      active: [...data.active, { id: req.id, with: req.from, skill: req.skill, role: 'Teaching' }]
    })
    toast.success(`Accepted ${req.from}'s request for ${req.skill}`)
  }

  const confirmReject = () => {
    setData({ ...data, incoming: data.incoming.filter((r) => r.id !== toReject.id) })
    toast.info(`Request from ${toReject.from} rejected`)
    setToReject(null)
  }

  const completeExchange = (id) => {
    const ex = data.active.find((e) => e.id === id)
    setData({
      ...data,
      active: data.active.filter((e) => e.id !== id),
      completed: [...data.completed, { ...ex, reviewed: false }]
    })
    toast.success(`${ex.skill} exchange marked as complete`)
  }

  const submitReview = (id) => {
    const err = reviewRule(reviewText)
    if (err) {
      setReviewError(err)
      return
    }
    setData({
      ...data,
      completed: data.completed.map((e) => (e.id === id ? { ...e, reviewed: true } : e))
    })
    setReviewingId(null)
    setReviewText('')
    setReviewError('')
    setRating(5)
    toast.success('Thanks! Your review was submitted')
  }

  const confirmCancel = async () => {
    setCancelling(true)
    try {
      await cancelExchangeRequest(toCancel.id)
      setSent(sent.filter((r) => r.id !== toCancel.id))
      toast.success('Request cancelled')
      setToCancel(null)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCancelling(false)
    }
  }

  const openRate = (r) => {
    setRateTarget(r)
    setRateStars(5)
    setRateComment('')
    setRateError('')
  }

  const closeRate = () => {
    if (!rateBusy) setRateTarget(null)
  }

  const confirmRate = async (e) => {
    e.preventDefault()
    if (rateComment.length > 200) {
      setRateError('Comment can be at most 200 characters')
      return
    }
    setRateBusy(true)
    try {
      const res = await submitRating({
        requestId: rateTarget.id,
        stars: rateStars,
        comment: rateComment.trim()
      })
      setSent(sent.map((r) => (r.id === rateTarget.id ? { ...r, rating: rateStars } : r)))
      toast.success(`You rated ${rateTarget.teacher} ${rateStars} star${rateStars > 1 ? 's' : ''}`)
      ;(res.newBadges || []).forEach((label) => toast.success(`Badge unlocked: ${label}`))
      setRateTarget(null)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setRateBusy(false)
    }
  }

  const tabButton = (key, label) => (
    <li className="nav-item">
      <button className={`nav-link ${tab === key ? 'active' : ''}`} onClick={() => setTab(key)}>
        {label}
      </button>
    </li>
  )

  return (
    <>
      <ul className="nav nav-tabs mb-4">
        {tabButton('incoming', `Incoming (${data.incoming.length})`)}
        {tabButton('sent', `Sent (${sent.length})`)}
        {tabButton('active', `Active (${data.active.length + acceptedSent.length})`)}
        {tabButton('completed', `Completed (${data.completed.length})`)}
      </ul>

      {tab === 'incoming' &&
        data.incoming.map((r) => (
          <div className="card stat-card p-3 mb-2" key={r.id}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{r.from}</strong> wants to learn <strong>{r.skill}</strong> from you
              </div>
              <div className="d-flex gap-2">
                <button className="btn btn-sm btn-primary" onClick={() => acceptRequest(r.id)}>
                  Accept
                </button>
                <button className="btn btn-sm btn-outline-secondary" onClick={() => setToReject(r)}>
                  Reject
                </button>
              </div>
            </div>
          </div>
        ))}
      {tab === 'incoming' && data.incoming.length === 0 && (
        <p className="text-muted">No incoming requests.</p>
      )}

      {tab === 'sent' &&
        sent.map((r) => (
          <div className="card stat-card p-3 mb-2" key={r.id}>
            <div className="d-flex justify-content-between align-items-start gap-3">
              <div>
                <div>
                  You asked <strong>{r.teacher}</strong> to teach you <strong>{r.skillName}</strong>
                </div>
                <div className="text-muted small">
                  Offering: {r.offerSkill} · Preferred time: {r.preferredSlot} ·{' '}
                  {new Date(r.sentAt).toLocaleDateString()}
                </div>
                <div className="small mt-1">“{r.message}”</div>
              </div>
              <div className="d-flex flex-column align-items-end gap-2">
                <span
                  className={`badge text-capitalize ${
                    r.status === 'accepted' ? 'bg-success' : r.status === 'declined' ? 'bg-secondary' : 'bg-warning text-dark'
                  }`}
                >
                  {r.status === 'pending' ? 'Waiting for reply...' : r.status}
                </span>
                {r.status === 'pending' && (
                  <button className="btn btn-sm btn-outline-danger" onClick={() => setToCancel(r)}>
                    Cancel request
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      {tab === 'sent' && sent.length === 0 && (
        <p className="text-muted">
          You haven&apos;t sent any requests yet. Use “Request Exchange” on the Browse Skills page.
        </p>
      )}

      {tab === 'active' &&
        data.active.map((e) => (
          <div className="card stat-card p-3 mb-2" key={e.id}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{e.skill}</strong> with {e.with} ({e.role})
              </div>
              <button className="btn btn-sm btn-outline-primary" onClick={() => completeExchange(e.id)}>
                Mark Complete
              </button>
            </div>
          </div>
        ))}
      {tab === 'active' &&
        acceptedSent.map((r) => (
          <div className="card stat-card p-3 mb-2" key={`sent-${r.id}`}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <strong>{r.skillName}</strong> with {r.teacher} (Learning)
                <div className="text-muted small">
                  Accepted · Preferred time: {r.preferredSlot} · You teach: {r.offerSkill}
                </div>
              </div>
              <div className="d-flex flex-column align-items-end gap-2">
                <span className="badge bg-success">Scheduled</span>
                {r.rating > 0 ? (
                  <span className="small text-muted">
                    You rated <StarRating value={r.rating} size="0.95rem" />
                  </span>
                ) : (
                  <button className="btn btn-sm btn-outline-primary" onClick={() => openRate(r)}>
                    Rate teacher
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      {tab === 'active' && data.active.length === 0 && acceptedSent.length === 0 && (
        <p className="text-muted">No active exchanges.</p>
      )}

      {tab === 'completed' &&
        data.completed.map((e) => (
          <div className="card stat-card p-3 mb-2" key={e.id}>
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <strong>{e.skill}</strong> with {e.with} ({e.role})
              </div>
              {e.reviewed ? (
                <span className="badge bg-success">Reviewed</span>
              ) : reviewingId === e.id ? (
                <div style={{ minWidth: '280px' }}>
                  <InputField
                    as="select"
                    small
                    name="rating"
                    value={rating}
                    onChange={(ev) => setRating(Number(ev.target.value))}
                    className="mb-2"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </InputField>
                  <InputField
                    small
                    name="review"
                    placeholder="Write a short review..."
                    value={reviewText}
                    onChange={(ev) => {
                      setReviewText(ev.target.value)
                      if (reviewError) setReviewError('')
                    }}
                    error={reviewError}
                    className="mb-2"
                  />
                  <button className="btn btn-sm btn-primary" onClick={() => submitReview(e.id)}>
                    Submit Review
                  </button>
                </div>
              ) : (
                <button className="btn btn-sm btn-outline-secondary" onClick={() => setReviewingId(e.id)}>
                  Leave Review
                </button>
              )}
            </div>
          </div>
        ))}
      {tab === 'completed' && data.completed.length === 0 && (
        <p className="text-muted">No completed exchanges yet.</p>
      )}

      <Modal
        show={Boolean(rateTarget)}
        title={rateTarget ? `Rate ${rateTarget.teacher}` : ''}
        onClose={closeRate}
        busy={rateBusy}
        footer={
          <>
            <button type="button" className="btn btn-outline-secondary" onClick={closeRate} disabled={rateBusy}>
              Cancel
            </button>
            <button type="submit" form="rate-form" className="btn btn-primary" disabled={rateBusy}>
              {rateBusy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              {rateBusy ? 'Submitting...' : 'Submit rating'}
            </button>
          </>
        }
      >
        {rateTarget && (
          <form id="rate-form" onSubmit={confirmRate} noValidate>
            <p className="text-muted small">
              How was learning <strong>{rateTarget.skillName}</strong> with {rateTarget.teacher}?
            </p>
            <div className="mb-3">
              <StarRating value={rateStars} onChange={setRateStars} size="2rem" label="Your rating" />
            </div>
            <InputField
              as="textarea"
              rows="3"
              label="Comment (optional)"
              name="comment"
              placeholder="What went well?"
              value={rateComment}
              onChange={(ev) => {
                setRateComment(ev.target.value)
                if (rateError) setRateError('')
              }}
              error={rateError}
              helpText={`${rateComment.length}/200 characters`}
              className="mb-0"
            />
          </form>
        )}
      </Modal>

      <ConfirmModal
        show={Boolean(toReject)}
        title="Reject request?"
        message={toReject ? `Reject ${toReject.from}'s request to learn ${toReject.skill}?` : ''}
        confirmLabel="Reject"
        onConfirm={confirmReject}
        onCancel={() => setToReject(null)}
      />
      <ConfirmModal
        show={Boolean(toCancel)}
        title="Cancel request?"
        message={toCancel ? `Cancel your request for ${toCancel.skillName} from ${toCancel.teacher}?` : ''}
        confirmLabel="Cancel request"
        busy={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </>
  )
}
