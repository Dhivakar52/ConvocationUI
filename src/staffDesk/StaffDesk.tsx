import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate } from 'react-router-dom'
import type { RootState } from '../redux/store'
import { resetUser } from '../redux/userSlice'
import { DEFAULT_FACULTY, FACULTY_LOGIN_CREDENTIALS, INITIAL_FACULTY_LIST } from './config/faculty'
import { DEFAULT_STAFF } from './config/staff'
import { StaffPortalPage } from './pages/StaffPortalPage'
import type { CertificateStatusMap } from './types/certificate'
import styles from './staff.css?inline'

function resolveDesk(auth: RootState['authSlice']) {
  if (auth.userType !== 'faculty') return null
  const demo = FACULTY_LOGIN_CREDENTIALS.find(account => account.netId === auth.staffDemoId)
  if (!demo && !(auth.token && Number(auth.enrol_status_id) >= 2)) return null

  // Only the three prototype rosters exist. Keep the actual login identity for other departments.
  const department = auth.department_name?.trim()
  const group = INITIAL_FACULTY_LIST.find(member => demo
    ? member.id === demo.facultyId
    : member.department.toLowerCase() === department?.toLowerCase()
  ) ?? DEFAULT_FACULTY
  const employeeId = String(auth.emp_id || auth.username || '')
  const faculty = demo ? group : {
    ...group,
    employeeId,
    name: [auth.first_name, auth.last_name].filter(Boolean).join(' ').trim() || auth.username || employeeId,
    department: department || group.department,
    designation: 'Faculty',
    email: auth.email || '',
    mobile: '',
  }
  const staff = demo?.netId === DEFAULT_STAFF.employeeId ? DEFAULT_STAFF : {
    name: faculty.name,
    employeeId: faculty.employeeId,
    role: faculty.designation,
    department: faculty.department,
    counter: `${faculty.department} Faculty Desk`,
    gate: 'Auditorium',
  }
  return { staff, faculty }
}

// Include a completed handover and one awaiting staff acknowledgement in the MCA demo.
const sampleHandovers: CertificateStatusMap = {
  EA2026010001: {
    issued: true, issuedAt: '11:15 AM', received: true, receivedAt: '11:16 AM',
    staffAcknowledged: true, staffAcknowledgedAt: '11:17 AM',
  },
  EA2026010002: {
    issued: true, issuedAt: '11:18 AM', received: true, receivedAt: '11:19 AM',
  },
}

function readStatuses(key: string): CertificateStatusMap {
  try {
    return JSON.parse(sessionStorage.getItem(key) || '{}') || {}
  } catch {
    return {}
  }
}

export default function StaffDesk() {
  const auth = useSelector((state: RootState) => state.authSlice)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const desk = resolveDesk(auth)
  const [root, setRoot] = useState<ShadowRoot | null>(null)
  // Isolate the Convocation styles from CampusTrust's global table and form resets.
  const attach = useCallback((host: HTMLDivElement | null) => {
    if (host) setRoot(host.shadowRoot ?? host.attachShadow({ mode: 'open' }))
  }, [])

  if (!desk) return <Navigate to="/" replace />
  const key = `staff-desk:certificates:${desk.staff.employeeId}`
  return (
    <div ref={attach}>
      {root && createPortal(<>
        <style>{styles}</style>
        <StaffPortalPage
          key={key}
          {...desk}
          certificateStatuses={{
            ...(auth.staffDemoId === DEFAULT_FACULTY.employeeId ? sampleHandovers : {}),
            ...readStatuses(key),
          }}
          onCertificateStatusChange={(number, status) => {
            sessionStorage.setItem(key, JSON.stringify({ ...readStatuses(key), [number]: status }))
          }}
          onLogout={() => {
            sessionStorage.removeItem(key)
            dispatch(resetUser())
            navigate('/', { replace: true })
          }}
        />
      </>, root)}
    </div>
  )
}
