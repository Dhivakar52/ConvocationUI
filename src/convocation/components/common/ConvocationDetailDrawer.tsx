import { useEffect, useState } from 'react'
import { Drawer } from 'antd'
import {
  Armchair,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Mail,
  MapPin,
  Package,
  Phone,
  Shirt,
  User,
  Users,
  X,
} from 'lucide-react'
import type { Student, GuestInfo } from '../../types'
import { formatSeatNumber, isSeatNotApplicable } from '../../utils'

interface ConvocationDetailDrawerProps {
  open: boolean
  onClose: () => void
  student: Student | null
  isLoading?: boolean
  error?: string | null
}

export function ConvocationDetailDrawer({
  open,
  onClose,
  student,
  isLoading = false,
  error = null,
}: ConvocationDetailDrawerProps) {
  const [drawerWidth, setDrawerWidth] = useState<number | string>(() =>
    typeof window !== 'undefined' && window.innerWidth < 520 ? '92vw' : 480
  )
  const [activeGuestIndex, setActiveGuestIndex] = useState(0)

  useEffect(() => {
    const handleResize = () => {
      setDrawerWidth(window.innerWidth < 520 ? '92vw' : 480)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  if (!student) return null

  const regNo = student.registrationNumber || student.id
  const program = student.program || student.department
  const isOnline = student.degreeMode === 'Online'
  const guestCount = Math.min(
    Math.max(student.guestCount ?? student.numberOfGuests ?? (isOnline ? 0 : 1), 0),
    1,
  )

  // Convocation policy allows a maximum of one guest per student.
  const guestList: GuestInfo[] = (() => {
    if (student.guests && student.guests.length > 0) {
      return student.guests.slice(0, 1)
    }
    if (student.source === 'api') return []
    if (guestCount === 0) return []

    const firstGuest: GuestInfo = {
      name: student.guestName || 'Ramanathan K.',
      relationship: student.guestRelationship || 'Father',
      mobile: student.guestMobile || student.mobileNumber || '+91 98401 88921',
      aadhar: student.guestAadhar || `XXXX XXXX ${regNo.slice(-4) || '8892'}`,
      aadharStatus: student.guestAadharStatus || 'Verified',
    }

    return [firstGuest]
  })()
  const visibleGuestIndex = Math.min(activeGuestIndex, Math.max(guestList.length - 1, 0))

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="right"
      width={drawerWidth}
      closable={false}
      styles={{
        body: { padding: 0, backgroundColor: '#f8fafc', fontFamily: "'DM Sans', sans-serif" },
      }}
    >
      <div className="flex h-full flex-col font-dm-sans text-[#1e293b]">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e2e8f0] bg-white px-5 py-4 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#1d4ed8]">
              <GraduationCap size={20} />
            </span>
            <div>
              <h2 className="text-[15px] font-bold leading-tight text-[#0f172a]">
                Student Record Details
              </h2>
              <span className="text-[11.5px] font-medium text-[#64748b]">
                Registration: <strong className="text-[#1e40af]">{regNo}</strong>
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#64748b] transition hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            title="Close Drawer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {isLoading && (
            <div className="flex items-center gap-2 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3.5 py-2.5 text-[12px] font-medium text-[#1d4ed8]">
              <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#1d4ed8] border-t-transparent" />
              Fetching latest student details…
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[12px] font-medium text-[#b91c1c]">
              {error}
            </div>
          )}
          {/* Profile Card */}
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-3.5">
              {student.photoUrl ? (
                <img
                  src={student.photoUrl}
                  alt={student.name}
                  className="h-14 w-14 rounded-full border border-[#cbd5e1] object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-lg font-bold text-[#1d4ed8]">
                  {student.avatar || student.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="truncate text-[16px] font-bold text-[#0f172a]">
                    {student.name}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                      student.level === 'PG'
                        ? 'bg-[#f3e8ff] text-[#7e22ce]'
                        : 'bg-[#dbeafe] text-[#1d4ed8]'
                    }`}
                  >
                    {student.level || 'UG'}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                      isOnline
                        ? 'bg-[#fef3c7] text-[#b45309]'
                        : 'bg-[#dcfce7] text-[#15803d]'
                    }`}
                  >
                    {student.degreeMode || 'In-Person'}
                  </span>
                </div>
                <p className="mt-0.5 text-[12.5px] font-medium text-[#475569]">
                  {program}{student.duration ? ` · ${student.duration}` : ''}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[11.5px] text-[#64748b]">
                  <span className="flex items-center gap-1">
                    <Mail size={12} className="text-[#94a3b8]" />
                    {student.officialEmail || student.email || '—'}
                  </span>
                  {student.mobileNumber && (
                    <span className="flex items-center gap-1">
                      <Phone size={12} className="text-[#94a3b8]" />
                      {student.mobileNumber}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
            <h4 className="flex items-center gap-1.5 border-b border-[#f1f5f9] pb-2.5 text-[12.5px] font-bold text-[#0f172a]">
              <User size={14} className="text-[#2563eb]" />
              Academic & Personal Information
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Registration Number
                </span>
                <p className="mt-0.5 font-bold text-[#0f172a]">{regNo}</p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Program / Course
                </span>
                <p className="mt-0.5 font-semibold text-[#0f172a]">{program}</p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Degree Level
                </span>
                <p className="mt-0.5 font-semibold text-[#0f172a]">{student.level || 'UG'}</p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Course Duration
                </span>
                <p className="mt-0.5 font-semibold text-[#0f172a]">{student.duration || '—'}</p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Official Email
                </span>
                <p className="mt-0.5 truncate font-medium text-[#0f172a]">
                  {student.officialEmail || student.email || '—'}
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Personal Email
                </span>
                <p className="mt-0.5 truncate font-medium text-[#0f172a]">
                  {student.personalEmail || '—'}
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Contact Mobile
                </span>
                <p className="mt-0.5 font-medium text-[#0f172a]">
                  {student.mobileNumber || '—'}
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Photo Received
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.photoReceived === 'Yes'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#fee2e2] text-[#b91c1c]'
                    }`}
                  >
                    {student.photoReceived || 'No'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {(student.convocationName || student.convocationDate || student.venueName) && (
            <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
              <h4 className="flex items-center gap-1.5 border-b border-[#f1f5f9] pb-2.5 text-[12.5px] font-bold text-[#0f172a]">
                <CalendarDays size={14} className="text-[#2563eb]" />
                Convocation Information
              </h4>
              <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Convocation
                  </span>
                  <p className="mt-0.5 font-semibold text-[#0f172a]">{student.convocationName || '—'}</p>
                </div>
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Academic Year
                  </span>
                  <p className="mt-0.5 font-semibold text-[#0f172a]">{student.academicYear || '—'}</p>
                </div>
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Convocation Date
                  </span>
                  <p className="mt-0.5 font-semibold text-[#0f172a]">{student.convocationDate || '—'}</p>
                </div>
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Convocation Reg. No.
                  </span>
                  <p className="mt-0.5 font-semibold text-[#0f172a]">
                    {student.convocationRegistrationNumber || '—'}
                  </p>
                </div>
                <div className="col-span-2">
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Venue
                  </span>
                  <p className="mt-0.5 flex items-start gap-1 font-semibold text-[#0f172a]">
                    <MapPin size={13} className="mt-0.5 shrink-0 text-[#64748b]" />
                    {[student.venueName, student.venueAddress].filter(Boolean).join(' · ') || '—'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Convocation Registration & Seating */}
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
            <h4 className="flex items-center gap-1.5 border-b border-[#f1f5f9] pb-2.5 text-[12.5px] font-bold text-[#0f172a]">
              <Armchair size={14} className="text-[#2563eb]" />
              Convocation Registration & Seating
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Degree Registered
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.degreeRegistered === 'No'
                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                        : 'bg-[#dcfce7] text-[#15803d]'
                    }`}
                  >
                    {student.degreeRegistered || 'No'}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Convocation Registered
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.convocationRegistered === 'No'
                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                        : 'bg-[#dcfce7] text-[#15803d]'
                    }`}
                  >
                    {student.convocationRegistered || 'No'}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Allocated Seat No.
                </span>
                <p className="mt-0.5">
                  {isSeatNotApplicable(student.seatNumber || student.seat) ? (
                    <span className="inline-flex items-center gap-1 rounded bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-semibold text-[#64748b]">
                      Not applicable
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-[#eff6ff] px-2 py-0.5 text-[11px] font-bold text-[#1d4ed8]">
                      <Armchair size={12} />
                      {formatSeatNumber(student.seatNumber || student.seat)}
                    </span>
                  )}
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Guest Details
                </span>
                <p className="mt-0.5">
                  <span className="inline-flex items-center gap-1 rounded bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-bold text-[#334155]">
                    <Users size={12} />
                    {Math.min(Math.max(student.numberOfGuests ?? 0, 0), 1)} Guest
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Guest Detail */}
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
            {/* Header: Title + Guest Count + Slide Navigation */}
            <div className="flex items-center justify-between border-b border-[#f1f5f9] pb-2.5">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-[#2563eb]" />
                <h4 className="text-[12.5px] font-bold text-[#0f172a]">Guest Detail</h4>
                {guestCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#eff6ff] px-2 py-0.5 text-[10.5px] font-bold text-[#1d4ed8] border border-[#bfdbfe]">
                    <Users size={11} />
                    {guestCount} {guestCount === 1 ? 'Guest' : 'Guests'}
                  </span>
                )}
              </div>

              {/* Slide controls when 2 or more guests */}
              {guestList.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-[#64748b]">
                    {visibleGuestIndex + 1} / {guestList.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveGuestIndex((prev) => (prev > 0 ? prev - 1 : guestList.length - 1))}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-[#e2e8f0] bg-white text-[#475569] shadow-2xs transition hover:bg-[#f1f5f9] hover:text-[#0f172a] active:scale-95"
                      title="Previous Guest"
                      aria-label="Previous Guest"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveGuestIndex((prev) => (prev < guestList.length - 1 ? prev + 1 : 0))}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-[#e2e8f0] bg-white text-[#475569] shadow-2xs transition hover:bg-[#f1f5f9] hover:text-[#0f172a] active:scale-95"
                      title="Next Guest"
                      aria-label="Next Guest"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Slide Navigation Tabs if multiple guests */}
            {guestList.length > 1 && (
              <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-[#f8fafc] p-1 border border-[#e2e8f0]">
                {guestList.map((g, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveGuestIndex(idx)}
                    className={`flex-1 rounded-md py-1 px-2 text-[11px] font-semibold transition-all ${
                      visibleGuestIndex === idx
                        ? 'bg-white text-[#1d4ed8] shadow-2xs font-bold border border-[#bfdbfe]'
                        : 'text-[#64748b] hover:text-[#0f172a]'
                    }`}
                  >
                    Guest {idx + 1}: {g.relationship || g.name}
                  </button>
                ))}
              </div>
            )}

            {/* Slide Track */}
            {guestList.length > 0 ? (
              <div className="mt-3 overflow-hidden">
                <div
                  className="flex transition-transform duration-300 ease-out"
                  style={{ transform: `translateX(-${visibleGuestIndex * 100}%)` }}
                >
                  {guestList.map((guest, idx) => (
                    <div key={idx} className="w-full shrink-0">
                      <div className="grid grid-cols-2 gap-3 text-[12px]">
                        <div>
                          <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                            Guest Name
                          </span>
                          <p className="mt-0.5 font-bold text-[#0f172a]">{guest.name}</p>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                            Relationship
                          </span>
                          <p className="mt-0.5 font-semibold text-[#0f172a]">{guest.relationship}</p>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                            Mobile Number
                          </span>
                          <p className="mt-0.5 font-medium text-[#0f172a]">{guest.mobile}</p>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                            Guest Pass
                          </span>
                          <p className="mt-0.5">
                            <span className="inline-flex items-center gap-1 rounded bg-[#eff6ff] px-2 py-0.5 text-[11px] font-bold text-[#1d4ed8]">
                              Pass #{idx + 1}
                            </span>
                          </p>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                            Aadhar Number
                          </span>
                          <p className="mt-0.5 font-medium font-mono text-[#0f172a]">{guest.aadhar}</p>
                        </div>
                        <div>
                          <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                            Aadhar Verification
                          </span>
                          <p className="mt-0.5">
                            <span
                              className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                                guest.aadharStatus === 'Verified'
                                  ? 'bg-[#dcfce7] text-[#15803d]'
                                  : guest.aadharStatus === 'Pending'
                                  ? 'bg-[#fef3c7] text-[#b45309]'
                                  : 'bg-[#f1f5f9] text-[#64748b]'
                              }`}
                            >
                              {guest.aadharStatus || 'Verified'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Dot Indicators */}
                {guestList.length > 1 && (
                  <div className="mt-3 flex items-center justify-center gap-1.5 pt-1">
                    {guestList.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveGuestIndex(idx)}
                        aria-label={`Slide to guest ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all ${
                          visibleGuestIndex === idx
                            ? 'w-5 bg-[#2563eb]'
                            : 'w-1.5 bg-[#cbd5e1] hover:bg-[#94a3b8]'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3 py-2 text-center text-[12px] text-[#64748b]">
                No accompanying guests registered for this attendee.
              </div>
            )}
          </div>

          {/* Logistics, Gown & Refreshments */}
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 shadow-xs">
            <h4 className="flex items-center gap-1.5 border-b border-[#f1f5f9] pb-2.5 text-[12.5px] font-bold text-[#0f172a]">
              <Shirt size={14} className="text-[#2563eb]" />
              Event Logistics & Issuance
            </h4>
            <div className="mt-3 grid grid-cols-2 gap-3 text-[12px]">
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Tag Issued
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.tagIssued === 'Yes' || student.tag === 'Issued'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#fee2e2] text-[#b91c1c]'
                    }`}
                  >
                    {student.tagIssued || (student.tag === 'Issued' ? 'Yes' : 'No')}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Gown Received
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.gownReceived === 'Yes'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#f1f5f9] text-[#64748b]'
                    }`}
                  >
                    {student.gownReceived || 'No'}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Gown Returned
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.gownReturn === 'Yes'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : student.gownReturn === 'Pending'
                        ? 'bg-[#fef3c7] text-[#b45309]'
                        : 'bg-[#f1f5f9] text-[#64748b]'
                    }`}
                  >
                    {student.gownReturn || 'No'}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Refreshment Token
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.refreshmentToken === 'Yes'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#f1f5f9] text-[#64748b]'
                    }`}
                  >
                    {student.refreshmentToken || 'No'}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                  Refreshments Received
                </span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                      student.refreshmentReceived === 'Yes'
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#f1f5f9] text-[#64748b]'
                    }`}
                  >
                    {student.refreshmentReceived || 'No'}
                  </span>
                </p>
              </div>
              {student.bundleId && (
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Certificate Bundle
                  </span>
                  <p className="mt-0.5 font-bold text-[#1d4ed8]">
                    <span className="inline-flex items-center gap-1 rounded bg-[#eff6ff] px-2 py-0.5 text-[11px] font-bold text-[#1d4ed8]">
                      <Package size={12} /> {student.bundleId}
                    </span>
                  </p>
                </div>
              )}
              {student.isCertificateIssued !== undefined && (
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Certificate Issued
                  </span>
                  <p className="mt-0.5">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                        student.isCertificateIssued === 'Yes'
                          ? 'bg-[#dcfce7] text-[#15803d]'
                          : 'bg-[#f1f5f9] text-[#64748b]'
                      }`}
                    >
                      {student.isCertificateIssued}
                    </span>
                  </p>
                </div>
              )}
              {student.isCoeHandover !== undefined && (
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    COE Handover
                  </span>
                  <p className="mt-0.5">
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-[10.5px] font-bold ${
                        student.isCoeHandover === 'Yes'
                          ? 'bg-[#dcfce7] text-[#15803d]'
                          : 'bg-[#f1f5f9] text-[#64748b]'
                      }`}
                    >
                      {student.isCoeHandover}
                    </span>
                  </p>
                </div>
              )}
              {student.facultyAssigned && (
                <div>
                  <span className="text-[10.5px] font-semibold tracking-wider text-[#94a3b8] uppercase">
                    Faculty Assigned
                  </span>
                  <p className="mt-0.5 font-medium text-[#0f172a]">{student.facultyAssigned}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#e2e8f0] bg-white p-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-[#06233c] py-2.5 text-center text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#12314e]"
          >
            Close
          </button>
        </div>
      </div>
    </Drawer>
  )
}
