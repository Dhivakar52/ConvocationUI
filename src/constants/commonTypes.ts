import type { JSX } from "react";

interface VideoPreviewProps {
  stream?: MediaStream | null;
  buttonStyle?: string;
  videoPreviewStyle?: string;
  videoPlaybackStyle?: string;
  buttonContainerStyle?: string;
  mainContainerStyle?: string;
  videoContainerStyle?: string;
}

type IPERMISSIONS = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

const Tags = {
  terms_condition: 0,
  Instructions: 1,
  face_recognize: 2,
  success: 3,
} as const;

type T_SIDENAV = {
  icon: (isActive: boolean) => React.ReactNode;
  title: string;
  path: string;
  onClick: () => void;
  children?: T_SIDENAV[];
};
const USER_TYPE = {
  admin: "admin",
  student: "student",
} as const;

interface StudentData {
  portrait: string; // base64 encoded image string
  given_name: string;
  family_name: string;
  student_id: string;
  program: string;
  issue_date: string; // ISO date format (YYYY-MM-DD)
  academic_year: string; // format: "YYYY-YYYY"
  gender: ""; // based on the provided value
  date_of_birth: string; // format: "month day, YYYY"
  address: string;
  city: string;
  campus: string;
  degree: string;
  registration_no: string;
  graduation_type: string;
}

type DateRangeSummary = {
  total_periods: number;
  total_present: number;
  total_absent: number;
  total_late: number;
  total_spent_duration: string;
  attendance_avg: number;
};

export type PeriodSection = {
  total_periods: number;
  no_of_period: number;
  period_sec_id: number;
  period_name: string;
  course_name: string;
  professor: string;
  section_name: string;
  semester_code: string;
  block_name: string;
  floor_no: number;
  room: string;
  start_time: string;
  end_time: string;
  first_check_in: string | null;
  last_check_out: string | null;
  status: "Present" | "Absent" | "Late";
  period_duration: string;
  early_checkin: string | null;
  late_checkin: string | null;
  early_checkout: string | null;
  late_checkout: string | null;
  spent_duration: string | null;
  course: string;
};

type PeriodSectionCount = {
  total_periods: number;
  present_count: number;
  absent_count: number;
  late_count: number;
  total_spent_duration: string;
  spent_avg: number;
};

type PerDate = {
  total_count: number;
  attendance_date: string;
  day_name: string;
  period_section: PeriodSection[];
  period_section_count: PeriodSectionCount;
};

type AttendanceResponse = {
  date_range_summary: DateRangeSummary;
  per_date: PerDate[];
};

type AttendanceLog = {
  edge_name: string;
  time: string;
};

type ConvocationStudent = {
  no_of_student: number;
  student_id: number;
  student_name: string;
  campus_name: string;
  edge_id: string;
  institution: string;
  degree: string;
  program: string;
  registered: string;
  invited: string;
  invited_at: string | null;
  accepted: string;
  accepted_at: string | null;
  paid: string;
  paid_at: string | null;
  guest_count: number;
  bay_no: number;
  seat_no: number;
  certificate_received: string;
  certificate_received_at: string | null;
  attendance_logs: AttendanceLog[];
};
interface DataType {
  key: string;
  name: string;
  department: string;
  id: string | number;
  seat: string | number;
  campus: string;
  Attended: string;
  action: React.ReactNode;
  guest_count: string;
  bay_no: string;
  program: string;
  data: ConvocationStudent;
  status?: string;
  reason?: string;
  net_id?: string;
}
interface ConvoLog {
  key: string;
  name: string;
  net_id: string;
  edge: string;
  verified_at: string;
  status: string;
  action: JSX.Element;
}
// Types and Interfaces
interface GraduateStudent {
  id: string;
  name: string;
  rollNumber: string;
  program: string;
  department: string;
  graduationYear: number;
  cgpa: number;
  status: "eligible" | "pending" | "graduated" | "honors" | "probation";
  email: string;
  phone?: string;
  thesisTitle?: string;
  advisor?: string;
  achievements?: string[];
  attendancePercentage: number;
  creditsEarned: number;
  totalCredits: number;
  checkedIn?: boolean;
  checkedInAt?: string;
  lastCheckIn?: string;
  lastCheckOut?: string;
}

interface ConvocationStats {
  totalStudents: number;
  eligibleStudents: number;
  graduatedStudents: number;
  honorsStudents: number;
  pendingStudents: number;
  acceptedStudents: number;
}

interface ConvocationListProps {
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

interface PayloadItem {
  input_json: {
    edgeId: string;
    activityId: string | null;
    datasetName: string;
    personReferenceId: string;
  };
  output_json: {
    message: string;
    authorized: boolean;
    statusCode: number;
  };
}

interface DataItem {
  no_of_record: number;
  activity_id: null;
  activity: string;
  net_id: string;
  person: string;
  person_name: string;
  edge_name: string;
  verified: string;
  verified_time: string;
  status_code: string;
  reason: string;
  payload: PayloadItem[];
}

interface ApiResponse {
  page_no: number;
  record_count: number;
  total_records: number;
  data: DataItem[];
}

export type {
  VideoPreviewProps,
  IPERMISSIONS,
  T_SIDENAV,
  StudentData,
  AttendanceResponse,
  ConvocationStudent,
  DataType,
  ConvocationListProps,
  ConvocationStats,
  GraduateStudent,
  ApiResponse,
  ConvoLog,
};
export { Tags, USER_TYPE };
