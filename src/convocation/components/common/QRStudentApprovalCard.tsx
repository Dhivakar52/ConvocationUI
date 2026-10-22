import { CheckCircle2, Mail, MapPin, Phone, UserRoundCheck } from 'lucide-react'
import type { Student } from '../../types'
import { formatSeatNumber } from '../../utils'

interface QRStudentApprovalCardProps {
  student: Student
  onApprove: () => void
  actionDescription?: string
}

export function QRStudentApprovalCard({
  student,
  onApprove,
  actionDescription = 'Review the scanned student information before approving.',
}: QRStudentApprovalCardProps) {
  return (
    <section className="qr-student-card" aria-label="Scanned student information">
      <div className="qr-student-card-heading">
        <div className="qr-student-identity">
          {student.photoUrl ? (
            <img src={student.photoUrl} alt="" />
          ) : (
            <span>{student.avatar}</span>
          )}
          <div>
            <small>QR scan matched</small>
            <h4>{student.name}</h4>
            <p>{student.registrationNumber || student.id}</p>
          </div>
        </div>
        <span className="qr-student-verified">
          <UserRoundCheck size={14} /> Verified
        </span>
      </div>

      <div className="qr-student-details">
        <div>
          <small>Program</small>
          <strong>{student.program || student.department}</strong>
        </div>
        <div>
          <small>Level</small>
          <strong>{student.level || 'UG'} · {student.duration || '—'}</strong>
        </div>
        <div>
          <small>Attendance</small>
          <strong>{student.degreeMode || 'In-Person'}</strong>
        </div>
        <div>
          <small>Seat</small>
          <strong className="qr-detail-with-icon">
            <MapPin size={13} /> {formatSeatNumber(student.seatNumber || student.seat)}
          </strong>
        </div>
        <div>
          <small>Mobile</small>
          <strong className="qr-detail-with-icon">
            <Phone size={13} /> {student.mobileNumber || '—'}
          </strong>
        </div>
        <div>
          <small>Email</small>
          <strong className="qr-detail-with-icon">
            <Mail size={13} /> {student.officialEmail || student.email}
          </strong>
        </div>
      </div>

      <div className="qr-student-approval">
        <p>{actionDescription}</p>
        <button type="button" onClick={onApprove}>
          <CheckCircle2 size={16} /> Approve
        </button>
      </div>
    </section>
  )
}

export default QRStudentApprovalCard
