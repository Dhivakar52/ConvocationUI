import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  ArrowRight,
  ChevronLeft,
  Clock3,
  FileText,
  Mail,
  Paperclip,
  Plus,
  Shield,
  User,
  X,
  CheckCircle2,
} from 'lucide-react'
import type { RootState } from '../../../redux/store'
import type { Student, SupportTicket, TicketAttachment, TicketStatus } from '../../types'
import { students as mockStudents } from '../../data/mockData'
import {
  loadSupportTickets,
  addReplyToTicket,
  createSupportTicket,
  updateTicketStatus,
} from '../../data/supportTicketsData'

const QUERY_CATEGORIES = ['Registration', 'Payment', 'ID Verification', 'Guest Pass', 'Seating', 'Convocation Pass', 'Other']

export function QueriesSupportPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const ticketIdFromUrl = searchParams.get('ticket') || searchParams.get('ticketId')

  const [tickets, setTickets] = useState<SupportTicket[]>(() => loadSupportTickets())
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(ticketIdFromUrl)

  // Reply form state
  const [replyText, setReplyText] = useState('')
  const [attachments, setAttachments] = useState<TicketAttachment[]>([])
  const [replyChannel, setReplyChannel] = useState<'Email' | 'Portal'>('Email')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [showQueryForm, setShowQueryForm] = useState(false)
  const [newCategory, setNewCategory] = useState(QUERY_CATEGORIES[0])
  const [newRegistrationNumber, setNewRegistrationNumber] = useState('')
  const [matchedStudent, setMatchedStudent] = useState<Student | null>(null)
  const [studentLookupState, setStudentLookupState] = useState<'idle' | 'loading' | 'found' | 'not-found'>('idle')
  const [newSubject, setNewSubject] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [newAttachment, setNewAttachment] = useState<TicketAttachment | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const newQueryFileInputRef = useRef<HTMLInputElement | null>(null)

  // Get admin initials from auth state
  const { first_name, last_name, username } = useSelector((state: RootState) => state.authSlice)
  const adminInitials = useMemo(() => {
    if (first_name && last_name) {
      return `${first_name[0]}${last_name[0]}`.toUpperCase()
    }
    if (username) {
      return username.slice(0, 2).toUpperCase()
    }
    return 'AM' // Match image 3 exact avatar initials
  }, [first_name, last_name, username])

  // Sync URL param with selected ticket
  useEffect(() => {
    if (ticketIdFromUrl && ticketIdFromUrl !== selectedTicketId) {
      setSelectedTicketId(ticketIdFromUrl)
    } else if (!ticketIdFromUrl && selectedTicketId) {
      setSelectedTicketId(null)
    }
  }, [ticketIdFromUrl])

  useEffect(() => {
    const registrationNumber = newRegistrationNumber.trim().toUpperCase()
    if (!showQueryForm || !registrationNumber) {
      setMatchedStudent(null)
      setStudentLookupState('idle')
      return
    }

    const matchStudent = (student: Student) => {
      const studentReg = (student.registrationNumber || student.id || '').trim().toUpperCase()
      const studentId = (student.id || '').trim().toUpperCase()
      if (!studentReg && !studentId) return false
      if (studentReg === registrationNumber || studentId === registrationNumber) return true
      // Support EA/RA prefix interchangeability (e.g. EA22110030101610 <-> RA22110030101610)
      const coreReg = studentReg.replace(/^(EA|RA)/, '')
      const coreQuery = registrationNumber.replace(/^(EA|RA)/, '')
      return Boolean(coreReg && coreQuery && coreReg === coreQuery)
    }

    // Check mock/prototype students immediately
    const immediateMatch = mockStudents.find(matchStudent)
    if (immediateMatch) {
      setMatchedStudent(immediateMatch)
      setStudentLookupState('found')
      return
    }

    setMatchedStudent(null)
    setStudentLookupState('not-found')
  }, [newRegistrationNumber, showQueryForm])

  const selectTicket = (id: string | null) => {
    setSelectedTicketId(id)
    const nextParams = new URLSearchParams(searchParams)
    if (id) {
      nextParams.set('ticket', id)
    } else {
      nextParams.delete('ticket')
      nextParams.delete('ticketId')
    }
    setSearchParams(nextParams)
    // Clear reply draft when changing tickets
    setReplyText('')
    setAttachments([])
    setNotification(null)
  }

  const currentTicket = useMemo(() => {
    if (!selectedTicketId) return null
    return tickets.find((t) => t.id === selectedTicketId) || null
  }, [tickets, selectedTicketId])

  // Filtered tickets for the table
  const filteredTickets = useMemo(() => {
    return tickets.filter(
      (t) =>
        t.id !== 'RA2211003010271' &&
        t.student?.regNo !== 'RA2211003010271'
    )
  }, [tickets])

  // File attach handler
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    const newFiles: TicketAttachment[] = Array.from(e.target.files).map((file) => {
      const sizeKB = (file.size / 1024).toFixed(1)
      const sizeStr = file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${sizeKB} KB`
      return {
        name: file.name,
        size: sizeStr,
        type: file.type,
      }
    })
    setAttachments((prev) => [...prev, ...newFiles])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeAttachment = (indexToRemove: number) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove))
  }

  const resetNewQueryForm = () => {
    setNewCategory(QUERY_CATEGORIES[0])
    setNewRegistrationNumber('')
    setMatchedStudent(null)
    setStudentLookupState('idle')
    setNewSubject('')
    setNewMessage('')
    setNewAttachment(null)
    if (newQueryFileInputRef.current) newQueryFileInputRef.current.value = ''
  }

  const handleNewQueryFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      setNewAttachment(null)
      return
    }
    setNewAttachment({
      name: file.name,
      size: file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${(file.size / 1024).toFixed(1)} KB`,
      type: file.type,
    })
  }

  const handleCreateQuery = () => {
    if (!matchedStudent || !newSubject.trim() || !newMessage.trim()) return
    setIsSubmitting(true)
    try {
      const updatedTickets = createSupportTicket({
        category: newCategory,
        subject: newSubject,
        message: newMessage,
        attachment: newAttachment || undefined,
        senderRole: 'Administrator',
        senderName: [first_name, last_name].filter(Boolean).join(' ') || 'Administrator',
        student: {
          name: matchedStudent.name,
          email: matchedStudent.personalEmail || matchedStudent.officialEmail || matchedStudent.email,
          regNo: matchedStudent.registrationNumber || matchedStudent.id,
          phone: matchedStudent.mobileNumber,
        },
      })
      setTickets(updatedTickets)
      resetNewQueryForm()
      setShowQueryForm(false)
      setNotification({
        type: 'success',
        message: `Query sent successfully to ${matchedStudent.name}.`,
      })
      setTimeout(() => setNotification(null), 5000)
    } catch (error) {
      console.error(error)
      setNotification({ type: 'error', message: 'Failed to submit the query. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle Send Reply
  const handleSendReply = () => {
    if (!currentTicket) return
    if (!replyText.trim() && attachments.length === 0) return

    setIsSubmitting(true)
    try {
      const updatedList = addReplyToTicket(currentTicket.id, {
        message: replyText.trim(),
        senderName: 'Administrator',
        channel: replyChannel,
        attachments: attachments.length > 0 ? attachments : undefined,
      })
      setTickets(updatedList)
      setReplyText('')
      setAttachments([])
      setNotification({
        type: 'success',
        message: `Reply posted successfully and responses sent to ${currentTicket.student.email}`,
      })
      // Clear alert after 5s
      setTimeout(() => {
        setNotification(null)
      }, 5000)
    } catch (err) {
      console.error(err)
      setNotification({
        type: 'error',
        message: 'Failed to post reply. Please try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Status toggle/change
  const handleStatusChange = (newStatus: TicketStatus) => {
    if (!currentTicket) return
    const updated = updateTicketStatus(currentTicket.id, newStatus)
    setTickets(updated)
    setNotification({
      type: 'success',
      message: `Ticket status updated to ${newStatus}`,
    })
    setTimeout(() => setNotification(null), 3000)
  }

  // Status Badge Component
  const renderStatusBadge = (status: TicketStatus) => {
    switch (status) {
      case 'Responded':
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#E0F2FE] text-[#0284C7]">
            Responded
          </span>
        )
      case 'Resolved':
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#16A34A]">
            Resolved
          </span>
        )
      case 'Pending':
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#D97706]">
            Pending
          </span>
        )
      case 'Open':
      default:
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
            Open
          </span>
        )
    }
  }

  return (
    <div className="w-full min-h-full bg-[#f6f7fc] p-4 sm:p-6 md:p-8 font-dm-sans">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-lg px-4 py-3 text-[13px] font-medium shadow-lg transition-all ${
            notification.type === 'success'
              ? 'bg-[#10B981] text-white'
              : 'bg-[#EF4444] text-white'
          }`}
        >
          <CheckCircle2 size={16} />
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="ml-2 hover:opacity-80"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* SCREEN 2: TICKET DETAIL & ADMIN REPLY VIEW */}
      {currentTicket ? (
        <div className="w-full max-w-[1200px] mx-auto">
          {/* Top Bar above Card */}
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => selectTicket(null)}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2459D6] hover:text-[#1748B8] transition"
            >
              <ChevronLeft size={17} strokeWidth={2.4} />
              Back to Support History
            </button>

            {/* Quick Status Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-[#64748B] font-medium hidden sm:inline">Status:</span>
              <div className="relative inline-block">
                <select
                  value={currentTicket.status}
                  onChange={(e) => handleStatusChange(e.target.value as TicketStatus)}
                  className={`h-[28px] rounded-full px-3 text-[11px] font-semibold outline-none border cursor-pointer ${
                    currentTicket.status === 'Responded'
                      ? 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]'
                      : currentTicket.status === 'Resolved'
                      ? 'bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]'
                      : 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]'
                  }`}
                >
                  <option value="Responded">Responded</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>
          </div>

          {/* Main Card */}
          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 sm:p-8 shadow-xs">
            {/* Header / Meta Line */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#2459D6] text-[13px]">
                  {currentTicket.id}
                </span>
                <span className="rounded-[5px] bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                  {currentTicket.category}
                </span>
              </div>
              <span className="text-[13px] text-[#64748B]">
                {currentTicket.comments.length} comments
              </span>
            </div>

            {/* Title */}
            <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight mb-1">
              {currentTicket.subject}
            </h1>

            {/* Subtitle */}
            <p className="text-[12px] text-[#64748B] mb-6">
              Raised {currentTicket.raised} · Responses sent to{' '}
              <span className="text-[#334155] font-medium">{currentTicket.student.email}</span>
            </p>

            {/* Divider / Section Header */}
            <div className="border-t border-[#F1F3F7] pt-4 mb-4">
              <h3 className="text-[13px] font-bold text-[#334155]">
                Conversation · {currentTicket.comments.length} comments
              </h3>
            </div>

            {/* Conversation Thread */}
            <div className="space-y-3.5 mb-6">
              {currentTicket.comments.map((comment) => {
                const isStudent = comment.senderRole === 'Student'
                return (
                  <div
                    key={comment.id}
                    className="rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]/70 p-4 transition"
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar */}
                      {isStudent ? (
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E2E8F0] text-[#64748B]">
                          <User size={18} />
                        </div>
                      ) : (
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#EBF5FF] text-[#2459D6]">
                          <Shield size={18} />
                        </div>
                      )}

                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#111827]">
                            {comment.senderRole === 'Student'
                              ? 'Student'
                              : comment.senderName || 'Administrator'}
                          </span>
                          <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                            {comment.channel === 'Email' && <Mail size={12} className="text-[#64748B]" />}
                            {comment.channel} · {comment.timestamp}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#334155]">
                          {comment.message}
                        </p>

                        {/* Attachments if any */}
                        {comment.attachments && comment.attachments.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2 pt-1 border-t border-[#E2E8F0]/60">
                            {comment.attachments.map((att, attIdx) => (
                              <div
                                key={attIdx}
                                className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2459D6]"
                              >
                                <Paperclip size={12} />
                                <span>{att.name}</span>
                                <span className="text-[10px] text-[#64748B]">({att.size})</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Admin Reply Section */}
            <div className="pt-2">
              <div className="flex items-start gap-3">
                {/* Admin Avatar */}
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0B192C] text-[12px] font-bold text-white shadow-2xs">
                  {adminInitials}
                </div>

                {/* Reply Box Container */}
                <div className="min-w-0 flex-1 rounded-[10px] border border-[#CCD3E1] bg-white p-3.5 focus-within:border-[#2459D6] focus-within:ring-1 focus-within:ring-[#2459D6] transition">
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Add a reply..."
                    className="w-full resize-none border-none bg-transparent text-[13px] text-[#111827] outline-none placeholder:text-[#94A3B8]"
                  />

                  {/* Attached files chips */}
                  {attachments.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-2 pt-2 border-t border-[#F1F3F7]">
                      {attachments.map((file, fIdx) => (
                        <span
                          key={fIdx}
                          className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-medium text-[#334155]"
                        >
                          <FileText size={12} className="text-[#2459D6]" />
                          <span className="truncate max-w-[180px]">{file.name}</span>
                          <span className="text-[10px] text-[#64748B]">({file.size})</span>
                          <button
                            type="button"
                            onClick={() => removeAttachment(fIdx)}
                            className="ml-1 text-[#94A3B8] hover:text-[#EF4444]"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bottom Action Bar */}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F3F7] pt-3">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#334155] hover:bg-[#F8FAFC] transition">
                        <FileText size={14} className="text-[#2459D6]" />
                        Attach photo or file
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>

                      <div className="hidden sm:flex items-center gap-1 text-[11px] text-[#64748B] pl-2 border-l border-[#E2E8F0]">
                        <span>Send via:</span>
                        <select
                          value={replyChannel}
                          onChange={(e) => setReplyChannel(e.target.value as 'Email' | 'Portal')}
                          className="h-[26px] rounded-[5px] border border-[#CCD3E1] bg-white px-2 text-[11px] font-semibold text-[#334155] outline-none"
                        >
                          <option value="Email">Email</option>
                          <option value="Portal">Portal</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setReplyText('')
                          setAttachments([])
                        }}
                        className="px-4 py-1.5 text-[12px] font-semibold text-[#64748B] hover:text-[#111827] transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSendReply}
                        disabled={isSubmitting || (!replyText.trim() && attachments.length === 0)}
                        className="rounded-[6px] bg-[#2459D6] px-5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1748B8] transition disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSubmitting ? 'Replying...' : 'Reply'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : showQueryForm ? (
        /* SCREEN 2: RAISE A NEW QUERY */
        <div className="w-full max-w-[1200px] mx-auto">
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                resetNewQueryForm()
                setShowQueryForm(false)
              }}
              className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#2459D6] transition hover:text-[#1748B8]"
            >
              <ChevronLeft size={17} strokeWidth={2.4} />
              Back to Support History
            </button>
            <span className="inline-flex items-center gap-2 rounded-[7px] bg-[#F1F5F9] px-3 py-2 text-[13px] font-semibold text-[#5B6677]">
              <Clock3 size={15} /> Response within 1 working day
            </span>
          </div>

          <section className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-xs sm:p-8">
            <div>
              <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#2459D6]">NEW QUERY</p>
              <h2 className="mt-1 text-[22px] font-bold tracking-tight text-[#0F172A]">Queries &amp; Support</h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="grid content-start gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">Registration number (EA...)</span>
                <input
                  value={newRegistrationNumber}
                  onChange={(event) => {
                    let val = event.target.value.toUpperCase()
                    if (val.startsWith('RA')) {
                      val = 'EA' + val.slice(2)
                    }
                    setNewRegistrationNumber(val)
                  }}
                  placeholder="Enter student registration number (starts with EA...)"
                  autoComplete="off"
                  className={`h-[44px] w-full rounded-[8px] border bg-white px-3 text-[14px] font-semibold uppercase text-[#253044] outline-none transition placeholder:font-normal placeholder:normal-case placeholder:text-[#98A2B3] focus:ring-2 focus:ring-[#1769E8]/10 ${
                    studentLookupState === 'not-found'
                      ? 'border-[#EF4444] focus:border-[#EF4444]'
                      : studentLookupState === 'found'
                        ? 'border-[#22C55E] focus:border-[#22C55E]'
                        : 'border-[#D5DEE9] focus:border-[#1769E8]'
                  }`}
                />
                <span className={`min-h-[18px] text-[12px] ${
                  studentLookupState === 'not-found'
                    ? 'text-[#DC2626]'
                    : studentLookupState === 'found'
                      ? 'text-[#16A34A] font-semibold'
                      : 'text-[#64748B]'
                }`}>
                  {studentLookupState === 'loading' && 'Finding student…'}
                  {studentLookupState === 'found' && `✓ Detected: ${matchedStudent?.name} (${matchedStudent?.department || matchedStudent?.program || 'Verified'})`}
                  {studentLookupState === 'not-found' && 'No student found for this EA registration number.'}
                  {studentLookupState === 'idle' && 'Enter EA registration number to auto-detect student record.'}
                </span>
              </label>

              <label className="grid content-start gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">Student name</span>
                <input
                  value={matchedStudent?.name || ''}
                  disabled
                  placeholder="Student name will appear automatically"
                  className="h-[44px] w-full cursor-not-allowed rounded-[8px] border border-[#D5DEE9] bg-[#F1F5F9] px-3 text-[14px] font-semibold text-[#475569] outline-none placeholder:font-normal placeholder:text-[#98A2B3] disabled:opacity-100"
                />
                <div className="min-h-[18px] text-[12px] text-[#64748B]">
                  {matchedStudent ? (
                    <span className="inline-flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#E2E8F0] px-1.5 py-0.5 text-[11px] font-semibold text-[#334155]">
                        {matchedStudent.department}
                      </span>
                      <span>{matchedStudent.officialEmail || matchedStudent.personalEmail || matchedStudent.email}</span>
                      {matchedStudent.mobileNumber && <span>• {matchedStudent.mobileNumber}</span>}
                    </span>
                  ) : (
                    'This field is filled from the student record and cannot be edited.'
                  )}
                </div>
              </label>

              <label className="grid gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">Query category</span>
                <select
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[14px] text-[#253044] outline-none transition focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10"
                >
                  {QUERY_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>

              <label className="grid gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">Attach photo or file (optional)</span>
                <span className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[13px] text-[#667085] transition focus-within:border-[#1769E8] focus-within:ring-2 focus-within:ring-[#1769E8]/10">
                  <FileText size={17} className="shrink-0 text-[#2459D6]" />
                  <span className="min-w-0 flex-1 truncate">{newAttachment?.name || 'Choose photo or file'}</span>
                  <input
                    ref={newQueryFileInputRef}
                    type="file"
                    accept="image/*,.pdf,.doc,.docx"
                    onChange={handleNewQueryFile}
                    className="sr-only"
                  />
                </span>
              </label>

              <label className="grid gap-2 md:col-span-2">
                <span className="text-[14px] font-semibold text-[#344054]">Subject</span>
                <input
                  value={newSubject}
                  onChange={(event) => setNewSubject(event.target.value)}
                  placeholder="Briefly describe your issue"
                  maxLength={150}
                  className="h-[44px] w-full rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[14px] text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10"
                />
              </label>

              <label className="grid gap-2 md:col-span-2">
                <span className="text-[14px] font-semibold text-[#344054]">Query or issue</span>
                <textarea
                  value={newMessage}
                  onChange={(event) => setNewMessage(event.target.value)}
                  placeholder="Provide the details required for the administrator to assist you…"
                  rows={6}
                  maxLength={2000}
                  className="min-h-[132px] w-full resize-y rounded-[8px] border border-[#D5DEE9] bg-white p-3 text-[14px] leading-relaxed text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-[#E5EAF0] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="m-0 flex items-start gap-2 text-[13px] leading-relaxed text-[#718096] sm:items-center">
                <Mail size={16} className="mt-0.5 shrink-0 text-[#1769E8] sm:mt-0" />
                The administrator’s reply will be recorded here and communicated by email.
              </p>
              <button
                type="button"
                disabled={isSubmitting || !matchedStudent || !newSubject.trim() || !newMessage.trim()}
                onClick={handleCreateQuery}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#1769E8] px-5 text-[14px] font-bold text-white shadow-[0_7px_15px_rgba(23,105,232,.2)] transition hover:bg-[#125BC9] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
              >
                {isSubmitting ? 'Submitting…' : 'Submit query'} <ArrowRight size={16} />
              </button>
            </div>
          </section>
        </div>
      ) : (
        /* SCREEN 1: SUPPORT HISTORY TABLE */
        <div className="w-full max-w-[1200px] mx-auto">
          {/* Header Row */}
          <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[11px] font-bold tracking-wider text-[#2459D6] uppercase">
                MY QUERIES
              </span>
              <h2 className="text-[24px] font-bold text-[#0F172A] tracking-tight">
                Support History
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-medium text-[#64748B]">{tickets.length} tickets</span>
              <button
                type="button"
                onClick={() => setShowQueryForm(true)}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-[7px] bg-[#1769E8] px-4 text-[13px] font-bold text-white shadow-[0_5px_12px_rgba(23,105,232,.18)] transition hover:bg-[#125BC9]"
              >
                <Plus size={16} /> Raise New Query
              </button>
            </div>
          </div>

          {/* Table Card */}
          <div className="overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F1F3F7] text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                    <th className="px-6 py-4">TICKET ID</th>
                    <th className="px-6 py-4">SUBJECT</th>
                    <th className="px-6 py-4">CATEGORY</th>
                    <th className="px-6 py-4">RAISED</th>
                    <th className="px-6 py-4">STATUS</th>
                    <th className="px-6 py-4 text-center">REPLIES</th>
                    <th className="px-6 py-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F7]">
                  {filteredTickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      className="hover:bg-[#F8FAFC] transition cursor-pointer"
                      onClick={() => selectTicket(ticket.id)}
                    >
                      {/* Ticket ID */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            selectTicket(ticket.id)
                          }}
                          className="font-semibold text-[#2459D6] text-[13px] hover:underline cursor-pointer"
                        >
                          {ticket.id}
                        </button>
                      </td>

                      {/* Subject */}
                      <td className="px-6 py-4 font-semibold text-[#111827] text-[13px] max-w-[340px]">
                        <div className="truncate">{ticket.subject}</div>
                      </td>

                      {/* Category */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-[5px] text-[11px] font-medium bg-[#F1F5F9] text-[#475569]">
                          {ticket.category}
                        </span>
                      </td>

                      {/* Raised */}
                      <td className="px-6 py-4 whitespace-nowrap text-[12px] text-[#64748B]">
                        {ticket.raised}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {renderStatusBadge(ticket.status)}
                      </td>

                      {/* Replies count */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EBF5FF] text-[11.5px] font-semibold text-[#2459D6]">
                          {ticket.replies}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            selectTicket(ticket.id)
                          }}
                          className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-3 py-1 text-[12px] font-medium text-[#2459D6] hover:bg-[#F8FAFC] hover:border-[#2459D6] transition shadow-2xs"
                        >
                          View
                          <ArrowRight size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredTickets.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-[#64748B] text-[13px]">
                        No queries found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QueriesSupportPage
