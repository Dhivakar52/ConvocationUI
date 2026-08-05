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

type ExchangeCodeResponse = {
  photoBase64?: unknown;
  photoSavedStatus?: unknown;
  error?: unknown;
  message?: unknown;
  statusMessage?: unknown;
};

const DEFAULT_ERROR_MESSAGE =
  "Unable to submit your photo. Please try again.";

const getTextValue = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const getResponseErrorMessage = (response?: ExchangeCodeResponse | null) => {
  const message =
    getTextValue(response?.message) ||
    getTextValue(response?.error) ||
    getTextValue(response?.statusMessage);

  return message || DEFAULT_ERROR_MESSAGE;
};

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message || DEFAULT_ERROR_MESSAGE;
  }

  if (typeof error === "string") {
    return error || DEFAULT_ERROR_MESSAGE;
  }

  return DEFAULT_ERROR_MESSAGE;
};

const getEmbeddedPhotoError = (photoBase64: unknown) => {
  if (photoBase64 && typeof photoBase64 === "object") {
    return getResponseErrorMessage(photoBase64 as ExchangeCodeResponse);
  }

  if (typeof photoBase64 !== "string") {
    return "";
  }

  const trimmedPhoto = photoBase64.trim();
  if (!trimmedPhoto.startsWith("{") && !trimmedPhoto.startsWith("[")) {
    return "";
  }

  try {
    const parsed = JSON.parse(trimmedPhoto);
    if (parsed && typeof parsed === "object") {
      return getResponseErrorMessage(parsed as ExchangeCodeResponse);
    }
  } catch {
    return "";
  }

  return "";
};

const readExchangePhoto = (response?: ExchangeCodeResponse | null) => {
  if (!response) {
    throw new Error("Photo submission failed. No response was received.");
  }

  const topLevelError =
    getTextValue(response.error) || getTextValue(response.statusMessage);
  if (topLevelError) {
    throw new Error(topLevelError);
  }

  const embeddedPhotoError = getEmbeddedPhotoError(response.photoBase64);
  if (embeddedPhotoError) {
    throw new Error(embeddedPhotoError);
  }

  if (typeof response.photoBase64 !== "string") {
    throw new Error("Photo submission failed. The photo data was missing.");
  }

  const cleanBase64 = response.photoBase64.replace(/\s/g, "");
  if (!cleanBase64) {
    throw new Error("Photo submission failed. The photo data was empty.");
  }

  const photoSavedStatus = Number(response.photoSavedStatus);

  return {
    cleanBase64,
    photoSavedStatus: Number.isFinite(photoSavedStatus) ? photoSavedStatus : 0,
  };
};

const SuccessView = () => {
  const navigate = useNavigate();
  // const [imageUrl, setImageUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] =
    useState<string>(DEFAULT_ERROR_MESSAGE);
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
    setHasError(false);
    setErrorMessage(DEFAULT_ERROR_MESSAGE);
    const payload = {
      code: code,
      redirectURL: baseRedirectUrl,
      studentId: Number(authSlice?.student_id || 0),
      facultyId: 0,
      referenceId: authSlice?.ref_id,
      firstName: authSlice?.first_name,
      lastName: authSlice?.last_name,
      dob: authSlice?.dob,
      gender: "M",
      dataset_name: authSlice?.dataset_name,
    };

    try {
      const response = await client.postMethod(
        "exchangecode",
        payload,
        authSlice.token,
      );
      console.log(response, "exchangecode-----");

      const { cleanBase64, photoSavedStatus } = readExchangePhoto(response);
      // setImageUrl(`data:image/jpeg;base64,${cleanBase64}`);
      setPhotoStatus(photoSavedStatus);
      dispatch(setImage(cleanBase64));
      if (photoSavedStatus === 1) {
        // const res = await client.postMethod(
        //   "enrollmentstatus",
        //   {
        //     student_id: authSlice?.student_id ?? "",
        //     enrol_status_id: 2,
        //     status_remarks: "test",
        //     status_response: "test",
        //     submitted_by: authSlice?.student_id ?? "",
        //   },
        //   authSlice.token,
        // );
        // console.log(res, "enrollmentstatus----- 2");
      } else {
        throw new Error("Photo received, but it was not saved successfully.");
      }
    } catch (error) {
      console.error("Student photo submission failed:", error);
      setErrorMessage(getErrorMessage(error));
      setHasError(true);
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
    setHasError(false);
    setErrorMessage(DEFAULT_ERROR_MESSAGE);
    const payload = {
      code: code,
      redirectURL: baseRedirectUrl,
      studentId: 0,
      facultyId: Number(authSlice?.emp_id || 0),
      referenceId: authSlice?.ref_id,
      firstName: authSlice?.first_name,
      lastName: authSlice?.last_name,
      dob: authSlice?.dob ?? "",
      gender: "M",
      dataset_name: authSlice?.dataset_name,
    };

    const acs_payload = {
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

      const { cleanBase64, photoSavedStatus } = readExchangePhoto(response);
      // setImageUrl(`data:image/jpeg;base64,${cleanBase64}`);
      setPhotoStatus(photoSavedStatus);
      dispatch(setImage(cleanBase64));
      if (photoSavedStatus === 1) {
        // const res = await client.postMethod(
        //   "enrollmentstatus",
        //   {
        //     student_id: authSlice?.student_id ?? "",
        //     enrol_status_id: 2,
        //     status_remarks: "test",
        //     status_response: "test",
        //     submitted_by: authSlice?.student_id ?? "",
        //   },
        //   authSlice.token,
        // );
        const acs_res = await client.postMethod(
          "acspersonenrollment",
          acs_payload,
          authSlice.token,
        );
        console.log(acs_res, "<--acs  student-->");
      } else {
        throw new Error("Photo received, but it was not saved successfully.");
      }
    } catch (error) {
      console.error("Faculty photo submission failed:", error);
      setErrorMessage(getErrorMessage(error));
      setHasError(true);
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
      return;
    }

    if (error) {
      setErrorMessage(
        error.replace(/_/g, " ") || "Authorization failed. Please try again.",
      );
      setHasError(true);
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
          src={hasError ? no_pic : `data:image/jpeg;base64,${authSlice?.photo}`}
          alt="Submitted student"
          className="h-[84px] w-[84px] rounded-full border border-[#E2E4EA] object-cover sm:h-[100px] sm:w-[100px]"
        />
        {/* heading */}
        {!hasError && (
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
        {hasError ? (
          <span className="text-center font-dm-sans text-[14px] text-red-500 sm:text-[16px] md:text-[15px]">
            {errorMessage}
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
