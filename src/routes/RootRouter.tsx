import React, { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import type { RootState } from "../redux/store";
import { useSelector } from "react-redux";
import { v1 as uuidv1, v4 as uuidv4 } from "uuid";
import StepperScreen from "../screens/StepperScreen";
import TermsAndConditionView from "../components/view/TermsAndConditionView";
import InstructionView from "../components/view/InstructionView";
import SuccessView from "../components/view/SuccessView";
import StudentInfoView from "../components/view/StudentInfoView";
import WalletView from "../components/view/WalletView";
import type { T_SIDENAV } from "../constants/commonTypes";
import { COLOR } from "../utils/colors";
import { UserIcon, WalletIcon } from "../assets/icons";
import AdminDashboard from "../admin_screens/AdminDashboard";
import AdminConvocationDashboard from "../admin_screens/AdminDashboard/AdminDashboard";
import AdminStudentInfo from "../admin_screens/AdminStudentInfo";
import AdminFacultyInfo from "../admin_screens/AdminFacultyInfo";
import AdminDefaulterReport from "../admin_screens/AdminDefaulterReport";
import AdminCredential from "../admin_screens/AdminCredential";
import AdminTokenRegistration from "../admin_screens/AdminTokenRegistration";
import FaceDetectionView from "../components/view/FaceDetectionView";
import StudentAttendanceOverViewScreen from "../screens/StudentAttendanceOverViewScreen";
import ConvacationScreen from "../screens/ConvacationScreen";
import ConvocationInviteScreen from "../screens/ConvocationInviteScreen";
import QRView from "../components/view/QRView";
import CheckinView from "../components/view/CheckinView";
import AttendanceScreen from "../faculty_screens/AttendanceScreen";
import TimeTableScreen from "../screens/TimeTableScreen";
import FacultyAttendanceScreen from "../faculty_screens/FacultyAttendanceScreen";
import DataStructureScreen from "../faculty_screens/DataStructureScreen";
import { TableOutlined } from "@ant-design/icons";
import WeeklyAttendance from "../faculty_screens/WeeklyAttendance";
import FacultyInfoScreen from "../faculty_screens/FacultyInfoScreen";
import AdminEnrolmentIdvs from "../admin_screens/AdminEnrolmentIdvs";
import { CiWavePulse1 } from "react-icons/ci";
import { PiStudent } from "react-icons/pi";
import AttendanceSummary from "../screens/AttendanceSummary";
import { redirect_url } from "../utils/api";
import AdminStudentReg from "../admin_screens/AdminStudentReg";
import AdminConvocationPortal from "../admin_screens/AdminConvocationPortal";
import FacultyConvocationPortal from "../faculty_screens/FacultyConvocationPortal";
import { staffPages } from "../staffDesk/navigation";
import ConvocationLoader from "../components/Loader/ConvocationLoader";
import {
  buildDynamicSidebarMenu,
  getAuthorizedScreens,
  getDefaultLandingPath,
  normalizeScreenPath,
} from "../utils/dynamicMenu";
import ScreenUnavailableView from "../components/view/ScreenUnavailableView";
import RegistrationDashboardPage from "../convocation/pages/RegistrationDashboard/RegistrationDashboardPage";
import UserListPage from "../convocation/pages/UserList/UserListPage";
import type { ConvocationUserAccess } from "../services/servicesApi";
import {
  Armchair,
  Award,
  ClipboardCheck,
  Coffee,
  Headphones,
  CalendarCheck2,
  PackageCheck,
  Shirt,
  UserCog,
  Users,
} from "lucide-react";
// Lazy load screens
const LoginScreen = lazy(() => import("../screens/LoginScreen"));
const StaffDesk = lazy(() => import("../staffDesk/StaffDesk"));
const DashboardScreen = lazy(() => import("../screens/DashboardScreen"));

const realm_id = (type: "old" | "new") => {
  switch (type) {
    case "new":
      return "ec6c4799-2222-4bbf-886b-63f1ea78b95d";
    case "old":
      return "c771c314-6795-4e4b-b667-b25609b10352";
    default:
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      "";
  }
};

const IDV_AUTH_URL = `https://idv-authserver.dev-quantum.necdp.com/realms/${realm_id("new")}/protocol/openid-connect/auth`;

const IdvRedirect: React.FC<{ loginHint?: string }> = ({ loginHint }) => {
  useEffect(() => {
    if (!loginHint) return;

    const baseRedirectUrl = redirect_url({ type: "new" });
    const client_id = (type: "old" | "new") => {
      switch (type) {
        case "old":
          return "srmtnt";
        case "new":
          return "srmcampus";
        default:
          return "srmtnt";
      }
    };
    const redirectUrl = `${IDV_AUTH_URL}?client_id=${client_id("new")}&redirect_uri=${baseRedirectUrl}&response_type=code&scope=openid%20profile%20id_verification&state=${uuidv4()}&nonce=${uuidv1()}&login_hint=${loginHint}`;

    window.location.href = redirectUrl;
  }, [loginHint]);

  return (
    <ConvocationLoader
      mode="fullscreen"
      message="Redirecting to Verification"
      subMessage="Please wait..."
    />
  );
};

const LoginRoute: React.FC<{
  token: string | undefined;
  userType?: "admin" | "student" | "faculty" | "test_admin" | "";
  enrol_status_id?: number;
  student_id?: string;
  emp_id?: string;
  userAccess?: ConvocationUserAccess[];
}> = ({ token, userType, enrol_status_id, student_id, emp_id, userAccess }) => {
  if (!token) return <LoginScreen />;

  const dynamicLanding = getDefaultLandingPath(userAccess);
  if (dynamicLanding) {
    return <Navigate to={dynamicLanding} replace />;
  }

  if (userType === "student") {
    if (enrol_status_id == null || Number(enrol_status_id) < 2) {
      return <IdvRedirect loginHint={student_id} />;
    }

    if (Number(enrol_status_id) === 2 || Number(enrol_status_id) === 3) {
      return <Navigate to="/stepper/success" replace />;
    }

    if (Number(enrol_status_id) > 3) {
      return <Navigate to="/student/dashboard" replace />;
    }
  }

  if (userType === "faculty") {
    if (enrol_status_id == null || Number(enrol_status_id) < 2) {
      return <IdvRedirect loginHint={emp_id} />;
    }

    if (Number(enrol_status_id) >= 2) {
      return <Navigate to="/faculty/dashboard" replace />;
    }
  }

  if (userType === "admin" || userType === "test_admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <LoginScreen />;
};

const RootRouter: React.FC = () => {
  const {
    token,
    userType,
    enrol_status_id,
    student_id,
    emp_id,
    userAccess,
    activeRoleId,
    role,
  } = useSelector((state: RootState) => state.authSlice);
  const effectiveRoleId = activeRoleId ?? userAccess?.[0]?.roleId ?? role;
  const dynamicNav = buildDynamicSidebarMenu(userAccess, effectiveRoleId);
  const hasDynamicNav = dynamicNav.length > 0;
  const authorizedScreens = getAuthorizedScreens(userAccess);
  const dynamicLandingPath = getDefaultLandingPath(userAccess);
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
      onClick: () => { },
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
      onClick: () => { },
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
      onClick: () => { },
      title: "Time Table",
      path: "/student/dashboard/timetable",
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
      onClick: () => { },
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
    // {
    //   icon: (isActive) => (
    //     <span>
    //       <RxDashboard
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         style={{ fontSize: 18 }}
    //       />
    //     </span>
    //   ),
    //   onClick: () => {},
    //   title: "Admin",
    //   path: "/admin/dashboard",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <UnionIcon
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         height={20}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Student",
    //   path: "/admin/dashboard/studentInfo",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <UserIcon
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         height={20}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Faculty",
    //   path: "/admin/dashboard/facultyInfo",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <TableOutlined
    //         style={{
    //           color: COLOR.white,
    //           opacity: isActive ? 1 : 0.4,
    //           fontSize: 18,
    //         }}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Attendance Exceptions",
    //   path: "/admin/dashboard/defaulter-report",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <UsergroupAddOutlined
    //         height={30}
    //         width={30}
    //         style={{
    //           marginLeft: "-1px",
    //           color: isActive ? COLOR.white : COLOR.white,
    //           opacity: isActive ? 1 : 0.4,
    //         }}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Student Reg",
    //   path: "/admin/dashboard/student-reg",
    // },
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
    // {
    //   icon: (isActive) => (
    //     <>
    //       <CgNotes
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         style={{ fontSize: 19 }}
    //       />
    //     </>
    //   ),
    //   onClick: () => {},
    //   title: "Enrolment & IDVS",
    //   path: "/admin/dashboard/enrolmrntIdvs",
    // },
    {
      icon: (isActive) => (
        <PiStudent color={COLOR.white} opacity={isActive ? 1 : 0.4} size={22} />
      ),
      onClick: () => { },
      title: "Convocation",
      path: "/admin/dashboard/convocation",
      children: [
        {
          icon: () => <Users size={15} color={COLOR.white} />,
          title: "Student List",
          path: "/admin/dashboard/convocation/students",
          onClick: () => { },
        },
        {
          icon: () => <Armchair size={15} color={COLOR.white} />,
          title: "Seat List",
          path: "/admin/dashboard/convocation/seats",
          onClick: () => { },
        },
        {
          icon: () => <ClipboardCheck size={15} color={COLOR.white} />,
          title: "Registration Desk",
          path: "/admin/dashboard/convocation/registration-desk",
          onClick: () => { },
        },
        {
          icon: () => <CalendarCheck2 size={15} color={COLOR.white} />,
          title: "Attendance",
          path: "/admin/dashboard/convocation/attendance",
          onClick: () => { },
        },
        {
          icon: () => <Shirt size={15} color={COLOR.white} />,
          title: "Gown Issuance",
          path: "/admin/dashboard/convocation/gown",
          onClick: () => { },
        },
        {
          icon: () => <Coffee size={15} color={COLOR.white} />,
          title: "Refreshments",
          path: "/admin/dashboard/convocation/refreshments",
          onClick: () => { },
        },
        {
          icon: () => <Award size={15} color={COLOR.white} />,
          title: "Certificate Bundle",
          path: "/admin/dashboard/convocation/certificates",
          onClick: () => { },
        },
        {
          icon: () => <PackageCheck size={15} color={COLOR.white} />,
          title: "Assign Bundle ID",
          path: "/admin/dashboard/convocation/assign-bundle",
          onClick: () => { },
        },
        {
          icon: () => <Headphones size={15} color={COLOR.white} />,
          title: "Queries and Supports",
          path: "/admin/dashboard/convocation/queries",
          onClick: () => { },
        },
      ],
    },
    {
      icon: (isActive) => (
        <PiStudent color={COLOR.white} opacity={isActive ? 1 : 0.4} size={22} />
      ),
      onClick: () => { },
      title: "Convocation Invite",
      path: "/admin/dashboard/convocation-invite",
    },
    {
      icon: (isActive) => (
        <UserCog color={COLOR.white} opacity={isActive ? 1 : 0.45} size={18} />
      ),
      onClick: () => { },
      title: "User List",
      path: "/admin/dashboard/user-list",
    },
  ];

  const userListMenuItem: T_SIDENAV = {
    icon: (isActive) => (
      <UserCog color={COLOR.white} opacity={isActive ? 1 : 0.45} size={18} />
    ),
    onClick: () => { },
    title: "User List",
    path: "/admin/dashboard/user-list",
  };

  const adminSideNav: T_SIDENAV[] = hasDynamicNav
    ? [
        ...dynamicNav,
        ...(dynamicNav.some(
          (item) => item.path === "/admin/dashboard/user-list",
        )
          ? []
          : [userListMenuItem]),
      ]
    : side_nav_data_for_admin;

  const side_nav_data_for_faculty: T_SIDENAV[] = [
    // {
    //   icon: (isActive) => (
    //     <UserIcon
    //       color={COLOR.white}
    //       opacity={isActive ? 1 : 0.4}
    //       height={20}
    //     />
    //   ),
    //   onClick: () => { },
    //   title: "Faculty Dashboard",
    //   path: "/faculty/dashboard",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <SlCalender
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         height={20}
    //       />
    //     </>
    //   ),
    //   onClick: () => { },
    //   title: "Faculty Timetable",
    //   path: "/faculty/dashboard/timetable",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <CiWavePulse1
    //         color={COLOR.white}
    //         opacity={isActive ? 1 : 0.4}
    //         style={{ fontSize: 22 }}
    //       />
    //     </>
    //   ),
    //   onClick: () => { },
    //   title: "Class Attendance",
    //   path: "/faculty/dashboard/data-structure",
    // },
    // {
    //   icon: (isActive) => (
    //     <>
    //       <ImTable2 color={COLOR.white} opacity={isActive ? 1 : 0.4} />
    //     </>
    //   ),
    //   onClick: () => { },
    //   title: "Weekly Attendance",
    //   path: "/faculty/dashboard/weekly-attendance",
    // },
  ];

  const staffDeskMenu: T_SIDENAV = {
    title: "Convocation Staff Desk",
    path: "/staff",
    icon: (active) => <PackageCheck size={20} color={COLOR.white} opacity={active ? 1 : 0.4} />,
    onClick: () => { },
    children: staffPages.map(({ id, label, icon: PageIcon }) => ({
      title: label,
      path: `/staff/${id}`,
      icon: () => <PageIcon size={15} color={COLOR.white} />,
      onClick: () => { },
    })),
  };

  return (
    <BrowserRouter>
      <Suspense fallback={<ConvocationLoader mode="fullscreen" />}>
        <Routes>
          {/* Login route - redirects based on userType */}
          <Route
            path="/"
            element={
              <LoginRoute
                token={token}
                userType={userType}
                enrol_status_id={enrol_status_id}
                student_id={student_id}
                emp_id={emp_id}
                userAccess={userAccess}
              />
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
                <DashboardScreen
                  side_nav_data={
                    hasDynamicNav ? dynamicNav : side_nav_data_for_student
                  }
                />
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
              element={<DashboardScreen side_nav_data={adminSideNav} />}
            >
              <Route index element={<AdminDashboard />} />
              <Route path="studentInfo" element={<AdminStudentInfo />} />
              <Route path="facultyInfo" element={<AdminFacultyInfo />} />
              <Route
                path="facultyInfo/attendance"
                element={<WeeklyAttendance />}
              />
              <Route
                path="facultyInfo/class-attendance"
                element={<DataStructureScreen />}
              />
              <Route
                path="facultyInfo/timetable"
                element={<FacultyAttendanceScreen />}
              />
              <Route
                path="defaulter-report"
                element={<AdminDefaulterReport />}
              />
              <Route
                path="studentInfo/attendance"
                element={<StudentAttendanceOverViewScreen />}
              />
              <Route
                path="studentInfo/timetable"
                element={<TimeTableScreen />}
              />
              <Route path="credentials" element={<AdminCredential />} />
              <Route path="student-reg" element={<AdminStudentReg />} />
              <Route
                path="tokenRegeneration"
                element={<AdminTokenRegistration />}
              />
              <Route path="enrolmrntIdvs" element={<AdminEnrolmentIdvs />} />
              <Route
                path="registration-dashboard"
                element={<RegistrationDashboardPage />}
              />
              <Route path="user-list" element={<UserListPage />} />
              <Route
                path="convocation-invite"
                element={<ConvocationInviteScreen />}
              />
              <Route
                path="convocation"
                element={<AdminConvocationDashboard />}
              />
              <Route
                path="convocation/students"
                element={<AdminConvocationPortal defaultPage="Student List" />}
              />
              <Route
                path="convocation/seats"
                element={<AdminConvocationPortal defaultPage="Seat List" />}
              />
              <Route
                path="convocation/registration-desk"
                element={
                  <AdminConvocationPortal defaultPage="Registration Desk" />
                }
              />
              <Route
                path="convocation/attendance"
                element={<AdminConvocationPortal defaultPage="Attendance" />}
              />
              <Route
                path="convocation/gown"
                element={
                  <AdminConvocationPortal defaultPage="Gown Receive and return" />
                }
              />
              <Route
                path="convocation/refreshments"
                element={<AdminConvocationPortal defaultPage="Refreshments" />}
              />
              <Route
                path="convocation/certificates"
                element={
                  <AdminConvocationPortal defaultPage="Certificate Bundle" />
                }
              />
              <Route
                path="convocation/assign-bundle"
                element={<AdminConvocationPortal defaultPage="Assign Bundle ID" />}
              />
              <Route
                path="convocation/queries"
                element={
                  <AdminConvocationPortal defaultPage="Queries and Supports" />
                }
              />
              <Route
                path="convocation/support"
                element={
                  <AdminConvocationPortal defaultPage="Queries and Supports" />
                }
              />
              <Route
                path="convocation/registration-link"
                element={
                  <AdminConvocationPortal defaultPage="Registration Link" />
                }
              />
              <Route
                path="convocation/verification"
                element={<AdminConvocationPortal defaultPage="Verification" />}
              />
              <Route path="convocation/legacy" element={<ConvacationScreen />} />
              <Route
                path="*"
                element={<ScreenUnavailableView fallbackPath={dynamicLandingPath} />}
              />
            </Route>

            {/* Convocation dynamic routes */}
            <Route
              path="/convocation"
              element={
                <DashboardScreen
                  side_nav_data={
                    hasDynamicNav ? dynamicNav : side_nav_data_for_student
                  }
                />
              }
            >
              <Route path="instructions" element={<InstructionView />} />
              <Route path="notifications" element={<ConvacationScreen />} />
              <Route path="student-information" element={<StudentInfoView />} />
              <Route path="graduation-kit-status" element={<ConvacationScreen />} />
              <Route path="payment" element={<ConvacationScreen />} />
              <Route path="guest-addition" element={<ConvocationInviteScreen />} />
              <Route path="convocation-pass" element={<QRView />} />
              <Route path="photo-gallery" element={<ConvacationScreen />} />
              <Route path="seating" element={<ConvacationScreen />} />
              <Route path="queries" element={<ConvacationScreen />} />
              <Route
                path="*"
                element={<ScreenUnavailableView fallbackPath={dynamicLandingPath} />}
              />
            </Route>

            {/* Dynamic routes for backend screens without explicit frontend component */}
            {authorizedScreens
              .filter((screen) => {
                const p = normalizeScreenPath(screen);
                return Boolean(p) && !p.startsWith("/admin/") && !p.startsWith("/faculty/") && !p.startsWith("/student/") && !p.startsWith("/staff") && !p.startsWith("/convocation/");
              })
              .map((screen) => {
                const p = normalizeScreenPath(screen);
                return (
                  <Route
                    key={`${screen.screenId}:${screen.screenCode}`}
                    element={
                      <DashboardScreen
                        side_nav_data={
                          hasDynamicNav ? dynamicNav : side_nav_data_for_student
                        }
                      />
                    }
                  >
                    <Route
                      path={p}
                      element={
                        <ScreenUnavailableView
                          screen={screen}
                          fallbackPath={dynamicLandingPath}
                        />
                      }
                    />
                  </Route>
                );
              })}

            {/* faculty dashboard */}
            <Route
              element={
                userType === "faculty" && (hasDynamicNav || Number(enrol_status_id) >= 2)
                  ? (
                    <DashboardScreen
                      side_nav_data={
                        hasDynamicNav
                          ? dynamicNav
                          : [...side_nav_data_for_faculty, staffDeskMenu]
                      }
                    />
                  )
                  : <Navigate to="/" replace />
              }
            >
              <Route path="/staff" element={<Navigate to="/staff/instructions" replace />} />
              <Route
                path="/staff/:view"
                element={
                  <Suspense
                    fallback={
                      <ConvocationLoader
                        mode="inline"
                        message="Loading Staff Desk"
                      />
                    }
                  >
                    <StaffDesk />
                  </Suspense>
                }
              />
              <Route path="/faculty/dashboard">
                <Route index element={<FacultyInfoScreen />} />
                <Route path="faculty-info" element={<FacultyInfoScreen />} />
                <Route path="timetable" element={<FacultyAttendanceScreen />} />
                <Route path="attendance" element={<AttendanceScreen />} />
                <Route path="data-structure" element={<DataStructureScreen />} />
                <Route path="weekly-attendance" element={<WeeklyAttendance />} />
                <Route
                  path="convocation"
                  element={
                    <Navigate
                      to="/faculty/dashboard/convocation/students"
                      replace
                    />
                  }
                />
                <Route
                  path="convocation/:view"
                  element={<FacultyConvocationPortal />}
                />
              </Route>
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
