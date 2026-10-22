import { useState, type FormEvent } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'

type PageToken = number | 'ellipsis-start' | 'ellipsis-end'

interface ConvocationTablePaginationProps {
  currentPage: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  itemLabel?: string
}

function getPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis-end', totalPages]
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      'ellipsis-start',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }

  return [
    1,
    'ellipsis-start',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis-end',
    totalPages,
  ]
}

export function ConvocationTablePagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'students',
}: ConvocationTablePaginationProps) {
  const [goToPage, setGoToPage] = useState('')
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(currentPage, 1), totalPages)
  const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1
  const end = Math.min(safePage * pageSize, totalItems)
  const pageTokens = getPageTokens(safePage, totalPages)

  const handleGoToPage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const requestedPage = Number.parseInt(goToPage, 10)

    if (Number.isNaN(requestedPage)) return

    onPageChange(Math.min(Math.max(requestedPage, 1), totalPages))
    setGoToPage('')
  }

  return (
    <footer className="table-footer convocation-pagination">
      <span>
        Showing {start}–{end} of {totalItems.toLocaleString()} {itemLabel}
      </span>
      <div className="pagination-controls">
        <nav className="pagination-pages" aria-label="Table pagination">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </button>

          {pageTokens.map((token) =>
            typeof token === 'number' ? (
              <button
                type="button"
                key={token}
                className={token === safePage ? 'current' : ''}
                onClick={() => onPageChange(token)}
                aria-label={`Page ${token}`}
                aria-current={token === safePage ? 'page' : undefined}
              >
                {token}
              </button>
            ) : (
              <span className="pagination-ellipsis" key={token} aria-hidden="true">
                •••
              </span>
            ),
          )}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Next page"
          >
            <ChevronRight />
          </button>
        </nav>

        <label className="pagination-page-size">
          <span className="sr-only">Rows per page</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            aria-label="Rows per page"
          >
            {[5, 10, 20, 50].map((size) => (
              <option value={size} key={size}>
                {size} / page
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" />
        </label>

        <form className="pagination-goto" onSubmit={handleGoToPage}>
          <label htmlFor="convocation-goto-page">Go to</label>
          <input
            id="convocation-goto-page"
            type="number"
            min={1}
            max={totalPages}
            value={goToPage}
            onChange={(event) => setGoToPage(event.target.value)}
            aria-label={`Go to page, 1 through ${totalPages}`}
          />
          <span>Page</span>
        </form>
      </div>
    </footer>
  )
}

export default ConvocationTablePagination
