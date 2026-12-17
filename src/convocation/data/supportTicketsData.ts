import type { SupportTicket, TicketAttachment, TicketComment } from '../types'

const STORAGE_KEY = 'campustrust_convocation_support_tickets_v2'

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'QRY-2026-0151',
    subject: 'Seat number is not visible in my pass',
    category: 'Seating',
    raised: '27 Oct 2026, 02:15 PM',
    status: 'Responded',
    replies: 2,
    student: {
      name: 'Arun Menon',
      email: 'arun.menon@gmail.com',
      regNo: 'EA2211003010801',
      phone: '+91 98401 23456',
    },
    comments: [
      {
        id: 'msg-0151-1',
        senderRole: 'Student',
        senderName: 'Student',
        channel: 'Portal',
        timestamp: '27 Oct 2026, 02:15 PM',
        message:
          'My convocation pass shows the auditorium block, but the row and seat number are missing. Please check my allocation.',
      },
      {
        id: 'msg-0151-2',
        senderRole: 'Administrator',
        senderName: 'Administrator',
        channel: 'Email',
        timestamp: '27 Oct 2026, 03:05 PM',
        message:
          'Your seat has been allocated as Block A, Row A12, Seat 25. Please refresh the Seating Layout page to view it.',
      },
    ],
  },
  {
    id: 'QRY-2026-0148',
    subject: 'Payment completed but status is still pending',
    category: 'Payment',
    raised: '25 Oct 2026, 09:40 AM',
    status: 'Resolved',
    replies: 2,
    student: {
      name: 'Priya Sharma',
      email: 'priya.sharma@gmail.com',
      regNo: 'EA2211003010802',
      phone: '+91 97910 88921',
    },
    comments: [
      {
        id: 'msg-0148-1',
        senderRole: 'Student',
        senderName: 'Student',
        channel: 'Portal',
        timestamp: '25 Oct 2026, 09:40 AM',
        message:
          'I completed the gown fee payment of ₹1,500 via UPI (Ref: UPI/431209881234), but the convocation portal still shows payment pending. Please update my status.',
      },
      {
        id: 'msg-0148-2',
        senderRole: 'Administrator',
        senderName: 'Administrator',
        channel: 'Email',
        timestamp: '25 Oct 2026, 11:20 AM',
        message:
          'We have verified your transaction UPI/431209881234 with the payment gateway. Your gown fee status has been updated to Paid. Please check your registration desk status.',
      },
    ],
  },
  {
    id: 'QRY-2026-0142',
    subject: 'Unable to download my convocation pass',
    category: 'Convocation Pass',
    raised: '24 Oct 2026, 10:25 AM',
    status: 'Responded',
    replies: 2,
    student: {
      name: 'Rohan Gupta',
      email: 'rohan.gupta@srmist.edu.in',
      regNo: 'EA2211003010803',
      phone: '+91 94441 55678',
    },
    comments: [
      {
        id: 'msg-0142-1',
        senderRole: 'Student',
        senderName: 'Student',
        channel: 'Portal',
        timestamp: '24 Oct 2026, 10:25 AM',
        message:
          'When clicking the Download Pass button on the portal, it generates a blank file. I have verified my registration and photo submission.',
      },
      {
        id: 'msg-0142-2',
        senderRole: 'Administrator',
        senderName: 'Administrator',
        channel: 'Email',
        timestamp: '24 Oct 2026, 12:40 PM',
        message:
          'The pass generation cache has been cleared for your registration number. You can now download your digital pass from the student portal, or collect a physical pass from Registration Desk Counter 4.',
      },
    ],
  },
]

export function loadSupportTickets(): SupportTicket[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sanitized = parsed.filter(
          (t: SupportTicket) =>
            t.student?.regNo !== 'RA2211003010271' &&
            t.id !== 'RA2211003010271'
        )
        if (sanitized.length !== parsed.length) {
          saveSupportTickets(sanitized)
        }
        return sanitized.length > 0 ? sanitized : INITIAL_SUPPORT_TICKETS
      }
    }
  } catch (err) {
    console.error('Error loading support tickets from localStorage:', err)
  }
  return INITIAL_SUPPORT_TICKETS
}

export function saveSupportTickets(tickets: SupportTicket[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets))
  } catch (err) {
    console.error('Error saving support tickets to localStorage:', err)
  }
}

export function createSupportTicket(input: {
  subject: string
  category: string
  message: string
  student: SupportTicket['student']
  attachment?: TicketAttachment
  senderRole?: TicketComment['senderRole']
  senderName?: string
}): SupportTicket[] {
  const tickets = loadSupportTickets()
  const now = new Date()
  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now)
  const ticket: SupportTicket = {
    id: `QRY-${now.getFullYear()}-${String(now.getTime()).slice(-4)}`,
    subject: input.subject.trim(),
    category: input.category,
    raised: formattedDate,
    status: 'Open',
    replies: 1,
    student: input.student,
    comments: [
      {
        id: `msg-query-${now.getTime()}`,
        senderRole: input.senderRole || 'Student',
        senderName: input.senderName || input.student.name || 'Student',
        channel: 'Portal',
        timestamp: formattedDate,
        message: input.message.trim(),
        attachments: input.attachment ? [input.attachment] : undefined,
      },
    ],
  }
  const updatedTickets = [ticket, ...tickets]
  saveSupportTickets(updatedTickets)
  return updatedTickets
}

export function addReplyToTicket(
  ticketId: string,
  reply: {
    message: string
    senderName?: string
    channel?: 'Email' | 'Portal'
    attachments?: { name: string; size: string; type?: string; url?: string }[]
  }
): SupportTicket[] {
  const tickets = loadSupportTickets()
  const now = new Date()
  const formattedDate = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(now)

  const updatedTickets = tickets.map((ticket) => {
    if (ticket.id === ticketId) {
      const newComment: TicketComment = {
        id: `msg-${ticketId}-${Date.now()}`,
        senderRole: 'Administrator',
        senderName: reply.senderName || 'Administrator',
        channel: reply.channel || 'Email',
        timestamp: formattedDate,
        message: reply.message,
        attachments: reply.attachments,
      }
      const updatedComments = [...ticket.comments, newComment]
      return {
        ...ticket,
        comments: updatedComments,
        replies: updatedComments.length,
        status: 'Responded' as const,
      }
    }
    return ticket
  })

  saveSupportTickets(updatedTickets)
  return updatedTickets
}

export function updateTicketStatus(
  ticketId: string,
  status: SupportTicket['status']
): SupportTicket[] {
  const tickets = loadSupportTickets()
  const updated = tickets.map((t) => (t.id === ticketId ? { ...t, status } : t))
  saveSupportTickets(updated)
  return updated
}
