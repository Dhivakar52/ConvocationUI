import { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import { ConfigProvider } from 'antd'
import { StyleProvider } from 'antd-style'
import type { RootState } from '../redux/store'
import { setStaffCertificate } from '../redux/userSlice'
import { DEFAULT_FACULTY, INITIAL_FACULTY_LIST } from './config/faculty'
import { StaffPortalPage } from './pages/StaffPortalPage'
import { parsePositiveInt } from '../convocation/api/convocationStaff'
import { COLOR } from '../utils/colors'
import appStyles from '../index.css?inline'
import styles from './staff.css?inline'

function resolveDesk(auth: RootState['authSlice']) {
  // Login supplies the staff identity. The assigned graduate groups remain prototype data.
  const department = auth.department_name?.trim()
  const group = INITIAL_FACULTY_LIST.find(member =>
    member.department.toLowerCase() === department?.toLowerCase()
  ) ?? DEFAULT_FACULTY
  const employeeId = String(auth.emp_id || auth.username || '')
  return {
    ...group,
    employeeId,
    name: [auth.first_name, auth.last_name].filter(Boolean).join(' ').trim() || auth.username || employeeId,
    department: department || group.department,
    designation: 'Faculty',
    email: auth.email || '',
    mobile: '',
  }
}

export default function StaffDesk() {
  const auth = useSelector((state: RootState) => state.authSlice)
  const dispatch = useDispatch()
  const [root, setRoot] = useState<ShadowRoot | null>(null)
  const popupContainerRef = useRef<HTMLDivElement | null>(null)
  // Isolate the Convocation styles from CampusTrust's global table and form resets.
  const attach = useCallback((host: HTMLDivElement | null) => {
    if (host) setRoot(host.shadowRoot ?? host.attachShadow({ mode: 'open' }))
  }, [])

  const faculty = resolveDesk(auth)
  const empId =
    parsePositiveInt(auth.emp_id) ??
    parsePositiveInt(auth.profileDetails?.employeeId) ??
    parsePositiveInt(auth.userDetails?.userRefId) ??
    undefined
  const updatedBy =
    parsePositiveInt(auth.userid) ??
    parsePositiveInt(auth.userDetails?.userId) ??
    empId ??
    0

  return (
    <div ref={attach}>
      {root && createPortal(
        <>
          <style>{appStyles}</style>
          <style>{styles}</style>
          <StyleProvider container={root} hashPriority="high">
            <ConfigProvider
              getPopupContainer={() =>
                popupContainerRef.current ?? (root as unknown as HTMLElement)
              }
              theme={{
                token: {
                  colorPrimary: COLOR.darkBlue,
                  fontFamily: '"Geist", sans-serif',
                },
                components: {
                  Tag: {
                    borderRadiusSM: 4,
                  },
                },
              }}
            >
              <StaffPortalPage
                key={faculty.employeeId}
                faculty={faculty}
                empId={empId}
                updatedBy={updatedBy}
                token={auth.token || undefined}
                certificateStatuses={auth.staffCertificates}
                onCertificateStatusChange={(number, status) =>
                  dispatch(setStaffCertificate({ number, status }))
                }
              />
              <div ref={popupContainerRef} />
            </ConfigProvider>
          </StyleProvider>
        </>,
        root,
      )}
    </div>
  )
}
