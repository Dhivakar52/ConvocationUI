import { useCallback, useEffect, useMemo, useState } from 'react'
import { Popover } from 'antd'
import { AlertCircle, Bell, RefreshCw } from 'lucide-react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../redux/store'
import {
  extractApiErrorMessage,
  fetchConvocationStaffNotifications,
  parsePositiveInt,
  type StaffNotificationItem,
} from '../../../convocation/api/convocationStaff'

export function StaffNotificationsPopover() {
  const auth = useSelector((state: RootState) => state.authSlice)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<StaffNotificationItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasLoaded, setHasLoaded] = useState(false)

  const empId = useMemo(
    () =>
      parsePositiveInt(auth.emp_id) ??
      parsePositiveInt(auth.profileDetails?.employeeId) ??
      parsePositiveInt(auth.userDetails?.userRefId) ??
      undefined,
    [auth.emp_id, auth.profileDetails?.employeeId, auth.userDetails?.userRefId],
  )

  const loadNotifications = useCallback(async () => {
    if (!auth.token) return
    setIsLoading(true)
    setError(null)
    try {
      const result = await fetchConvocationStaffNotifications(
        {
          searchText: '',
          pageNo: 0,
          recordCount: 0,
          ...(empId ? { empId } : {}),
        },
        auth.token,
      )
      setItems(result.items)
      setHasLoaded(true)
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load notifications.'))
    } finally {
      setIsLoading(false)
    }
  }, [auth.token, empId])

  useEffect(() => {
    void loadNotifications()
  }, [loadNotifications])

  const unreadCount = useMemo(
    () => items.filter((item) => !item.isRead).length,
    [items],
  )

  const content = (
    <div className="w-[320px] max-w-[85vw] font-dm-sans">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div>
          <h4 className="m-0 text-[13px] font-bold text-slate-900">Notifications</h4>
          <p className="m-0 text-[11px] text-slate-500">
            {items.length} total{unreadCount > 0 ? ` · ${unreadCount} unread` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadNotifications()}
          disabled={isLoading}
          className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          title="Refresh notifications"
        >
          <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="mt-2 max-h-[340px] space-y-2 overflow-y-auto pr-0.5">
        {isLoading && !hasLoaded && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#00458f] border-t-transparent" />
            Loading notifications…
          </div>
        )}

        {error && (
          <div className="flex flex-col items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <span className="flex items-center gap-1.5 font-medium">
              <AlertCircle size={14} className="shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={() => void loadNotifications()}
              className="rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && items.length === 0 && (
          <div className="py-8 text-center text-xs text-slate-500">
            No notifications available.
          </div>
        )}

        {items.map((item) => (
          <article
            key={item.id}
            className={`rounded-lg border p-2.5 transition ${
              item.isRead
                ? 'border-slate-100 bg-white'
                : 'border-[#bfdbfe] bg-[#eff6ff]/60'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <strong className="text-[12px] font-semibold text-slate-900 leading-snug">
                {item.title}
              </strong>
              {!item.isRead && (
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#1d4ed8]" />
              )}
            </div>
            <p className="mt-1 mb-0 text-[11.5px] leading-relaxed text-slate-600">
              {item.message}
            </p>
            {(item.category || item.createdAt) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] font-medium text-slate-400">
                {item.category && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
                    {item.category}
                  </span>
                )}
                {item.createdAt && <span>{item.createdAt}</span>}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )

  return (
    <Popover
      content={content}
      trigger="click"
      placement="bottomRight"
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (nextOpen) {
          void loadNotifications()
        }
      }}
    >
      <button
        type="button"
        aria-label="Staff notifications"
        title="Notifications"
        className="relative flex h-[30px] items-center justify-center rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[#111827] hover:bg-slate-50"
      >
        <Bell size={15} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex min-w-[16px] h-[16px] items-center justify-center rounded-full bg-[#dc2626] px-1 text-[9px] font-bold text-white leading-none">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
    </Popover>
  )
}

export default StaffNotificationsPopover
