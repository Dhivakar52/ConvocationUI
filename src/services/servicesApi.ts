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

export interface ConvocationStudentInfo {
  success: boolean;
  statusCode: number;
  message: string;
  userDetails: ConvocationUserDetails;
  profileDetails: Record<string, unknown> | null;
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

export interface ConvocationQueryAttachment {
  attachment_id: number;
  query_id: number;
  attachment_type_id: number | null;
  upload_type_id: number | null;
  original_attachment_name: string | null;
  attachment_file_type: string | null;
  attachment_size: number | null;
  attachment_name_guid: string | null;
  attachment_path: string | null;
}

export interface ConvocationQueryRecord {
  total_count: number;
  query_id: number;
  ticket_id: string | null;
  convocation_id: number | null;
  student_id: number | null;
  student_name: string | null;
  registration_no?: string | null;
  category_id: number | null;
  query_category: string | null;
  subject: string | null;
  description: string | null;
  status_id: number | null;
  query_status: string | null;
  is_admin_created?: boolean | null;
  created_by?: number | null;
  updated_by?: number | null;
  reply_count: number;
  query_attachments: ConvocationQueryAttachment[] | null;
}

export interface ConvocationQueryListParams {
  searchText?: string;
  pageNo?: number;
  recordCount?: number;
  queryID?: number;
  studentID?: number;
  categoryID?: number;
}

export interface ConvocationQueryDetailParams {
  studentID?: number;
  categoryID?: number;
}

export interface ConvocationLookupItem {
  lookup_id?: number;
  lookup_ref_id?: number;
  lookupref_id?: number;
  lookup_detail_id?: number;
  lookup_name?: string;
  lookup_value?: string;
  lookup_text?: string;
  lookup_code?: string;
  category_id?: number;
  id?: number;
  name?: string;
  label?: string;
  description?: string;
  [key: string]: unknown;
}

export interface SaveConvocationCommentAttachmentPayload {
  query_id: number;
  original_attachment_name: string;
  attachment_file_type: string;
  attachment_size: number;
  attachment_name_guid: string;
  attachment_path: string;
  created_by: number;
  updated_by: number;
}

export interface SaveConvocationCommentPayload {
  comment_id: number;
  parent_comment_id: number;
  query_id: number;
  commented_by: number;
  comments_text: string;
  created_by: number;
  updated_by: number;
  attachments: SaveConvocationCommentAttachmentPayload[];
}

export interface SaveConvocationQueryAttachmentPayload {
  upload_type_id: number;
  original_attachment_name: string;
  attachment_file_type: string;
  attachment_size: number;
  attachment_name_guid: string;
  attachment_path: string;
  created_by: number;
  updated_by: number;
}

export interface SaveConvocationQueryPayload {
  query_id: number;
  student_id: number;
  category_id: number;
  subject: string;
  description: string;
  status_id: number;
  is_admin_created: boolean;
  created_by: number;
  updated_by: number;
  attachments: SaveConvocationQueryAttachmentPayload[];
}

export interface ConvocationUploadFileResponse {
  originalFileName: string;
  fileNameGUID: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
}

export interface ConvocationQueryComment {
  comment_id: number;
  parent_comment_id: number | null;
  query_id: number;
  commented_by: number;
  commented_by_name: string | null;
  comments_text: string | null;
  created_by: number;
  commented_at: string | null;
  comment_attachments: ConvocationQueryAttachment[] | null;
}

export interface ConvocationQueryCommentsParams {
  queryid: number | string;
  commentid?: number | string;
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

const putRequest = async <T = unknown>(
  endpoint: string,
  payload: unknown,
  token?: string,
  params?: QueryParams | URLSearchParams,
): Promise<T> => {
  const response = await axiosInstance.put<T>(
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

export interface ConvocationDegreeProgramParams {
  degid?: number | string | null;
  programid?: number | string | null;
  isdegree?: boolean;
}

export interface ConvocationDegreeOptionItem {
  deg_id?: number;
  deg_name?: string;
  program_id?: number;
  program_name?: string;
  [key: string]: unknown;
}

export interface ConvocationDegreeProgramResponse {
  data?: ConvocationDegreeOptionItem[];
  [key: string]: unknown;
}

export async function getConvocationDegreeProgram<
  T = ConvocationDegreeProgramResponse,
>(params?: ConvocationDegreeProgramParams, token?: string): Promise<T> {
  const query: QueryParams = {
    isdegree: params?.isdegree ?? true,
  };
  if (
    params?.degid !== undefined &&
    params?.degid !== null &&
    String(params.degid).trim() !== ""
  ) {
    query.degid = String(params.degid);
  }
  if (
    params?.programid !== undefined &&
    params?.programid !== null &&
    String(params.programid).trim() !== ""
  ) {
    query.programid = String(params.programid);
  }

  return getRequest<T>("convocationdegreeprogram", query, token);
}

export interface ConvocationAdminRegDashboardParams {
  searchText?: string;
  pageNo?: number;
  recordCount?: number;
  userid: number | string;
  degid?: number | string | null;
  programid?: number | string | null;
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

export async function getConvocationAdminRegDashboard<T = ApiResponse>(
  params: ConvocationAdminRegDashboardParams,
  token?: string,
): Promise<T> {
  const query: QueryParams = {
    userid: String(params.userid),
  };
  if (params.searchText !== undefined) {
    query.searchText = params.searchText;
  }
  if (params.pageNo !== undefined && params.pageNo !== null) {
    query.pageNo = params.pageNo;
  }
  if (params.recordCount !== undefined && params.recordCount !== null) {
    query.recordCount = params.recordCount;
  }
  if (
    params.degid !== undefined &&
    params.degid !== null &&
    String(params.degid).trim() !== ""
  ) {
    query.degid = String(params.degid);
  }
  if (
    params.programid !== undefined &&
    params.programid !== null &&
    String(params.programid).trim() !== ""
  ) {
    query.programid = String(params.programid);
  }

  return getRequest<T>("convocationadminregdashboard", query, token);
}

export interface ConvocationAdminRegDashboardV1Params {
  p_user_id: number | string;
  p_student_id?: number | string | null;
  p_page_no?: number;
  p_record_count?: number;
  p_search_text?: string;
  p_deg_id?: number | string | null;
  p_prog_id?: number | string | null;
  p_study_mode_id?: number | string | null;
  p_photo_status_id?: number | string | null;
  p_login_status_id?: number | string | null;
  p_face_verified_status_id?: number | string | null;
  p_payment_status_id?: number | string | null;
  p_guest_status_id?: number | string | null;
  p_no_of_queries_id?: number | string | null;
  p_breakfast_status_id?: number | string | null;
  p_lunch_status_id?: number | string | null;
  p_hall_entry_status_id?: number | string | null;
  p_kit_issue_status_id?: number | string | null;
  p_sort_column?: string | null;
  p_sort_order?: 1 | 2 | "1" | "2" | null;
}

export async function getConvocationAdminRegDashboardV1<T = ApiResponse>(
  params: ConvocationAdminRegDashboardV1Params,
  token?: string,
): Promise<T> {
  const query: QueryParams = {
    p_user_id: String(params.p_user_id),
  };

  if (params.p_page_no !== undefined && params.p_page_no !== null) {
    query.p_page_no = params.p_page_no;
  }
  if (params.p_record_count !== undefined && params.p_record_count !== null) {
    query.p_record_count = params.p_record_count;
  }
  if (params.p_search_text !== undefined && params.p_search_text !== null) {
    const trimmed = String(params.p_search_text).trim();
    if (trimmed !== "") {
      query.p_search_text = trimmed;
    }
  }

  const optionalStringParams: Array<[keyof ConvocationAdminRegDashboardV1Params, string]> = [
    ["p_student_id", "p_student_id"],
    ["p_deg_id", "p_deg_id"],
    ["p_prog_id", "p_prog_id"],
    ["p_study_mode_id", "p_study_mode_id"],
    ["p_photo_status_id", "p_photo_status_id"],
    ["p_login_status_id", "p_login_status_id"],
    ["p_face_verified_status_id", "p_face_verified_status_id"],
    ["p_payment_status_id", "p_payment_status_id"],
    ["p_guest_status_id", "p_guest_status_id"],
    ["p_no_of_queries_id", "p_no_of_queries_id"],
    ["p_breakfast_status_id", "p_breakfast_status_id"],
    ["p_lunch_status_id", "p_lunch_status_id"],
    ["p_hall_entry_status_id", "p_hall_entry_status_id"],
    ["p_kit_issue_status_id", "p_kit_issue_status_id"],
    ["p_sort_column", "p_sort_column"],
    ["p_sort_order", "p_sort_order"],
  ];

  for (const [paramKey, queryKey] of optionalStringParams) {
    const val = params[paramKey];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      query[queryKey] = String(val).trim();
    }
  }

  return getRequest<T>("convocationadminregdashboard_v1", query, token);
}

export interface PaymentHistoryParams {
  userid: number | string;
  studentid: number | string;
}

export interface PaymentHistoryDashboard {
  total_payment_attempts?: number | null;
  successful_payments?: number | null;
  failed_payments?: number | null;
  cancelled_payments?: number | null;
  [key: string]: unknown;
}

export interface PaymentHistoryRecord {
  payment_id?: number | string | null;
  transaction_id?: string | null;
  order_id?: string | null;
  razorpay_payment_id?: string | null;
  razorpay_order_id?: string | null;
  amount?: number | string | null;
  payment_amount?: number | string | null;
  currency?: string | null;
  payment_status?: string | null;
  status?: string | null;
  payment_date?: string | null;
  payment_time?: string | null;
  created_date?: string | null;
  created_at?: string | null;
  failure_reason?: string | null;
  error_description?: string | null;
  remarks?: string | null;
  attempt_no?: number | string | null;
  [key: string]: unknown;
}

export interface PaymentHistoryResponse {
  dashboard?: PaymentHistoryDashboard | null;
  payment_history?: PaymentHistoryRecord[] | null;
  [key: string]: unknown;
}

export async function getPaymentHistory<T = PaymentHistoryResponse>(
  params: PaymentHistoryParams,
  token?: string,
): Promise<T> {
  return getRequest<T>(
    "paymenthistory",
    {
      userid: String(params.userid),
      studentid: String(params.studentid),
    },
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

export async function getConvocationQueries(
  params?: ConvocationQueryListParams,
  token?: string,
): Promise<ConvocationQueryRecord[]> {
  const query: QueryParams = {
    searchText: params?.searchText ?? "",
    pageNo: params?.pageNo ?? 1,
    recordCount: params?.recordCount ?? 10,
  };
  if (params?.queryID !== undefined) query.queryID = params.queryID;
  if (params?.studentID !== undefined) query.studentID = params.studentID;
  if (params?.categoryID !== undefined) query.categoryID = params.categoryID;

  return getRequest<ConvocationQueryRecord[]>("convocationquery", query, token);
}

export async function getConvocationQueryById(
  queryID: number | string,
  params?: ConvocationQueryDetailParams,
  token?: string,
): Promise<ConvocationQueryRecord[]> {
  const query: QueryParams = {};
  if (params?.studentID !== undefined) query.studentID = params.studentID;
  if (params?.categoryID !== undefined) query.categoryID = params.categoryID;

  return getRequest<ConvocationQueryRecord[]>(
    `convocationquerybyid/${queryID}`,
    Object.keys(query).length > 0 ? query : undefined,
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

export async function getConvocationQueryComments(
  params: ConvocationQueryCommentsParams,
  token?: string,
): Promise<ConvocationQueryComment[]> {
  const query: QueryParams = {
    queryid: String(params.queryid),
  };
  if (params.commentid !== undefined && params.commentid !== "") {
    query.commentid = String(params.commentid);
  }
  return getRequest<ConvocationQueryComment[]>(
    "convocationquerycomments",
    query,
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

export async function saveConvocationComment<T = ApiResponse>(
  payload: SaveConvocationCommentPayload,
  token?: string,
): Promise<T> {
  return postRequest<T>("saveconvocationcomments", payload, token);
}

export async function saveConvocationQuery<T = number>(
  payload: SaveConvocationQueryPayload,
  token?: string,
): Promise<T> {
  return postRequest<T>("saveconvocationquery", payload, token);
}

export async function updateConvocationQuery<T = number>(
  queryId: number | string,
  payload: SaveConvocationQueryPayload,
  token?: string,
): Promise<T> {
  return putRequest<T>(
    `updateconvocationquery/${encodeURIComponent(String(queryId))}`,
    payload,
    token,
  );
}

export async function getConvocationLookup(
  lookupRefId: number,
  token?: string,
): Promise<ConvocationLookupItem[]> {
  return getRequest<ConvocationLookupItem[]>(
    "convocationlookup",
    { lookupRefId },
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

export async function uploadConvocationFiles(
  files: File[],
  token?: string,
): Promise<ConvocationUploadFileResponse[]> {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append("files", file);
  });

  const response = await axiosInstance.post<ConvocationUploadFileResponse[]>(
    "upload",
    formData,
    token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  );
  return Array.isArray(response.data) ? response.data : [];
}

export interface StudentPhotoDownloadResult {
  blob: Blob;
  fileName: string;
}

const extractFilenameFromContentDisposition = (
  headerValue?: string | null,
): string | null => {
  if (!headerValue) return null;

  const utf8Match = /filename\*\s*=\s*UTF-8''([^;\r\n]+)/i.exec(headerValue);
  if (utf8Match?.[1]) {
    try {
      const decoded = decodeURIComponent(
        utf8Match[1].trim().replace(/^["']|["']$/g, ""),
      );
      const base = decoded.split(/[\\/]/).pop()?.trim();
      if (base) return base;
    } catch {
      // Fallback to standard filename= parsing
    }
  }

  const standardMatch = /filename\s*=\s*(?:"([^"]+)"|'([^']+)'|([^;\r\n]+))/i.exec(
    headerValue,
  );
  const rawName = (
    standardMatch?.[1] ||
    standardMatch?.[2] ||
    standardMatch?.[3] ||
    ""
  ).trim();
  if (!rawName) return null;
  const cleanName = rawName.split(/[\\/]/).pop()?.trim();
  return cleanName || null;
};

const extractBlobErrorMessage = async (
  blob: Blob,
  fallbackMessage: string,
): Promise<string> => {
  try {
    const text = (await blob.text()).trim();
    if (!text) return fallbackMessage;
    try {
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const msg = parsed.message ?? parsed.error ?? parsed.title ?? parsed.detail;
      if (typeof msg === "string" && msg.trim()) {
        return msg.trim();
      }
    } catch {
      if (!text.startsWith("<") && text.length <= 200) {
        return text;
      }
    }
  } catch {
    // Ignore blob read error
  }
  return fallbackMessage;
};

export async function fetchStudentBase64Photo(
  studentid: string | number,
  token?: string,
): Promise<StudentPhotoDownloadResult> {
  const trimmedId = String(studentid ?? "").trim();
  if (!trimmedId) {
    throw new Error("Student ID is required to download photo.");
  }

  try {
    const response = await axiosInstance.get<Blob>("fetchstudentbse64photo", {
      params: { studentid: trimmedId },
      responseType: "blob",
      headers: {
        Accept: "image/jpeg, image/*, application/octet-stream, */*",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    const rawBlob = response.data;
    if (!(rawBlob instanceof Blob) || rawBlob.size === 0) {
      throw new Error("Student photo is unavailable.");
    }

    const mimeType = (rawBlob.type || "").toLowerCase();
    if (
      mimeType.includes("application/json") ||
      mimeType.includes("text/plain") ||
      mimeType.includes("text/html")
    ) {
      const errorMsg = await extractBlobErrorMessage(
        rawBlob,
        "Student photo is unavailable.",
      );
      throw new Error(errorMsg);
    }

    const rawHeaders = response.headers as
      | (Record<string, unknown> & { get?: (name: string) => unknown })
      | undefined;
    const headerValue =
      typeof rawHeaders?.get === "function"
        ? rawHeaders.get("content-disposition")
        : (rawHeaders?.["content-disposition"] ??
          rawHeaders?.["Content-Disposition"]);
    const contentDisposition =
      typeof headerValue === "string" ? headerValue : undefined;

    const extractedName =
      extractFilenameFromContentDisposition(contentDisposition);
    const fallbackName = `${trimmedId}.jpeg`;
    let fileName = extractedName || fallbackName;
    if (!/\.(jpe?g|png|webp)$/i.test(fileName)) {
      fileName = `${fileName}.jpeg`;
    }

    const blob = rawBlob.type
      ? rawBlob
      : new Blob([rawBlob], { type: "image/jpeg" });

    return { blob, fileName };
  } catch (error: unknown) {
    if (
      error &&
      typeof error === "object" &&
      "response" in error &&
      (error as { response?: { data?: unknown } }).response?.data instanceof Blob
    ) {
      const errBlob = (error as { response: { data: Blob } }).response.data;
      const parsedMessage = await extractBlobErrorMessage(
        errBlob,
        "Failed to download student photo.",
      );
      throw new Error(parsedMessage);
    }
    throw error instanceof Error
      ? error
      : new Error("Failed to download student photo.");
  }
}

export async function previewConvocationFile(
  fileName: string,
  token?: string,
): Promise<Blob> {
  const response = await axiosInstance.get<Blob>("photopreview", {
    params: { fileName },
    responseType: "blob",
    ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
  });
  return response.data;
}

export async function downloadConvocationFile(
  fileName: string,
  token?: string,
): Promise<Blob> {
  const response = await axiosInstance.get<Blob>("download", {
    params: { fileName },
    responseType: "blob",
    ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
  });
  return response.data;
}

const isDirectFileUrl = (value: string): boolean =>
  /^(https?:\/\/|blob:|data:)/i.test(value.trim());

export async function fetchConvocationAttachmentBlob(
  attachment: ConvocationQueryAttachment,
  token?: string,
  mode: "preview" | "download" = "download",
): Promise<Blob> {
  const guid = (attachment.attachment_name_guid || "").trim();
  if (guid) {
    return mode === "preview"
      ? previewConvocationFile(guid, token)
      : downloadConvocationFile(guid, token);
  }

  const rawPath = (attachment.attachment_path || "").trim();
  if (!rawPath || !isDirectFileUrl(rawPath)) {
    throw new Error(
      "Attachment download identifier is unavailable for this file.",
    );
  }

  const response = await axiosInstance.get<Blob>(rawPath, {
    responseType: "blob",
    ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
  });
  return response.data;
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
  getConvocationDegreeProgram,
  getConvocationAdminRegDashboard,
  getConvocationAdminRegDashboardV1,
  getPaymentHistory,
  getConvocationStudents,
  getConvocationStaffGraduateList,
  getConvocationStaffGraduateById,
  getConvocationStudentList,
  getConvocationStaffKitStatus,
  getConvocationStaffSeatMap,
  getConvocationStaffNotification,
  saveStaffCertificateIssue,
  getConvocationQueries,
  getConvocationQueryById,
  getConvocationQueryComments,
  saveConvocationComment,
  saveConvocationQuery,
  updateConvocationQuery,
  getConvocationLookup,
  uploadConvocationFiles,
  fetchStudentBase64Photo,
  previewConvocationFile,
  downloadConvocationFile,
  fetchConvocationAttachmentBlob,
  getStudentConvocation,
  getAuthPersonLog,
  updateEnrollmentStatus,
  createOfferUrl,
  exchangeStudentCode,
  exchangeFacultyCode,
  enrollAcsPerson,
};

export default servicesApi;
