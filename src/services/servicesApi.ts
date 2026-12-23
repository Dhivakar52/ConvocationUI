import axios from "axios";
import axiosInstance from "./axiosService";

export interface ApiResponse<T = unknown> {
  success?: boolean;
  message?: string;
  result?: T;
  Result?: string;
  data?: T;
  total_count?: number;
  total_pages?: number;
  [key: string]: unknown;
}

export interface LoginPayload {
  userName: string;
  password: string;
  isEncrypted?: boolean;
  loginType: number;
}

export interface ConvocationLoginPayload {
  userName: string;
  password: string;
  isEncrypted: boolean;
  loginType: number;
  userType: number;
}

export interface ConvocationScreen {
  screenId: number;
  screenCode: string;
  screenName: string;
  screenShortName: string;
  displayOrder: number;
  screenPath: string;
  screenIcon: string | null;
  parentScreenId: number | null;
}

export interface ConvocationUserAccess {
  roleId: number;
  roleName: string;
  roleShortName: string;
  screens: ConvocationScreen[];
}

export interface ConvocationUserDetails {
  userId: number;
  userTypeId: number;
  userName: string;
  email: string;
  userRefId: number;
  loginType: number;
}

export interface ConvocationProfileDetails {
  employeeId?: number;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  designation?: string;
  officialMailId?: string;
  profilePhotoPath?: string | null;
  [key: string]: unknown;
}

export interface ConvocationStudentInfo {
  success: boolean;
  statusCode: number;
  message: string;
  userDetails: ConvocationUserDetails;
  profileDetails: ConvocationProfileDetails | null;
  userAccess: ConvocationUserAccess[];
  studentStatusList: unknown[];
  LocationDetails: Record<string, unknown> | null;
}

export interface ConvocationLoginResponse {
  token?: string;
  refreshToken?: string;
  studentInfo?: ConvocationStudentInfo;
  status?: number;
  message?: string;
  [key: string]: unknown;
}

export interface ConvocationStaffListParams {
  searchText?: string;
  pageNo?: number;
  recordCount?: number;
  convocID?: number | null;
  studentID?: number | null;
  empID?: number | null;
  gradTypeID?: number | null;
  degID?: number | null;
  statusID?: number | null;
}

export interface ConvocationStudentListParams {
  searchText?: string;
  pageNo?: number;
  recordCount?: number;
  empId?: number | null;
  studentID?: number | null;
  statusID?: number | null;
}

export interface ConvocationStaffSeatMapParams {
  seatID?: number | null;
  empID?: number | null;
}

export interface ConvocationStaffNotificationParams {
  searchText?: string;
  pageNo?: number;
  recordCount?: number;
  notificationId?: number | null;
  studentId?: number | null;
  empId?: number | null;
}

export interface SaveStaffCertificateIssueParams {
  certificateissuestatus?: number | null;
  eventType?: number | null;
}

export interface CertificateIssueModel {
  student_id: number;
  is_certificate_issued: boolean;
  is_coe_handover: boolean;
  updated_by: number;
}

export type QueryParamValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryParamValue>;

const getAuthConfig = (
  token?: string,
  params?: QueryParams | URLSearchParams,
) => ({
  ...(params ? { params } : {}),
  ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
});

const serializeParams = (params?: QueryParams): URLSearchParams | undefined => {
  if (!params) return undefined;
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, value === null ? "" : String(value));
    }
  });
  return searchParams;
};

const getRequest = async <T = unknown>(
  endpoint: string,
  params?: QueryParams | URLSearchParams,
  token?: string,
): Promise<T> => {
  const response = await axiosInstance.get<T>(endpoint, {
    ...(params ? { params } : {}),
    ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
  });
  return response.data;
};

const postRequest = async <T = unknown>(
  endpoint: string,
  payload: unknown,
  token?: string,
  params?: QueryParams | URLSearchParams,
): Promise<T> => {
  const response = await axiosInstance.post<T>(
    endpoint,
    payload,
    getAuthConfig(token, params),
  );
  return response.data;
};

export async function login<T = ApiResponse>(
  payload: LoginPayload,
  endpoint: string = "KCLogin",
): Promise<T> {
  try {
    const response = await axiosInstance.post<T>(endpoint, payload);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData =
        error.response.data && typeof error.response.data === "object"
          ? error.response.data
          : {};
      return {
        ...responseData,
        status: error.response.status,
      } as T;
    }
    throw error;
  }
}

export async function convocationLogin(
  payload: ConvocationLoginPayload,
): Promise<ConvocationLoginResponse> {
  try {
    const response = await axiosInstance.post<ConvocationLoginResponse>(
      "convocationlogin",
      payload,
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const responseData =
        error.response.data && typeof error.response.data === "object"
          ? error.response.data
          : {};
      return {
        ...responseData,
        status: error.response.status,
      } as ConvocationLoginResponse;
    }
    throw error;
  }
}

export async function getStudentDetailWithCredential<T = ApiResponse>(
  params?: QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>("studentdetailwithcredential", params, token);
}

export async function getStudentDetailById<T = ApiResponse>(
  studentId: string | number,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "studentdetailwithcredential",
    { student_id: String(studentId) },
    token,
  );
}

export async function getPersonEnrollmentDetails<T = ApiResponse>(
  params: {
    personTypeId?: number;
    pageNo?: number;
    recordCount?: number;
    searchText?: string;
  },
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "personenrollmentdetails",
    {
      person_type_id: params.personTypeId ?? 1,
      page_no: params.pageNo ?? 1,
      record_count: params.recordCount ?? 10,
      search_text: params.searchText ?? "",
    },
    token,
  );
}

export async function getEnrollmentStatusCount<T = ApiResponse>(
  personTypeId: number = 1,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "enrollmentstatuscount",
    { person_type_id: personTypeId },
    token,
  );
}

export async function getEmployees<T = ApiResponse>(
  params?: QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>("employee", params, token);
}

export async function getFacultyTimetable<T = ApiResponse>(
  professorId: string | number,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "facultytimetable",
    { professorID: String(professorId) },
    token,
  );
}

export async function getFacultyAttendance<T = ApiResponse>(
  professorId: string | number,
  fromDate: string,
  toDate: string,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    `facultyattendance/${professorId}`,
    { fromDate, toDate },
    token,
  );
}

export async function getCourseSemByStaff<T = ApiResponse>(
  empId: string | number,
  fromDate: string,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "coursesembystaff",
    { p_emp_id: String(empId), p_from_date: fromDate },
    token,
  );
}

export async function getClassWiseStudentAttendance<T = ApiResponse>(
  params: {
    ProfessorId: string | number;
    Date: string;
    CourseId?: string | number;
    SemesterId?: string | number;
    SecId?: string | number;
  },
  token?: string,
): Promise<T> {
  const query: QueryParams = {
    ProfessorId: String(params.ProfessorId),
    Date: params.Date,
  };
  if (params.CourseId !== undefined && params.CourseId !== "") {
    query.CourseId = String(params.CourseId);
  }
  if (params.SemesterId !== undefined && params.SemesterId !== "") {
    query.SemesterId = String(params.SemesterId);
  }
  if (params.SecId !== undefined && params.SecId !== "") {
    query.SecId = String(params.SecId);
  }
  return getRequest<T>("classwisestudentattendance", query, token);
}

export async function getStudentTimetable<T = ApiResponse>(
  studentId: string | number,
  token?: string,
): Promise<T> {
  return getRequest<T>(`studenttimetable/${studentId}`, undefined, token);
}

export async function getStudentAttendanceSummary<T = ApiResponse>(
  studentId: string | number,
  fromDate: string,
  toDate: string,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "studentattendancesummary",
    { studentID: String(studentId), p_from_date: fromDate, p_to_date: toDate },
    token,
  );
}

export async function getStudentSubjectWiseAttendance<T = ApiResponse>(
  studentId: string | number,
  fromDate: string,
  toDate: string,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "studentsubjectwiseattendance",
    { p_student_id: String(studentId), p_from_date: fromDate, p_to_date: toDate },
    token,
  );
}

export async function getAcademicYears<T = ApiResponse>(
  token?: string,
): Promise<T> {
  return getRequest<T>("academicyear", undefined, token);
}

export async function getSections<T = ApiResponse>(
  token?: string,
): Promise<T> {
  return getRequest<T>("section", undefined, token);
}

export async function getDegrees<T = ApiResponse>(
  token?: string,
): Promise<T> {
  return getRequest<T>("degree", undefined, token);
}

export async function getPrograms<T = ApiResponse>(
  params?: QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>("program", serializeParams(params instanceof URLSearchParams ? undefined : params) ?? params, token);
}

export async function getInstitutions<T = ApiResponse>(
  token?: string,
): Promise<T> {
  return getRequest<T>("institution", undefined, token);
}

export async function getCampuses<T = ApiResponse>(
  token?: string,
): Promise<T> {
  return getRequest<T>("campus", undefined, token);
}

export async function getConvocationDashboard<T = ApiResponse>(
  params?: QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationdashboard",
    params instanceof URLSearchParams ? params : serializeParams(params),
    token,
  );
}

export async function getConvocationStudents<T = ApiResponse>(
  params?: QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationstudent",
    params instanceof URLSearchParams ? params : serializeParams(params),
    token,
  );
}

export async function getConvocationStaffGraduateList<T = unknown>(
  params?: ConvocationStaffListParams | QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationstaffgraduatelist",
    params instanceof URLSearchParams
      ? params
      : serializeParams(params as QueryParams | undefined),
    token,
  );
}

export async function getConvocationStaffGraduateById<T = unknown>(
  studentId: string | number,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    `convocationstaffgraduate/${encodeURIComponent(String(studentId))}`,
    undefined,
    token,
  );
}

export async function getConvocationStudentList<T = unknown>(
  params?: ConvocationStudentListParams | QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationstudentlist",
    params instanceof URLSearchParams
      ? params
      : serializeParams(params as QueryParams | undefined),
    token,
  );
}

export async function getConvocationStaffKitStatus<T = unknown>(
  params?: ConvocationStaffListParams | QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationstaffkitstatus",
    params instanceof URLSearchParams
      ? params
      : serializeParams(params as QueryParams | undefined),
    token,
  );
}

export async function getConvocationStaffSeatMap<T = unknown>(
  params?: ConvocationStaffSeatMapParams | QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationstaffseatmap",
    params instanceof URLSearchParams
      ? params
      : serializeParams(params as QueryParams | undefined),
    token,
  );
}

export async function getConvocationStaffNotification<T = unknown>(
  params?: ConvocationStaffNotificationParams | QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "convocationstaffnotification",
    params instanceof URLSearchParams
      ? params
      : serializeParams(params as QueryParams | undefined),
    token,
  );
}

export async function saveStaffCertificateIssue<T = number>(
  payload: CertificateIssueModel,
  params?: SaveStaffCertificateIssueParams | QueryParams | URLSearchParams,
  token?: string,
): Promise<T> {
  return postRequest<T>(
    "savestaffcertificateissue",
    payload,
    token,
    params instanceof URLSearchParams
      ? params
      : serializeParams(params as QueryParams | undefined),
  );
}

export async function getStudentConvocation<T = ApiResponse>(
  userId: string | number = 15,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "studentconvocation",
    { p_user_id: String(userId) },
    token,
  );
}

export async function getAuthPersonLog<T = ApiResponse>(
  id: string | number = 15,
  token?: string,
): Promise<T> {
  return getRequest<T>(`authpersonlog/${id}`, undefined, token);
}

export async function updateEnrollmentStatus<T = ApiResponse>(
  payload: unknown,
  token?: string,
): Promise<T> {
  return postRequest<T>("enrollmentstatus", payload, token);
}

export async function createOfferUrl<T = ApiResponse>(
  payload: unknown,
  token?: string,
): Promise<T> {
  return postRequest<T>("offerURL", payload, token);
}

export async function exchangeStudentCode<T = ApiResponse>(
  payload: unknown,
  token?: string,
): Promise<T> {
  return postRequest<T>("exchangecode", payload, token);
}

export async function exchangeFacultyCode<T = ApiResponse>(
  payload: unknown,
  token?: string,
): Promise<T> {
  return postRequest<T>("facultyexchangecode", payload, token);
}

export async function enrollAcsPerson<T = ApiResponse>(
  payload: unknown,
  token?: string,
): Promise<T> {
  return postRequest<T>("acspersonenrollment", payload, token);
}

const servicesApi = {
  login,
  convocationLogin,
  getStudentDetailWithCredential,
  getStudentDetailById,
  getPersonEnrollmentDetails,
  getEnrollmentStatusCount,
  getEmployees,
  getFacultyTimetable,
  getFacultyAttendance,
  getCourseSemByStaff,
  getClassWiseStudentAttendance,
  getStudentTimetable,
  getStudentAttendanceSummary,
  getStudentSubjectWiseAttendance,
  getAcademicYears,
  getSections,
  getDegrees,
  getPrograms,
  getInstitutions,
  getCampuses,
  getConvocationDashboard,
  getConvocationStudents,
  getConvocationStaffGraduateList,
  getConvocationStaffGraduateById,
  getConvocationStudentList,
  getConvocationStaffKitStatus,
  getConvocationStaffSeatMap,
  getConvocationStaffNotification,
  saveStaffCertificateIssue,
  getStudentConvocation,
  getAuthPersonLog,
  updateEnrollmentStatus,
  createOfferUrl,
  exchangeStudentCode,
  exchangeFacultyCode,
  enrollAcsPerson,
};

export default servicesApi;
