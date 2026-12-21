import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type {
  I_STUDENT,
  INITIAL_STATE,
  StudentDetailWithCredentialResponse,
} from "../constants/reduxTypes";
import type { StudentData } from "../constants/commonTypes";
import type { CertificateStatus } from "../staffDesk/types/certificate";

const initialState: INITIAL_STATE = {
  _id: "",
  email: "",
  token: "",
  refreshtoken: "",
  role: 3,
  userid: 0,
  username: "",
  userType: "",
  userDetail: [],
  enrol_status_id: 0,
  student_id: "",
  photo: "",
  Qr: "",
  student_Detail: undefined,
  studentDetailWithCredentialResponse: undefined,
  department_name: "",
  emp_id: "",
  ref_id: "",
  last_name: "",
  dob: "",
  dataset_name: "",
  userDetails: null,
  profileDetails: null,
  userAccess: [],
  studentStatusList: [],
  LocationDetails: null,
  activeRoleId: null,
  activeRoleName: "",
};

const authSlice = createSlice({
  name: "authSlice",
  initialState,
  reducers: {
    resetUser: () => initialState,
    // Persist handovers with the faculty session so all dashboard logout paths clear them.
    setStaffCertificate: (state, { payload }: PayloadAction<{ number: string; status: CertificateStatus }>) => {
      state.staffCertificates ??= {};
      state.staffCertificates[payload.number] = payload.status;
    },
    setUser: (state, action: PayloadAction<INITIAL_STATE>) => {
      return { ...state, ...action.payload };
    },
    setUserDetails: (state, action: PayloadAction<I_STUDENT>) => {
      return { ...state, userDetail: action.payload };
    },
    setEnrolmentStatus: (state, action: PayloadAction<number>) => {
      return { ...state, enrol_status_id: action.payload };
    },
    setImage: (state, action: PayloadAction<string>) => {
      return { ...state, photo: action.payload };
    },
    setQr: (state, action: PayloadAction<string>) => {
      return { ...state, Qr: action.payload };
    },
    setStudentInfo: (state, action: PayloadAction<StudentData>) => {
      return { ...state, student_Detail: action.payload };
    },
    setStudentDetailWithCredentialResponse: (
      state,
      action: PayloadAction<StudentDetailWithCredentialResponse>,
    ) => {
      return {
        ...state,
        studentDetailWithCredentialResponse: action.payload,
      };
    },
  },
});

export const {
  resetUser,
  setStaffCertificate,
  setUser,
  setUserDetails,
  setEnrolmentStatus,
  setImage,
  setQr,
  setStudentInfo,
  setStudentDetailWithCredentialResponse,
} = authSlice.actions;
export default authSlice.reducer;
