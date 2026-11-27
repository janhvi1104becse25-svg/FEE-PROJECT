// Prev / numbered / Next pagination with a "Showing x-y of n" label.
export default function Pagination({ page, pageSize, total, onChange }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (total === 0) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center mt-4 gap-2">
      <small className="text-muted">
        Showing {from}–{to} of {total}
      </small>
      {totalPages > 1 && (
        <nav aria-label="Pagination">
          <ul className="pagination pagination-sm mb-0">
            <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={() => onChange(page - 1)} disabled={page === 1}>
                Previous
              </button>
            </li>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <li key={n} className={`page-item ${n === page ? 'active' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => onChange(n)}
                  aria-current={n === page ? 'page' : undefined}
                >
                  {n}
                </button>
              </li>
            ))}
            <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => onChange(page + 1)}
                disabled={page === totalPages}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  )
}
