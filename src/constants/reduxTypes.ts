import type { StudentData } from "./commonTypes";

/* eslint-disable @typescript-eslint/no-explicit-any */
type INITIAL_STATE = {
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
