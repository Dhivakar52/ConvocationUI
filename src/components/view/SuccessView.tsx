/* eslint-disable prefer-const */
import ButtonField from "../field/ButtonField";
import { Styles } from "../../utils/styles";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

// import { v1 as uuidv1 } from "uuid";
import { ApiClient, redirect_url } from "../../utils/api";
import { useEffect, useState } from "react";
import { resetUser, setImage } from "../../redux/userSlice";
import no_pic from "../../assets/images/no_pic.png";

const SuccessView = () => {
  const navigate = useNavigate();
  // const [imageUrl, setImageUrl] = useState<string>("");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState<boolean>(false);
  const [error_catch, setError] = useState<boolean>(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_, setPhotoStatus] = useState<number>(0);
  const { authSlice } = useSelector((state: RootState) => state);
  const client = new ApiClient();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const baseRedirectUrl = redirect_url({ type: "old" });
  // const baseRedirectUrl = "https://neccampus.srmtech.com/stepper/success"; //old url
  // const baseRedirectUrl =
  //   "https://campustrust.srmnec.com/stepper/success"; //new url

  // Parse query parameters from window.location.search

  const session_state = searchParams.get("session_state");
  const iss = searchParams.get("iss");
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  console.log(
    session_state,
    "----",
    iss,
    "---",
    code,
    "---",
    state,
    "-----",
    error,
  );

  const onPageInit = async () => {
    if (!code) return;
    setLoading(true);
    const payload = {
      code: code,
      redirectURL: baseRedirectUrl,
      // eslint-disable-next-line no-constant-binary-expression
      studentId: Number(authSlice?.student_id) ?? 0,
      facultyId: 0,
      referenceId: authSlice?.ref_id,
      firstName: authSlice?.first_name,
      lastName: authSlice?.last_name,
      dob: authSlice?.dob,
      gender: "M",
      dataset_name: authSlice?.dataset_name,
    };

    let payload_enroll = {
      student_id: authSlice?.student_id ?? "",
      enrol_status_id: 1,
      status_remarks: "test",
      status_response: "test",
      submitted_by: authSlice?.student_id ?? "",
    };
    try {
      const response = await client.postMethod(
        "exchangecode",
        payload,
        authSlice.token,
      );
      console.log(response, "exchangecode-----");
      const error_parse = JSON.parse(response?.photoBase64);
      if (typeof error_parse === "object") {
        return setError(true);
      }

      if (response) {
        // Clean the base64 string by removing all whitespace and line breaks
        const cleanBase64 = response?.photoBase64?.replace(/\s/g, "");
        // setImageUrl(`data:image/jpeg;base64,${cleanBase64}`);
        // eslint-disable-next-line no-constant-binary-expression
        setPhotoStatus(Number(response?.photoSavedStatus) ?? 0);
        dispatch(setImage(cleanBase64));
        if (Number(response?.photoSavedStatus) === 1) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          payload_enroll = { ...payload_enroll, enrol_status_id: 2 };
          // const res = await client.postMethod(
          //   "enrollmentstatus",
          //   payload_enroll,
          //   authSlice.token,
          // );
          // console.log(res, "enrollmentstatus----- 2");
        } else {
          // const res = await client.postMethod(
          //   "enrollmentstatus",
          //   payload_enroll,
          //   authSlice.token,
          // );
          // console.log(res, "enrollmentstatus----- 1");
        }
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-empty
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const createQr = () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    authSlice.usertype?.toLowerCase() === "faculty"
      ? navigate("/faculty/dashboard")
      : navigate("/stepper/qr");
  };

  const onPageInit_faculty = async () => {
    if (!code) return;
    setLoading(true);
    const payload = {
      code: code,
      redirectURL: baseRedirectUrl,
      // eslint-disable-next-line no-constant-binary-expression
      studentId: 0,
      // eslint-disable-next-line no-constant-binary-expression
      facultyId: Number(authSlice?.emp_id) ?? 0,
      referenceId: authSlice?.ref_id,
      firstName: authSlice?.first_name,
      lastName: authSlice?.last_name,
      dob: authSlice?.dob ?? "",
      gender: "M",
      dataset_name: authSlice?.dataset_name,
    };

    let payload_enroll = {
      student_id: authSlice?.student_id ?? "",
      enrol_status_id: 1,
      status_remarks: "test",
      status_response: "test",
      submitted_by: authSlice?.student_id ?? "",
    };
    let acs_payload = {
      referenceId: authSlice?.ref_id,
      firstName: authSlice?.first_name,
      lastName: authSlice?.last_name ?? "",
      displayName:
        authSlice?.first_name && authSlice?.first_name + authSlice?.last_name,
      dob: authSlice?.dob ?? "",
      gender: "string",
      faceImage: authSlice?.prof_photo_path ?? "",
    };
    try {
      const response = await client.postMethod(
        "facultyexchangecode",
        payload,
        authSlice.token,
      );
      console.log(response, "facultyexchangecode-----");

      if (response) {
        // Clean the base64 string by removing all whitespace and line breaks
        const cleanBase64 = response?.photoBase64?.replace(/\s/g, "");
        // setImageUrl(`data:image/jpeg;base64,${cleanBase64}`);
        // eslint-disable-next-line no-constant-binary-expression
        setPhotoStatus(Number(response?.photoSavedStatus) ?? 0);
        dispatch(setImage(cleanBase64));
        if (Number(response?.photoSavedStatus) === 1) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          payload_enroll = { ...payload_enroll, enrol_status_id: 2 };
          // const res = await client.postMethod(
          //   "enrollmentstatus",
          //   payload_enroll,
          //   authSlice.token,
          // );
          const acs_res = await client.postMethod(
            "acspersonenrollment",
            acs_payload,
            authSlice.token,
          );
          console.log(acs_res, "<--acs  student-->");
        } else {
          // const res = await client.postMethod(
          //   "enrollmentstatus",
          //   payload_enroll,
          //   authSlice.token,
          // );
          // console.log(res, "enrollmentstatus----- 1");
        }
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-empty
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };
  // const reCall = () => {
  //   const baseRedirectUrl = "https://neccampus.srmtech.com/#/stepper/success";
  //   const encodedRedirectUrl = encodeURIComponent(baseRedirectUrl);
  //   let RDUrl = `https://idv-authserver.dev-quantum.necdp.com/realms/c771c314-6795-4e4b-b667-b25609b10352/protocol/openid-connect/auth?client_id=srmtnt&redirect_uri=${encodedRedirectUrl}&response_type=code&scope=openid%20profile%20id_verification&state=${uuidv4()}&nonce=${uuidv1()}&login_hint=${authSlice?.student_id}`;
  //   window.location.href = RDUrl;
  // };

  useEffect(() => {
    if (code) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (authSlice?.usertype?.toLowerCase() === "faculty") {
        onPageInit_faculty();
      } else {
        onPageInit();
      }
    }
  }, [code]);

  useEffect(() => {
    if (error == "consent_rejected") {
      dispatch(resetUser());
      navigate("/");
    }
  }, [error]);

  // const navigateLogic = async () => {
  //   setLoading(true);
  //   const client = new ApiClient();
  //   const response = await client.getMethod(
  //     `studentdetailwithcredential?studentID=${authSlice.student_id?.toString()}`,
  //     authSlice.token,
  //   );
  //   response?.data?.at(0);
  //   if (response?.data?.at(0)?.mdoc_credential === null) {
  //     setLoading(false);
  //     return;
  //   } else if (response?.data?.at(0)?.mdoc_credential?.length > 0) {
  //     setLoading(false);
  //     navigate("/student/dashboard");
  //   }
  // };

  // useEffect(() => {
  //   navigateLogic();
  // }, []);

  if (loading)
    return (
      <div className="flex min-h-[240px] items-center justify-center gap-2 p-5 text-sm sm:justify-start">
        Loading
        <div className="loader"></div>
      </div>
    );

  return (
    <div className="scroll-none mt-4 flex h-auto w-full flex-col gap-2 overflow-auto rounded-xl bg-white px-4 py-6 font-thin shadow-sm sm:mt-8 sm:rounded-2xl sm:px-7 sm:py-7">
      <section className="my-2 flex flex-col items-center justify-center gap-4 sm:my-5 sm:gap-5">
        {/* <SuccessIcon /> */}
        <img
          src={
            error_catch ? no_pic : `data:image/jpeg;base64,${authSlice?.photo}`
          }
          alt="Submitted student"
          className="h-[84px] w-[84px] rounded-full border border-[#E2E4EA] object-cover sm:h-[100px] sm:w-[100px]"
        />
        {/* heading */}
        {!error_catch && (
          <section className="w-full flex flex-col md:gap-1 gap-2 items-center md:my-1 my-2">
            <h1 className="text-center font-dm-sans text-[19px] sm:text-[22px] md:text-[20px]">
              Photo Submitted!
            </h1>
            <p className="text-center font-dm-sans text-[14px] text-terms-gray sm:text-[16px] md:text-[15px]">
              Photo saved successfully
            </p>
          </section>
        )}
        {/* button section */}
        {error_catch ? (
          <span className="text-center font-dm-sans text-[14px] text-red-500 sm:text-[16px] md:text-[15px]">
            Something Went Wrong Please Try Again !
          </span>
        ) : (
          <ButtonField
            containerStyle="mt-3 w-full sm:w-auto"
            className={`${Styles.btn} w-full sm:w-auto`}
            disabled={loading}
            title={
              authSlice.usertype?.toLowerCase() === "faculty"
                ? "Go to Dashboard"
                : "Initiate Credentials"
            }
            onClick={createQr}
          />
        )}
      </section>
    </div>
  );
};

export default SuccessView;
