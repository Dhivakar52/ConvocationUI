import { useCallback, useMemo, useState } from 'react'

interface PaginationState {
  page: number
  pageSize: number
  resetKey: string
}

export function useConvocationPagination<T>(
  items: T[],
  initialPageSize: number,
  resetKey: string,
) {
  const safeInitialPageSize = Math.max(10, initialPageSize)
  const [state, setState] = useState<PaginationState>({
    page: 1,
    pageSize: safeInitialPageSize,
    resetKey,
  })
  const pageSize = state.pageSize
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const requestedPage = state.resetKey === resetKey ? state.page : 1
  const currentPage = Math.min(Math.max(requestedPage, 1), totalPages)

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return items.slice(start, start + pageSize)
  }, [currentPage, items, pageSize])

  const setCurrentPage = useCallback(
    (page: number) => setState((current) => ({ ...current, page, resetKey })),
    [resetKey],
  )

  const setPageSize = useCallback(
    (nextPageSize: number) =>
      setState({ page: 1, pageSize: Math.max(10, nextPageSize), resetKey }),
    [resetKey],
  )

  return { currentPage, pageSize, paginatedItems, setCurrentPage, setPageSize }
}
