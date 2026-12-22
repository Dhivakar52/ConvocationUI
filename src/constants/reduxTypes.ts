import type { StudentData } from "./commonTypes";
import type { CertificateStatusMap } from "../staffDesk/types/certificate";
import type {
  ConvocationProfileDetails,
  ConvocationUserAccess,
  ConvocationUserDetails,
} from "../services/servicesApi";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type StudentDetailWithCredentialRecord = Partial<I_STUDENT> & {
  student_id?: string | number;
  stud_id?: string | number;
  student_ref_id?: string;
  enrollment_no?: string;
  prog_name?: string;
  acs_enrolled_date?: string;
  enrollment_date?: string;
  credential_issued_date?: string;
  issue_date?: string;
  dob?: string;
  photo_base64?: string | null;
  first_name?: string;
  last_name?: string;
  semester?: string | number;
  section?: string;
  section_name?: string;
  institution?: string;
  institution_name?: string;
  enrolled?: string | boolean | number;
};

export type StudentDetailWithCredentialResponse = {
  data?: StudentDetailWithCredentialRecord[];
  page_no?: number;
  record_count?: number;
  total_count?: number;
  total_pages?: number;
  [key: string]: unknown;
};

type INITIAL_STATE = {
  staffCertificates?: CertificateStatusMap;
  _id?: string;
  email?: string;
  token?: string;
  refreshtoken?: string;
  role?: number;
  userid?: number;
  username?: string;
  userType?: "admin" | "student" | "faculty" | "";
  userDetail?: I_STUDENT | I_STUDENT[];
  enrol_status_id?: number;
  student_id?: string;
  photo?: string;
  Qr?: string;
  student_Detail?: StudentData;
  studentDetailWithCredentialResponse?: StudentDetailWithCredentialResponse;
  department_name?: string;
  first_name?: string;
  prof_photo_path?: string;
  inst_name?: string;
  emp_id?: string;
  usertype?: string;
  ref_id?: string;
  last_name?: string;
  dob?: string;
  dataset_name?: string;
  userDetails?: ConvocationUserDetails | null;
  profileDetails?: ConvocationProfileDetails | null;
  userAccess?: ConvocationUserAccess[];
  studentStatusList?: unknown[];
  LocationDetails?: Record<string, unknown> | null;
  activeRoleId?: number | null;
  activeRoleName?: string;
};

interface Skillset {
  // Define properties based on the actual structure in skillset array
  // Update with real properties once available
  [key: string]: any;
}

interface I_STUDENT {
  aadhar_no: string;
  abc_id: string;
  academic_year: string;
  address: string;
  anti_ragging_no: string;
  application_no: string;
  blood_group: string;
  campus: string;
  caste: string;
  city: string;
  community: string;
  country: string | null;
  current_semester: string | null;
  date_of_birth: string;
  degree: string;
  district: string;
  emerg_mobile_no: string;
  enrollment_status: string;
  father_mobileno: string;
  father_name: string;
  gender: string;
  graduation_type: string;
  hostel: string | null;
  mother_mobileno: string | null;
  mother_name: string;
  officialmail_id: string;
  personalmail_id: string | null;
  photo: string | null;
  pincode: string;
  program: string;
  program_section: string | null;
  registration_no: string;
  religion: string;
  role: string;
  scholarship: string | null;
  scholarship_name: string | null;
  skillset: Skillset[];
  specialization: string | null;
  state: string;
  stud_mobile_no: string;
  student_digital_id: string | null;
  student_name: string;
  transport: string | null;
}

export type { INITIAL_STATE, I_STUDENT };
