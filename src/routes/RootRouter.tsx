import React, { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import type { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import StepperScreen from "../screens/StepperScreen";
import TermsAndConditionView from "../components/view/TermsAndConditionView";
import InstructionView from "../components/view/InstructionView";
import SuccessView from "../components/view/SuccessView";
import StudentInfoView from "../components/view/StudentInfoView";
import WalletView from "../components/view/WalletView";
import type { T_SIDENAV } from "../constants/commonTypes";
import { COLOR } from "../utils/colors";
import {
  AttendanceIcon2,
  PadIcon,
  UnionIcon,
  UserIcon,
  WalletIcon,
} from "../assets/icons";
import AdminDashboard from "../admin_screens/AdminDashboard";
import AdminStudentInfo from "../admin_screens/AdminStudentInfo";
import AdminCredential from "../admin_screens/AdminCredential";
import AdminTokenRegistration from "../admin_screens/AdminTokenRegistration";
import FaceDetectionView from "../components/view/FaceDetectionView";
import StudentAttendanceOverViewScreen from "../screens/StudentAttendanceOverViewScreen";
import ConvacationScreen from "../screens/ConvacationScreen";
import QRView from "../components/view/QRView";
import CheckinView from "../components/view/CheckinView";
import AttendanceScreen from "../faculty_screens/AttendanceScreen";
import TimeTableScreen from "../screens/TimeTableScreen";
import FacultyAttendanceScreen from "../faculty_screens/FacultyAttendanceScreen";
import DataStructureScreen from "../faculty_screens/DataStructureScreen";
import { TableOutlined } from "@ant-design/icons";
import WeeklyAttendance from "../faculty_screens/WeeklyAttendance";
import AdminConvocationLog from "../admin_screens/AdminConvocationLog";
import { PiStudent } from "react-icons/pi";
import AdminEnrolmentIdvs from "../admin_screens/AdminEnrolmentIdvs";
import { RxDashboard } from "react-icons/rx";
import { CgNotes } from "react-icons/cg";
import { SlCalender } from "react-icons/sl";
import { CiWavePulse1 } from "react-icons/ci";
import { ImTable2 } from "react-icons/im";
import AttendanceSummary from "../screens/AttendanceSummary";
// Lazy load screens
const LoginScreen = lazy(() => import("../screens/LoginScreen"));
const DashboardScreen = lazy(() => import("../screens/DashboardScreen"));

const RootRouter: React.FC = () => {
  const { token, userType, enrol_status_id } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const side_nav_data_for_student: T_SIDENAV[] = [
    {
      icon: (isActive) => (
        <>
          <UserIcon
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            height={20}
            style={{ marginLeft: "-3px" }}
          />
        </>
      ),
      onClick: () => {},
      title: "Student Info",
      path: "/student/dashboard",
    },
    {
      icon: (isActive) => (
        <>
          <WalletIcon
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            style={{ marginLeft: "-3px" }}
          />
        </>
      ),
      onClick: () => {},
      title: "Wallet",
      path: "/student/dashboard/wallet",
    },
    {
      icon: (isActive) => (
        <>
          {/* <img
            style={{ width: "20px", height: "20px" }}
            src={isActive ? timeTableWhite : timeTableBlack}
            alt="timetable"
          /> */}
          <TableOutlined
            height={24}
            style={{
              marginLeft: "-1px",
              color: isActive ? COLOR.white : COLOR.white,
              opacity: isActive ? 1 : 0.4,
            }}
          />
        </>
      ),
      onClick: () => {},
      title: "Time Table",
      path: "/student/dashboard/timetable",
    },
    {
      icon: (isActive) => (
        <>
          <AttendanceIcon2
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            style={{ marginLeft: "0px" }}
          />
        </>
      ),
      onClick: () => {},
      title: "Attendance",
      path: "/student/dashboard/attendance",
    },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <CheckinIcon
    //         color={COLOR.white}
    // opacity={isActive ? 1 : 0.4}
    //         height={21}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Check-In History",
    //   path: "/student/dashboard/checkin",
    // },
  ];

  const side_nav_data_for_admin: T_SIDENAV[] = [
    {
      icon: (isActive) => (
        <span>
          <RxDashboard
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            style={{ fontSize: 18 }}
          />
        </span>
      ),
      onClick: () => {},
      title: "Admin",
      path: "/admin/dashboard",
    },
    {
      icon: (isActive) => (
        <>
          <UnionIcon
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            height={20}
          />
        </>
      ),
      onClick: () => {},
      title: "Student Info",
      path: "/admin/dashboard/studentInfo",
    },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <FaRegAddressCard
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         style={{ fontSize: 19 }}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Credentials",
    //   path: "/admin/dashboard/credentials",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <FaRegUser
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         style={{ fontSize: 18 }}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Token Regeneration",
    //   path: "/admin/dashboard/tokenRegeneration",
    // },
    {
      icon: (isActive) => (
        <>
          <CgNotes
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            style={{ fontSize: 19 }}
          />
        </>
      ),
      onClick: () => {},
      title: "Enrolment & IDVS",
      path: "/admin/dashboard/enrolmrntIdvs",
    },
    {
      icon: (isActive) => (
        <>
          <PiStudent
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            size={22}
          />
        </>
      ),
      onClick: () => {},
      title: "Convocation",
      path: "/admin/dashboard/convocation",
    },
    {
      icon: (isActive) => (
        <>
          <PadIcon
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            height={19}
          />
        </>
      ),
      onClick: () => {},
      title: "Convocation Logs",
      path: "/admin/dashboard/convocation-log",
    },
  ];

  const side_nav_data_for_faculty: T_SIDENAV[] = [
    {
      icon: (isActive) => (
        <>
          <SlCalender
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            height={20}
            style={{ marginLeft: "-2px" }}
          />
        </>
      ),
      onClick: () => {},
      title: "Faculty Timetable",
      path: "/faculty/dashboard",
    },
    {
      icon: (isActive) => (
        <>
          <CiWavePulse1
            color={COLOR.white}
            opacity={isActive ? 1 : 0.4}
            style={{ fontSize: 22 }}
          />
        </>
      ),
      onClick: () => {},
      title: "Class Attendance",
      path: "/faculty/dashboard/data-structure",
    },
    {
      icon: (isActive) => (
        <>
          <ImTable2 color={COLOR.white} opacity={isActive ? 1 : 0.4} />
        </>
      ),
      onClick: () => {},
      title: "Weekly Attendance",
      path: "/faculty/dashboard/weekly-attendance",
    },
  ];

  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="p-5 text-black flex justify-left items-center">
            Loading
            <div className="loader"></div>
          </div>
        }
      >
        <Routes>
          {/* Login route - redirects based on userType */}
          <Route
            path="/"
            element={
              token && userType === "student" && Number(enrol_status_id) > 2 ? (
                <Navigate to={"/student/dashboard"} />
              ) : token &&
                userType === "student" &&
                Number(enrol_status_id) == 2 ? (
                <Navigate to={"/stepper/success"} />
              ) : token && userType == "faculty" ? (
                <Navigate to={"/faculty/dashboard"} />
              ) : token && userType == "admin" ? (
                <Navigate to={"/admin/dashboard"} />
              ) : (
                <LoginScreen />
              )
            }
          />

          {/* All protected routes */}
          <Route element={<ProtectedRoute token={token} userType={userType} />}>
            {/* StepperScreen with nested routes */}
            <Route path="/stepper" element={<StepperScreen />}>
              <Route index element={<TermsAndConditionView />} />
              <Route path="instructions" element={<InstructionView />} />
              <Route path="face" element={<FaceDetectionView />} />
              <Route path="success" element={<SuccessView />} />
              <Route path="qr" element={<QRView />} />
            </Route>

            {/* Student Dashboard */}
            <Route
              path="/student/dashboard"
              element={
                <DashboardScreen side_nav_data={side_nav_data_for_student} />
              }
            >
              <Route index element={<StudentInfoView />} />
              <Route
                path="attendance"
                element={<StudentAttendanceOverViewScreen />}
              />
              <Route path="wallet" element={<WalletView />} />
              <Route path="checkin" element={<CheckinView />} />
              <Route path="timetable" element={<TimeTableScreen />} />
              <Route
                path="attendance-summary"
                element={<AttendanceSummary />}
              />
            </Route>

            {/* Admin Dashboard */}
            <Route
              path="/admin/dashboard"
              element={
                <DashboardScreen side_nav_data={side_nav_data_for_admin} />
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="studentInfo" element={<AdminStudentInfo />} />
              <Route path="credentials" element={<AdminCredential />} />
              <Route
                path="tokenRegeneration"
                element={<AdminTokenRegistration />}
              />
              <Route path="enrolmrntIdvs" element={<AdminEnrolmentIdvs />} />
              <Route path="convocation" element={<ConvacationScreen />} />
              <Route path="convocation-log" element={<AdminConvocationLog />} />
            </Route>

            {/* faculty dashboard */}
            <Route
              path="/faculty/dashboard"
              element={
                <DashboardScreen side_nav_data={side_nav_data_for_faculty} />
              }
            >
              <Route index element={<FacultyAttendanceScreen />} />
              <Route path="attendance" element={<AttendanceScreen />} />
              <Route path="data-structure" element={<DataStructureScreen />} />
              <Route path="weekly-attendance" element={<WeeklyAttendance />} />
            </Route>
          </Route>

          {/* 404 route */}
          <Route path="*" element={<div>Page Not Found</div>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default RootRouter;
