/* eslint-disable @typescript-eslint/no-explicit-any */
// import logo from "../assets/images/SRM_LOGO.png";
import nce from "../assets/images/nce.png";
import nce_logo from "../assets/images/whiteLogo.png";
import { LockIcon, UserIcon } from "../assets/icons";
import InputField from "../components/field/InputField";
import ButtonField from "../components/field/ButtonField";
import { useState } from "react";
import { ApiClient } from "../utils/api";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { COLOR } from "../utils/colors";
import { ArrowRight, Fingerprint } from "lucide-react";
import { Divider } from "antd";
// import type { RootState } from "../redux/store";

// type T_PAYLOAD = {
//     userName: string;
//     password: string;
//     isEncrypted: boolean;
//     loginType: number;
//   }

const LoginScreen = () => {
  const dispatch = useDispatch();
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
    "h-10 sm:h-[46px] text-[13px] sm:text-[14px] w-full rounded-[9px] px-10 sm:px-12 font-dm-sans focus:outline-none text-[#4f566b] border border-[#e4e4e4] placeholder:text-[#596074] shadow-[0_0_0_1px_rgba(0,0,0,0.02)]";
  const loginButtonClass =
    "h-10 sm:h-[46px] text-[14px] sm:text-[16px] w-full rounded-[9px] text-white focus:outline-none px-10 font-dm-sans font-bold cursor-pointer btn-click bg-[#0a3c83] shadow-[0_8px_14px_rgba(0,69,143,0.18)]";
  const loginButtonDisabledClass =
    "h-10 sm:h-[46px] text-[14px] sm:text-[16px] w-full rounded-[9px] text-white focus:outline-none px-10 font-dm-sans font-bold cursor-not-allowed bg-[#0a3c83] opacity-70";

  const handleTypeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked && e.target.value === "admin") {
      setLoginType({
        admin: true,
        student: false,
        faculty: false,
      });
    } else if (e.target.checked && e.target.value === "student") {
      setLoginType({
        admin: false,
        student: true,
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
    const client = new ApiClient();
    setLoader(true);

    if (userDetails?.userName?.trim() && userDetails?.password?.trim()) {
      setError("");
      if (logintype?.student) {
        try {
          let response = await client.login(
            {
              userName: userDetails?.userName?.trim(),
              password: userDetails?.password?.trim(),
              isEncrypted: false,
              loginType: 3,
            },
            "KCLogin",
          );

          if (Number(response?.role_id) != 4) {
            setError("This is Not a Student Credential !");
            setLoader(false);
            return;
          }
          if (response?.status == 401) {
            setError("Invalid username and password");
            setLoader(false);
            return;
          }
          const cleanBase64 = response?.photo?.replace(/\s/g, "");
          response = {
            ...response,
            role: 1,
            userType: "student",
            photo: cleanBase64 ?? "",
            token: response?.access_token,
            enrol_status_id: response?.enrol_status_id ?? 0,
          };
          dispatch(setUser(response));

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
          setLoader(false);
          console.log(error || "Login failed. Please try again.");
        }
      } else if (logintype?.admin) {
        // eslint-disable-next-line prefer-const
        let response = await client.login(
          {
            userName: userDetails?.userName?.trim(),
            password: userDetails?.password?.trim(),
            isEncrypted: false,
            loginType: 2,
          },
          "login",
        );
        if (Number(response?.role_id) != 1) {
          setError("This is Not a Admin Credential !");
          setLoader(false);
          return;
        }
        if (response?.status == 401) {
          setError("Invalid username and password");
          setLoader(false);
          return;
        }
        const cleanBase64 = response?.photo?.replace(/\s/g, "");
        response = {
          ...response,
          role: 3,
          userType: "admin",
          photo: `${cleanBase64}`,
          token: response?.token,
          enrol_status_id: response?.enrol_status_id ?? 0,
        };
        dispatch(setUser(response));
      } else if (logintype?.faculty) {
        try {
          let response = await client.login(
            {
              userName: userDetails?.userName?.trim(),
              password: userDetails?.password?.trim(),
              isEncrypted: false,
              loginType: 3,
            },
            "KCLogin",
          );
          if (Number(response?.role_id) != 3) {
            setError("This is Not a Faculty Credential !");
            setLoader(false);
            return;
          }
          if (response?.status == 401) {
            setError("Invalid username and password");
            setLoader(false);
            return;
          }
          if (
            Number(response?.enrol_status_id) < 2 ||
            response?.enrol_status_id == null
          ) {
            const cleanBase64 = response?.photo?.replace(/\s/g, "");
            response = {
              ...response,
              role: 3,
              userType: "faculty",
              photo: cleanBase64 ?? "",
              token: response?.access_token,
              enrol_status_id: response?.enrol_status_id ?? 0,
            };
            dispatch(setUser(response));
          } else if (Number(response?.enrol_status_id) >= 2) {
            const cleanBase64 = response?.photo?.replace(/\s/g, "");
            response = {
              ...response,
              role: 3,
              userType: "faculty",
              photo: cleanBase64 ?? "",
              token: response?.access_token,
              enrol_status_id: response?.enrol_status_id ?? 0,
            };
            dispatch(setUser(response));
          }

          // if (
          //   Number(authSlice?.enrol_status_id) === 1 &&
          //   response?.photo_saved
          // ) {
          //   navigate("/stepper/qr");
          // } else {
          //   navigate("/stepper");
          // }
        } catch (error: any) {
          setLoader(false);
          console.log(error || "Login failed. Please try again.");
        }
      }
    } else {
      setLoader(false);
      setError("Invalid credential");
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
              <h1 className="font-dm-sans letter-spacing-0.02em word-spacing-0.04em text-[24px] font-extralight leading-tight text-white sm:text-[30px] lg:text-[36px]">
                {`Your Gateway`}
              </h1>
              <h1 className="font-dm-sans word-spacing-0.04em letter-spacing-0.02em text-[24px] font-extralight leading-tight text-white sm:text-[30px] lg:text-[36px]">
                {`to CampusTrust!`}
              </h1>
              <p className="font-dm-sans letter-spacing-0.02em mt-2 max-w-[540px] text-[13px] font-extralight leading-snug text-white/90 sm:mt-3 sm:text-[16px] lg:text-[20px]">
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
        <div className="flex min-h-[calc(100dvh-230px)] w-full flex-1 flex-col items-center justify-center px-5 py-7 sm:min-h-[calc(100dvh-290px)] sm:px-8 sm:py-9 lg:h-full lg:min-h-0 lg:w-[55%] lg:px-14 lg:py-8">
          {/* text section start */}
          <div className="flex flex-col justify-center items-center gap-1 text-center">
            <h1 className="text-[26px] sm:text-[32px] font-dm-sans font-normal text-[#171827] leading-tight">
              Login
            </h1>
            <p className="font-dm-sans font-normal text-[#50566a] mt-0 text-[13px] sm:text-[15px] leading-snug">
              Enter your credentials to access your account
            </p>
          </div>
          {/* text section end */}
          {/* input section start */}
          <div className="w-full max-w-[520px] flex flex-col gap-3 mt-5 sm:mt-7">
            <InputField
              icon={<UserIcon color="#596074" height={20} />}
              iconVisible={true}
              iconStyle="top-1/2 -translate-y-1/2"
              className={loginInputClass}
              name="userName"
              value={userDetails.userName}
              placeholder="Enter Email / Student ID"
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
          </div>
          <div className="w-full max-w-[520px] flex flex-wrap justify-center items-center gap-x-5 gap-y-2 mt-3">
            <label className="font-dm-sans text-[12px] sm:text-[14px] text-[#596074] flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                checked={logintype.student}
                onChange={(e) => handleTypeSelect(e)}
                value="student"
                className="h-3.5 w-3.5 accent-[#1456d9]"
              />
              Student
            </label>
            <label className="font-dm-sans text-[12px] sm:text-[14px] text-[#596074] flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                checked={logintype.faculty}
                onChange={(e) => handleTypeSelect(e)}
                value="faculty"
                className="h-3.5 w-3.5 accent-[#1456d9]"
              />
              Faculty
            </label>
            <label className="font-dm-sans text-[12px] sm:text-[14px] text-[#596074] flex items-center gap-1.5 cursor-pointer">
              <input
                type="radio"
                checked={logintype.admin}
                onChange={(e) => handleTypeSelect(e)}
                value="admin"
                className="h-3.5 w-3.5 accent-[#1456d9]"
              />
              Admin
            </label>
          </div>
          <div className="w-full max-w-[520px] flex justify-end mt-2">
            <button
              type="button"
              className="font-dm-sans text-[13px] sm:text-[15px] font-bold text-[#1456d9] cursor-pointer"
            >
              Forget Password?
            </button>
          </div>

          <ButtonField
            containerStyle="w-full max-w-[520px] mt-5"
            className={loader ? loginButtonDisabledClass : loginButtonClass}
            title="Login"
            onClick={handleValidate}
            isLoader={loader}
            isIconVisible={true}
            iconPosition="right"
            iconRightPosition="right-[calc(50%-44px)] sm:right-[calc(50%-50px)]"
            icon={<ArrowRight color="#ffffff" size={22} strokeWidth={2} />}
          />
          {error && (
            <span className="w-full max-w-[520px] text-center text-red-500 text-xs mt-1">
              {error ?? ""}
            </span>
          )}
          <div className="w-full max-w-[520px] flex items-center gap-3 sm:gap-4 mt-7 sm:mt-8">
            <div className="h-px flex-1 bg-[#e1e1e1]" />
            <span className="font-dm-sans text-[13px] sm:text-[15px] text-[#4f566b]">
              OR
            </span>
            <div className="h-px flex-1 bg-[#e1e1e1]" />
          </div>

          {/* biometric */}
          <ButtonField
            containerStyle="w-full max-w-[520px] mt-5"
            className="h-10 sm:h-[46px] text-[14px] sm:text-[16px] rounded-[9px] text-[#1558a8] border border-[#e4e4e4] focus:outline-none px-10 font-dm-sans font-bold cursor-pointer btn-click w-full bg-white"
            style={{ border: `1px solid ${COLOR.borderColor}` }}
            title="Sign in with Biometric"
            onClick={() => {}}
            isLoader={loader}
            isIconVisible={true}
            iconPosition="left"
            iconLeftPosition="left-[calc(50%-108px)] sm:left-[calc(50%-110px)]"
            icon={<Fingerprint color="#1558a8" size={20} strokeWidth={2.4} />}
          />
          <p className="font-dm-sans mt-5 text-center text-[13px] text-[#596074] sm:text-[15px]">
            Having trouble?{" "}
            <button
              type="button"
              className="font-bold text-[#1456d9] underline cursor-pointer"
            >
              Contact Support
            </button>
          </p>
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
