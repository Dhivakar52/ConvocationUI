// import logo from "../assets/images/SRM_LOGO.png";
import nce from "../assets/images/nce.png";
import nce_logo from "../assets/images/whiteLogo.png";
import { LockIcon, UserIcon } from "../assets/icons";
import InputField from "../components/field/InputField";
import ButtonField from "../components/field/ButtonField";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setUser } from "../redux/userSlice";
// import { COLOR } from "../utils/colors";
import {
  ArrowRight,
  // Fingerprint
} from "lucide-react";
import { Divider, message } from "antd";
import { convocationLogin } from "../services/servicesApi";
import {
  CONVOCATION_LOGIN_TYPE,
  ROLE_KEY_BY_ID,
  USER_TYPES,
  type UserTypeId,
} from "../constants/loginConstants";
import { getDefaultLandingPath } from "../utils/dynamicMenu";
// import type { RootState } from "../redux/store";

// type T_PAYLOAD = {
//     userName: string;
//     password: string;
//     isEncrypted: boolean;
//     loginType: number;
//   }

const LoginScreen = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // const { authSlice } = useSelector((state: RootState) => state);
  const [userDetails, setUserDetails] = useState<{
    userName: string;
    password: string;
  }>({ userName: "", password: "" });
  const [loader, setLoader] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const [logintype, setLoginType] = useState<{
    admin: boolean;
    student: boolean;
    faculty: boolean;
  }>({ admin: false, student: true, faculty: false });
  const [isPasswordShow, setIsPasswordShow] = useState<boolean>(true);

  const loginInputClass =
    "h-10 sm:h-[46px] text-[13px] sm:text-[14px] w-full rounded-[9px] px-10 sm:px-12 font-sans focus:outline-none text-[#4f566b] border border-[#e4e4e4] placeholder:text-[#596074] shadow-[0_0_0_1px_rgba(0,0,0,0.02)]";
  const loginButtonClass =
    "h-10 sm:h-[46px] text-[14px] sm:text-[16px] w-full rounded-[9px] text-white focus:outline-none px-10 font-sans font-bold cursor-pointer btn-click bg-[#0a3c83] shadow-[0_8px_14px_rgba(0,69,143,0.18)]";
  const loginButtonDisabledClass =
    "h-10 sm:h-[46px] text-[14px] sm:text-[16px] w-full rounded-[9px] text-white focus:outline-none px-10 font-sans font-bold cursor-not-allowed bg-[#0a3c83] opacity-70";

  const handleTypeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    if (e.target.checked && e.target.value === "admin") {
      setLoginType({
        admin: true,
        student: false,
        faculty: false,
      });
    } else if (e.target.checked && e.target.value === "student") {
      setLoginType({
        admin: true,
        student: false,
        faculty: false,
      });
    } else if (e.target.checked && e.target.value === "faculty") {
      setLoginType({
        admin: false,
        student: false,
        faculty: true,
      });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    const { value, name } = e.target;

    setUserDetails((prv) => {
      return {
        ...prv,
        [name]: value,
      };
    });
  };
  const handleValidate = async () => {
    const trimmedUserName = userDetails.userName.trim();
    const trimmedPassword = userDetails.password.trim();

    if (!trimmedUserName || !trimmedPassword) {
      const msg = "Please enter username and password.";
      setError(msg);
      message.warning(msg);
      return;
    }

    const selectedUserType: UserTypeId = logintype.student
      ? USER_TYPES.STUDENT
      : logintype.faculty
        ? USER_TYPES.FACULTY
        : USER_TYPES.ADMIN;

    setLoader(true);
    setError("");

    try {
      const response = await convocationLogin({
        userName: trimmedUserName,
        password: trimmedPassword,
        isEncrypted: true,
        loginType: CONVOCATION_LOGIN_TYPE,
        userType: selectedUserType,
      });

      if (response?.status === 401) {
        const msg = response.message || "Invalid username or password.";
        setError(msg);
        message.error(msg);
        return;
      }

      const studentInfo = response?.studentInfo;
      if (!response?.token || !studentInfo || studentInfo.success === false) {
        const msg =
          studentInfo?.message ||
          response?.message ||
          "Invalid username or password.";
        setError(msg);
        message.error(msg);
        return;
      }

      const userAccess = Array.isArray(studentInfo.userAccess)
        ? studentInfo.userAccess
        : [];
      const primaryAccess = userAccess[0];

      if (!primaryAccess || !primaryAccess.roleId) {
        const msg = "No role access assigned to this account.";
        setError(msg);
        message.error(msg);
        return;
      }

      const resolvedRoleKey = ROLE_KEY_BY_ID[Number(primaryAccess.roleId)];
      if (!resolvedRoleKey) {
        const msg = `Unexpected role assigned (${primaryAccess.roleId}).`;
        setError(msg);
        message.error(msg);
        return;
      }

      const landingPath = getDefaultLandingPath(userAccess);
      if (!landingPath) {
        const msg = "No authorized screens are assigned to this role.";
        setError(msg);
        message.error(msg);
        return;
      }

      const apiUserDetails = studentInfo.userDetails;
      const profileDetails = studentInfo.profileDetails ?? null;
      const profilePhoto =
        typeof profileDetails?.photo === "string"
          ? profileDetails.photo.replace(/\s/g, "")
          : "";

      dispatch(
        setUser({
          token: response.token,
          refreshtoken: response.refreshToken ?? "",
          role: primaryAccess.roleId,
          activeRoleId: primaryAccess.roleId,
          activeRoleName: primaryAccess.roleName ?? "",
          userType: resolvedRoleKey,
          userid: apiUserDetails?.userId ?? 0,
          username: apiUserDetails?.userName ?? trimmedUserName,
          email: apiUserDetails?.email ?? "",
          ref_id: apiUserDetails?.userRefId
            ? String(apiUserDetails.userRefId)
            : "",
          student_id:
            resolvedRoleKey === "student" && apiUserDetails?.userRefId
              ? String(apiUserDetails.userRefId)
              : "",
          emp_id:
            resolvedRoleKey === "faculty" && apiUserDetails?.userRefId
              ? String(apiUserDetails.userRefId)
              : "",
          photo: profilePhoto,
          userDetails: apiUserDetails ?? null,
          profileDetails,
          userAccess,
          studentStatusList: Array.isArray(studentInfo.studentStatusList)
            ? studentInfo.studentStatusList
            : [],
          LocationDetails: studentInfo.LocationDetails ?? null,
          enrol_status_id: resolvedRoleKey === "faculty" ? 2 : 4,
        }),
      );

      navigate(landingPath, { replace: true });
    } catch {
      const msg = "Login failed. Please try again.";
      setError(msg);
      message.error(msg);
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-white lg:flex lg:h-dvh lg:items-center lg:justify-center lg:bg-black">
      {/* inner white container  start*/}
      <div className="flex min-h-dvh w-full flex-col bg-white lg:h-full lg:max-h-full lg:flex-row lg:items-center">
        {/* left section start */}
        <div className="bg-image h-[230px] w-full shrink-0 sm:h-[290px] lg:h-dvh lg:w-[45%]">
          <div
            className="login-bg flex h-full w-full flex-col px-5 py-5 opacity-100 sm:px-10 sm:py-7 lg:px-12 lg:py-10"
          >
            <div className="flex items-center justify-between gap-4 lg:block">
              <img
                src={nce_logo}
                alt="CampusTrust"
                className="h-auto w-[150px] object-contain sm:w-[190px] lg:w-[200px]"
              />
              <div className="flex w-[105px] flex-col items-center sm:w-[130px] lg:mt-4 lg:w-[145px]">
                <Divider
                  plain
                  className="!my-0"
                  styles={{
                    rail: { backgroundColor: "white" },
                    content: { color: "white", fontSize: 11, padding: "0 6px" },
                  }}
                >
                  Powered By
                </Divider>
                <img
                  src={nce}
                  alt="NCE"
                  className="mt-1 h-5 w-16 object-contain sm:h-6 sm:w-20"
                />
              </div>
              {/* <div className="border border-white h-6" />
              <img src={logo} className="h-7 w-20" /> */}
            </div>

            <div className="mt-auto flex flex-col pb-1 sm:pb-2 lg:mt-20 lg:pb-0">
              <h1 className="font-sans letter-spacing-0.02em word-spacing-0.04em text-[24px] font-extralight leading-tight text-white sm:text-[30px] lg:text-[36px]">
                {`Your Gateway`}
              </h1>
              <h1 className="font-sans word-spacing-0.04em letter-spacing-0.02em text-[24px] font-extralight leading-tight text-white sm:text-[30px] lg:text-[36px]">
                {`to CampusTrust!`}
              </h1>
              <p className="font-sans letter-spacing-0.02em mt-2 max-w-[540px] text-[13px] font-extralight leading-snug text-white/90 sm:mt-3 sm:text-[16px] lg:text-[20px]">
                Access academic, student, administrator and faculty services
                securely in one place.
              </p>
            </div>
            {/* <div className="mt-6">
              {["Student", "Administrative", "Faculty"].map((btn) => (
                <span className="py-1.5 px-4 bg-white/10 mr-2 rounded-[20px] text-white text-md">
                  {btn}
                </span>
              ))}
            </div> */}
          </div>
        </div>
        {/* left section end */}

        {/* right section start */}
        <div className="flex min-h-[calc(100dvh-230px)] w-full flex-1 flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50/40 px-5 py-8 sm:min-h-[calc(100dvh-290px)] sm:px-8 sm:py-10 lg:h-full lg:min-h-0 lg:w-[55%] lg:px-14 lg:py-8">

          {/* Card wrapper — gives the form a clear visual anchor */}
          <div className="w-full max-w-[460px] rounded-2xl bg-white/80 p-6 shadow-[0_8px_32px_-8px_rgba(20,86,217,0.12)] ring-1 ring-slate-200/70 backdrop-blur-sm sm:p-8">

            {/* ── Header ── */}
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 ring-1 ring-blue-100">
                {/* Brand mark — replace with your logo */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1456d9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <h1 className="font-sans text-[26px] font-semibold tracking-tight text-slate-900 sm:text-[30px]">
                Welcome back
              </h1>
              <p className="font-sans text-[13px] leading-relaxed text-slate-500 sm:text-[14px]">
                Enter your credentials to access your account
              </p>
            </div>

            {/* ── Role Segmented Control (replaces radio buttons) ── */}
            <div
              role="radiogroup"
              aria-label="Account type"
              className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
            >
              {(
                [
                  // { key: "student", label: "Student" },
                  // { key: "faculty", label: "Faculty" },
                  { key: "admin", label: "Admin" },
                ] as const
              ).filter(({ key }) => key === "admin")
                .map(({ key, label }) => {
                  const active = logintype[key];
                  return (
                    <label
                      key={key}
                      className={`flex cursor-pointer items-center justify-center rounded-lg px-3 py-2 font-sans text-[13px] font-medium transition-all duration-200 sm:text-[14px] ${active
                        ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                        : "text-slate-500 hover:text-slate-700"
                        }`}
                    >
                      <input
                        type="radio"
                        name="loginType"
                        className="sr-only"
                        checked={active}
                        onChange={(e) => handleTypeSelect(e)}
                        value={key}
                      />
                      {label}
                    </label>
                  );
                })}
            </div>

            {/* ── Inputs ── */}
            <div className="mt-6 flex flex-col gap-3">
              <InputField
                icon={<UserIcon color="#596074" height={20} />}
                iconVisible={true}
                iconStyle="top-1/2 -translate-y-1/2"
                className={loginInputClass}
                name="userName"
                value={userDetails.userName}
                placeholder={logintype.faculty ? "Enter Email / Employee ID" : "Enter Email / Admin ID"}
                onChange={(e) => handleChange(e)}
                showPassword={false}
              />
              <InputField
                icon={<LockIcon />}
                iconVisible={true}
                iconStyle="top-1/2 -translate-y-1/2"
                className={loginInputClass}
                name="password"
                value={userDetails.password}
                placeholder="Enter password"
                onChange={(e) => handleChange(e)}
                isPasswordVisible={true}
                showPassword={isPasswordShow}
                onPasswordShow={() => setIsPasswordShow(!isPasswordShow)}
              />

              {/* Forgot password — right-aligned, corrected copy */}
              {/* <div className="flex justify-end">
                <button
                  type="button"
                  className="font-sans text-[13px] font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:text-[14px]"
                >
                  Forgot password?
                </button>
              </div> */}
            </div>

            {/* ── Primary CTA ── */}
            <ButtonField
              containerStyle="w-full mt-5"
              className={loader ? loginButtonDisabledClass : loginButtonClass}
              title="Sign in"
              disabled={loader}
              onClick={handleValidate}
              isLoader={loader}
              isIconVisible={true}
              iconPosition="right"
              iconRightPosition="right-[calc(50%-44px)] sm:right-[calc(50%-50px)]"
              icon={<ArrowRight color="#ffffff" size={22} strokeWidth={2} />}
            />

            {/* ── Inline error ── */}
            {error && (
              <div role="alert" className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-red-50 px-3 py-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                </svg>
                <span className="font-sans text-[13px] text-red-600">{error}</span>
              </div>
            )}

            {/* ── Divider ── */}
            {/* <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="font-sans text-[12px] font-medium uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div> */}

            {/* ── Biometric CTA ── */}
            {/* <ButtonField
              containerStyle="w-full"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-10 font-sans text-[14px] font-semibold text-slate-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:text-[15px]"
              style={{ border: `1px solid ${COLOR.borderColor}` }}
              title="Sign in with Biometric"
              onClick={() => { }}
              isLoader={loader}
              isIconVisible={true}
              iconPosition="left"
              iconLeftPosition="left-[calc(50%-108px)] sm:left-[calc(50%-110px)]"
              icon={<Fingerprint color="#1558a8" size={20} strokeWidth={2.4} />}
            /> */}
          </div>

          {/* ── Support link (outside card) ── */}
          {/* <p className="mt-6 text-center font-sans text-[13px] text-slate-500 sm:text-[14px]">
            Having trouble?{" "}
            <button
              type="button"
              className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Contact Support
            </button>
          </p> */}
        </div>
        {/* right section end */}
      </div>
      {/* inner white container end */}
    </div>
  );
};

export default LoginScreen;

// console.log(response?.student_id, "----------", response?.token);
//         setLoader(true);
//         const res = await client.getMethod(
//           `studentdetailwithcredential?studentID=${response?.student_id?.toString()}`,
//           response?.token,
//         );

//         console.log("navigate---", res);
//         if (res?.data?.at(0)?.mdoc_credential === null) {
//           navigate("/stepper/success");
//         } else if (res?.data?.at(0)?.mdoc_credential?.length > 0) {
//           const img_tag = res?.data
//             ?.at(0)
//             ?.mdoc_credential?.at(0)?.credentials;
//           const final = JSON.parse(img_tag);
//           dispatch(setStudentInfo(final));
//           navigate("/student/dashboard");
//         }
