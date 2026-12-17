import ButtonField from "../field/ButtonField";
import { Styles } from "../../utils/styles";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

// import { v1 as uuidv1 } from "uuid";
import { ApiClient, redirect_url } from "../../utils/api";
import { useEffect, useState } from "react";
import { resetUser, setEnrolmentStatus, setImage } from "../../redux/userSlice";
import no_pic from "../../assets/images/no_pic.png";

type ExchangeCodeResponse = {
  responseCode?: unknown;
  enrollmentStatus?: unknown;
  photoBase64?: unknown;
  photoSavedStatus?: unknown;
  error?: unknown;
  message?: unknown;
  statusMessage?: unknown;
};

const DEFAULT_ERROR_MESSAGE = "Not Enrolled Yet. Please Contact Admin";

const getTextValue = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const getPhotoSource = (photo: string) => {
  const trimmedPhoto = photo.trim();
  if (!trimmedPhoto) return "";

  return /^(?:data:|https?:|blob:)/i.test(trimmedPhoto)
    ? trimmedPhoto
    : `data:image/jpeg;base64,${trimmedPhoto}`;
};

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

const getEnrollmentStatusError = (
  enrollmentStatus: unknown,
  includeMessage = false,
) => {
  if (enrollmentStatus && typeof enrollmentStatus === "object") {
    const status = enrollmentStatus as ExchangeCodeResponse;
    return (
      getTextValue(status.error) ||
      (includeMessage ? getTextValue(status.message) : "")
    );
  }

  if (typeof enrollmentStatus !== "string") return "";

  const trimmedStatus = enrollmentStatus.trim();
  if (!trimmedStatus) return "";

  try {
    const parsed = JSON.parse(trimmedStatus);
    if (parsed && typeof parsed === "object") {
      const status = parsed as ExchangeCodeResponse;
      return (
        getTextValue(status.error) ||
        (includeMessage ? getTextValue(status.message) : "")
      );
    }
  } catch {
    // Some error responses contain truncated or malformed JSON. Extract the
    // useful message without allowing the malformed payload to hide the error.
    const errorPattern = includeMessage ? "error|message" : "error";
    const errorMatch = trimmedStatus.match(
      new RegExp(
        `"(?:${errorPattern})"\\s*:\\s*"([^"\\\\]*(?:\\\\.[^"\\\\]*)*)"`,
        "i",
      ),
    );

    if (errorMatch?.[1]) {
      try {
        return JSON.parse(`"${errorMatch[1]}"`);
      } catch {
        return errorMatch[1];
      }
    }
  }

  return "";
};

const getEnrollmentStatusMessage = (enrollmentStatus: unknown) => {
  if (enrollmentStatus && typeof enrollmentStatus === "object") {
    const status = enrollmentStatus as ExchangeCodeResponse;
    return getTextValue(status.message) || getTextValue(status.error);
  }

  if (typeof enrollmentStatus !== "string") return "";

  const trimmedStatus = enrollmentStatus.trim();
  if (!trimmedStatus) return "";

  if (/^\s*<!doctype html|^\s*<html/i.test(trimmedStatus)) {
    const headingOrTitle = trimmedStatus.match(
      /<(?:h1|title)[^>]*>([\s\S]*?)<\/(?:h1|title)>/i,
    )?.[1];
    const htmlMessage = (headingOrTitle || trimmedStatus)
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();

    return htmlMessage;
  }

  try {
    const parsed = JSON.parse(trimmedStatus);
    if (parsed && typeof parsed === "object") {
      const status = parsed as ExchangeCodeResponse;
      return getTextValue(status.message) || getTextValue(status.error);
    }
  } catch {
    const messageMatch = trimmedStatus.match(
      /"(?:message|error)"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/i,
    );

    if (messageMatch?.[1]) {
      try {
        return JSON.parse(`"${messageMatch[1]}"`);
      } catch {
        return messageMatch[1];
      }
    }
  }

  return "";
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

  const responseCode = Number(response.responseCode);
  const enrollmentStatusError = getEnrollmentStatusError(
    response.enrollmentStatus,
  );

  if (responseCode === 201 && enrollmentStatusError) {
    throw new Error(enrollmentStatusError);
  }

  const photoSavedStatus = Number(response.photoSavedStatus);
  const normalizedPhotoSavedStatus =
    response.photoSavedStatus !== undefined &&
    response.photoSavedStatus !== null &&
    Number.isFinite(photoSavedStatus)
      ? photoSavedStatus
      : undefined;

  if (normalizedPhotoSavedStatus !== 1) {
    return {
      cleanBase64: "",
      photoSavedStatus: normalizedPhotoSavedStatus,
      responseCode,
      enrollmentMessage: getEnrollmentStatusMessage(response.enrollmentStatus),
    };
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

  return {
    cleanBase64,
    photoSavedStatus: normalizedPhotoSavedStatus,
    responseCode,
    enrollmentMessage: getEnrollmentStatusMessage(response.enrollmentStatus),
  };
};

const SuccessView = () => {
  const navigate = useNavigate();
  // const [imageUrl, setImageUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>(
    DEFAULT_ERROR_MESSAGE,
  );
  const [photoStatus, setPhotoStatus] = useState<number>();
  const [exchangeResponseCode, setExchangeResponseCode] = useState<number>();
  const { authSlice } = useSelector((state: RootState) => state);
  const [loginPhoto] = useState(() => getTextValue(authSlice?.photo));
  const [exchangePhoto, setExchangePhoto] = useState<string>("");
  const client = new ApiClient();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const baseRedirectUrl = redirect_url({ type: "new" });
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

      const { cleanBase64, photoSavedStatus, responseCode, enrollmentMessage } =
        readExchangePhoto(response);
      // setImageUrl(`data:image/jpeg;base64,${cleanBase64}`);
      setPhotoStatus(photoSavedStatus);
      setExchangeResponseCode(responseCode);
      if (photoSavedStatus === 1) {
        setExchangePhoto(cleanBase64);
        dispatch(setImage(cleanBase64));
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
      } else if (photoSavedStatus !== undefined) {
        setErrorMessage("Photo received, but it was not saved successfully.");
        setHasError(true);
      }

      if (responseCode !== 201) {
        setErrorMessage(
          enrollmentMessage ||
            `Photo submission failed with response code ${responseCode}.`,
        );
        setHasError(true);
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
    if (authSlice.userType === "faculty") {
      navigate("/staff/instructions", { replace: true });
      return;
    }

    navigate("/stepper/qr");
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

      const { cleanBase64, photoSavedStatus, responseCode, enrollmentMessage } =
        readExchangePhoto(response);
      // setImageUrl(`data:image/jpeg;base64,${cleanBase64}`);
      setPhotoStatus(photoSavedStatus);
      setExchangeResponseCode(responseCode);
      if (photoSavedStatus === 1) {
        setExchangePhoto(cleanBase64);
        dispatch(setImage(cleanBase64));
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
        if (responseCode === 201) dispatch(setEnrolmentStatus(2));
      } else if (photoSavedStatus !== undefined) {
        setErrorMessage("Photo received, but it was not saved successfully.");
        setHasError(true);
      }

      if (responseCode !== 201) {
        setErrorMessage(
          enrollmentMessage ||
            `Photo submission failed with response code ${responseCode}.`,
        );
        setHasError(true);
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
      if (authSlice.userType === "faculty") {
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
        error.replace(/_/g, " ") || "Not Enrolled Yet. Please Contact Admin",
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

  const displayedPhoto =
    photoStatus === 1
      ? exchangePhoto
      : photoStatus === undefined
        ? loginPhoto
        : "";
  const showEnrollmentError =
    Number(authSlice.enrol_status_id) !== 3 &&
    (hasError || exchangeResponseCode !== 201);

  return (
    <div className="scroll-none mt-4 flex h-auto w-full flex-col gap-2 overflow-auto rounded-xl bg-white px-4 py-6 font-thin shadow-sm sm:mt-8 sm:rounded-2xl sm:px-7 sm:py-7">
      <section className="my-2 flex flex-col items-center justify-center gap-4 sm:my-5 sm:gap-5">
        {/* <SuccessIcon /> */}
        <img
          src={getPhotoSource(displayedPhoto) || no_pic}
          alt="Submitted student"
          className="h-[84px] w-[84px] rounded-full border border-[#E2E4EA] object-cover sm:h-[100px] sm:w-[100px]"
        />
        {/* heading */}
        {Boolean(displayedPhoto) && (
          <section className="w-full flex flex-col md:gap-1 gap-2 items-center md:my-1 my-2">
            {exchangeResponseCode === 201 && !hasError && (
              <h1 className="text-center font-dm-sans text-[19px] sm:text-[22px] md:text-[20px]">
                Photo Submitted!
              </h1>
            )}
            <p className="text-center font-dm-sans text-[14px] text-terms-gray sm:text-[16px] md:text-[15px]">
              Photo saved successfully
            </p>
          </section>
        )}
        {showEnrollmentError ? (
          <span className="text-center font-dm-sans text-[14px] text-red-500 sm:text-[16px] md:text-[15px]">
            Enrollment status: {errorMessage}
          </span>
        ) : (
          <ButtonField
            containerStyle="mt-3 w-full sm:w-auto"
            className={`${Styles.btn} w-full sm:w-auto`}
            disabled={loading}
            title={
              authSlice.userType === "faculty"
                ? "Go to Staff Desk"
                : "Issue Credential"
            }
            onClick={createQr}
          />
        )}
      </section>
    </div>
  );
};

export default SuccessView;
