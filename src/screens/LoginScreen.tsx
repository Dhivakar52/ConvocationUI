/* eslint-disable @typescript-eslint/no-explicit-any */
import logo from "../assets/images/SRM_LOGO.png";
import nce from "../assets/images/nce.png";
import { LockIcon, UserIcon } from "../assets/icons";
import MainLogo from "../assets/image_icons/loginIcon.png";
import InputField from "../components/field/InputField";
import ButtonField from "../components/field/ButtonField";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ApiClient, redirect_url } from "../utils/api";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { v4 as uuidv4 } from "uuid";
import { v1 as uuidv1 } from "uuid";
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
  const baseRedirectUrl = redirect_url({ type: "old" });

  const loginInputClass =
    "h-12 md:h-11 text-[14px] w-full rounded-[10px] px-12 font-dm-sans focus:outline-none text-gray-600 border border-custom-gray placeholder:text-gray-400";
  const loginButtonClass =
    "h-12 md:h-9 text-[16px] md:text-[14px] w-full rounded-[5px] text-white focus:outline-none px-12 font-dm-sans cursor-pointer btn-click bg-dark-blue";
  const loginButtonDisabledClass =
    "h-12 md:h-9 text-[16px] md:text-[14px] w-full rounded-[5px] text-white focus:outline-none px-12 font-dm-sans cursor-not-allowed bg-dark-blue opacity-70";

  const handleTypeSelect = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    if (e.target.checked && e.target.value === "admin") {
      setLoginType((prv) => {
        return {
          ...prv,
          admin: true,
          student: false,
          faculty: false,
        };
      });
    } else if (e.target.checked && e.target.value === "student") {
      setLoginType((prv) => {
        return {
          ...prv,
          admin: false,
          student: true,
          faculty: false,
        };
      });
    } else if (e.target.checked && e.target.value === "faculty") {
      setLoginType((prv) => {
        return {
          ...prv,
          admin: false,
          student: false,
          faculty: true,
        };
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
          if (
            Number(response?.enrol_status_id) < 2 ||
            response?.enrol_status_id == null
          ) {
            let RDUrl = `https://idv-authserver.dev-quantum.necdp.com/realms/c771c314-6795-4e4b-b667-b25609b10352/protocol/openid-connect/auth?client_id=srmtnt&redirect_uri=${baseRedirectUrl}&response_type=code&scope=openid%20profile%20id_verification&state=${uuidv4()}&nonce=${uuidv1()}&login_hint=${response?.student_id}`;
            window.location.href = RDUrl;
          } else if (Number(response?.enrol_status_id) === 2) {
            navigate("/stepper/success");
          } else if (Number(response?.enrol_status_id) > 2) {
            navigate("/student/dashboard");
          }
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
        navigate("/admin/dashboard");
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
          // if (
          //   Number(response?.enrol_status_id) < 2 ||
          //   response?.enrol_status_id == null
          // ) {
          //   const cleanBase64 = response?.photo?.replace(/\s/g, "");
          //   response = {
          //     ...response,
          //     role: 3,
          //     userType: "faculty",
          //     photo: cleanBase64 ?? "",
          //     token: response?.access_token,
          //     enrol_status_id: response?.enrol_status_id ?? 0,
          //   };
          //   dispatch(setUser(response));
          //   let RDUrl = `https://idv-authserver.dev-quantum.necdp.com/realms/c771c314-6795-4e4b-b667-b25609b10352/protocol/openid-connect/auth?client_id=srmtnt&redirect_uri=${baseRedirectUrl}&response_type=code&scope=openid%20profile%20id_verification&state=${uuidv4()}&nonce=${uuidv1()}&login_hint=${response?.emp_id}`;
          //   window.location.href = RDUrl;
          // }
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
          navigate("/faculty/dashboard");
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
    <div className="min-h-dvh lg:h-dvh w-full lg:flex lg:justify-center lg:items-center bg-white lg:bg-black">
      {/* inner white container  start*/}
      <div className="min-h-dvh lg:h-full lg:max-h-full w-full flex flex-col lg:flex-row lg:items-center bg-white">
        {/* left section start */}
        <div className="bg-image w-full lg:w-[45%] h-[260px] sm:h-[320px] lg:h-dvh">
          <div
            className={`login-bg min-h-full max-h-full opacity-100 py-4 w-full px-6 sm:px-10 lg:pl-15 lg:pr-6`}
          >
            <h1 className="font-dm-sans text-[14px] sm:text-[16px] font-thin mt-2 sm:mt-6 text-white opacity-80">
              Powered By
            </h1>
            <div className="flex my-1 flex-row justify-left items-center  gap-2">
              <img src={nce} className="h-5 w-16" />
              <div className="border border-white h-6" />
              <img src={logo} className="h-7 w-20" />
            </div>

            <div className="mt-16 sm:mt-24 lg:mt-40 flex flex-col">
              <h1 className="font-dm-sans text-[28px] sm:text-[32px] lg:text-[36px] letter-spacing-0.02em word-spacing-0.04em font-extralight text-white leading-tight">
                {`Your Gateway`}
              </h1>
              <h1 className="font-dm-sans text-[28px] sm:text-[32px] lg:text-[36px] word-spacing-0.04em letter-spacing-0.02em font-extralight text-white leading-tight">
                {`to CampusTrust!`}
              </h1>
              <p className="font-dm-sans letter-spacing-0.02em text-[15px] sm:text-[18px] lg:text-[20px] font-extralight text-white mt-3 sm:mt-4">
                Access academic, student, administrative,
              </p>
              <p className="font-dm-sans letter-spacing-0.02em text-[15px] sm:text-[18px] lg:text-[20px] font-extralight text-white">
                and faculty services securely in one place.
              </p>
            </div>
            <div className="mt-6">
              {["Student", "Administrative", "Faculty"].map((btn) => (
                <span className="py-1.5 px-4 bg-white/10 mr-2 rounded-[20px] text-white text-md">
                  {btn}
                </span>
              ))}
            </div>
          </div>
        </div>
        {/* left section end */}

        {/* right section start */}
        <div className="w-full lg:w-[55%] flex flex-col justify-center lg:justify-center items-center gap-5 min-h-[calc(100dvh-260px)] sm:min-h-[calc(100dvh-320px)] lg:min-h-0 lg:h-full px-5 py-8 sm:px-8 lg:px-0 lg:pb-12">
          {/* logo section  start*/}
          <div className="flex justify-center items-start ">
            {/* <CampusMainLogoIcon height={35} width={223} /> */}
            <img src={MainLogo} className="w-[166px] max-w-full" />
          </div>
          {/* logo section end */}
          {/* text section start */}
          <div className="flex flex-col justify-center items-center gap-0 text-center">
            <h1 className="text-[30px] sm:text-[35px] font-dm-sans font-thin">
              Login
            </h1>
            <p className="font-dm-sans opacity-60 font-thin mt-0 text-[14px] sm:text-[16px]">
              Welcome back! Please login to your account
            </p>
          </div>
          {/* text section end */}
          {/* input section start */}
          <div className="w-full max-w-96 flex flex-col gap-5">
            <InputField
              icon={<UserIcon color="#535353" height={24} />}
              iconVisible={true}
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
          <div className="w-full max-w-96 flex flex-wrap justify-center items-start gap-x-4 gap-y-2">
            <label className="font-dm-sans opacity-60 font-thin flex items-center gap-1">
              <input
                type="radio"
                checked={logintype.student}
                onChange={(e) => handleTypeSelect(e)}
                value={"student"}
              />
              Student
            </label>
            <label className="font-dm-sans opacity-60 font-thin flex items-center gap-1">
              <input
                type="radio"
                checked={logintype.admin}
                onChange={(e) => handleTypeSelect(e)}
                value={"admin"}
              />
              Admin
            </label>
            <label className="font-dm-sans opacity-60 font-thin flex items-center gap-1">
              <input
                type="radio"
                checked={logintype.faculty}
                onChange={(e) => handleTypeSelect(e)}
                value={"faculty"}
              />
              Faculty
            </label>
          </div>

          <ButtonField
            containerStyle="w-full max-w-96"
            className={loader ? loginButtonDisabledClass : loginButtonClass}
            title="Login"
            onClick={handleValidate}
            isLoader={loader}
          />
          <span className="w-full max-w-96 text-center text-red-500 text-md">
            {error ?? ""}
          </span>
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
