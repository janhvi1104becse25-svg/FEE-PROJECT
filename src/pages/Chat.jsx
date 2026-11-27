import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import PageState from '../components/PageState'
import useAsync from '../hooks/useAsync'
import { fetchConversations } from '../services/mockService'

export default function Chat() {
  const { data, loading, error, reload } = useAsync(fetchConversations)

  return (
    <DashboardLayout>
      <h4 className="mb-3">Chat</h4>
      <PageState loading={loading} error={error} onRetry={reload} loadingLabel="Loading conversations...">
        {data && <ChatWindow initial={data} />}
      </PageState>
    </DashboardLayout>
  )
}

function ChatWindow({ initial }) {
  const [conversations, setConversations] = useState(initial)
  const [activeId, setActiveId] = useState(initial[0]?.id)
  const [draft, setDraft] = useState('')

  const active = conversations.find((c) => c.id === activeId)

  const sendMessage = (e) => {
    e.preventDefault()
    if (!draft.trim()) return

    setConversations(
      conversations.map((c) =>
        c.id === activeId
          ? {
              ...c,
              lastMessage: draft,
              messages: [
                ...c.messages,
                {
                  id: Date.now(),
                  from: 'me',
                  text: draft,
                  time: 'Now',
                  seen: false
                }
              ]
            }
          : c
      )
    )
    setDraft('')
  }

  return (
    <>
      <div className="card stat-card" style={{ height: '65vh' }}>
        <div className="d-flex h-100">
          <div
            className="border-end"
            style={{ width: '260px', overflowY: 'auto' }}
          >
            {conversations.map((c) => (
              <div
                key={c.id}
                onClick={() => setActiveId(c.id)}
                className={`p-3 border-bottom ${c.id === activeId ? 'bg-light' : ''}`}
                style={{ cursor: 'pointer' }}
              >
                <div className="fw-semibold">{c.name}</div>
                <div className="text-muted small text-truncate">
                  {c.lastMessage}
                </div>
              </div>
            ))}
          </div>

          <div className="flex-grow-1 d-flex flex-column">
            {active ? (
              <>
                <div className="p-3 border-bottom fw-semibold">
                  {active.name}
                </div>

                <div className="flex-grow-1 p-3" style={{ overflowY: 'auto' }}>
                  {active.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`d-flex mb-2 ${
                        m.from === 'me' ? 'justify-content-end' : ''
                      }`}
                    >
                      <div
                        className={`p-2 rounded ${
                          m.from === 'me'
                            ? 'bg-primary text-white'
                            : 'bg-light'
                        }`}
                        style={{ maxWidth: '70%' }}
                      >
                        <div>{m.text}</div>
                        <div
                          className={`small mt-1 ${
                            m.from === 'me' ? 'text-white-50' : 'text-muted'
                          }`}
                        >
                          {m.time}
                          {m.from === 'me' && (m.seen ? ' · Seen' : ' · Sent')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={sendMessage}
                  className="p-3 border-top d-flex gap-2"
                >
                  <input
                    className="form-control"
                    placeholder="Type a message..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary">
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="p-3 text-muted">Select a conversation</div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
