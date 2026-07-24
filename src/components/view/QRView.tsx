import QRCode from "react-qr-code";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { useEffect, useState } from "react";
import { ApiClient } from "../../utils/api";
import { setQr, setStudentInfo } from "../../redux/userSlice";
import { sse } from "../../utils/sse";
import { useNavigate } from "react-router-dom";

const QRView = () => {
  const { authSlice } = useSelector((state: RootState) => state);
  const { Qr } = useSelector((state: RootState) => state.authSlice);
  const [isLoader, setIsLoader] = useState<boolean>(false);
  const client = new ApiClient();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState<string>("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data]: any = sse({ studentId: authSlice?.student_id });

  const offerUrl = async () => {
    const base64String = `data:image/jpeg;base64,${authSlice?.photo}`;
    if (!base64String) return;
    // const result = base64String?.split("base64,")[1];
    const payload = {
      credentialType: "StudentIdentityCredential_mdoc",
      x_Request_ID: `StudentIdentityCredential_mdoc-${authSlice?.student_id?.toString()}`,
      // credentialData: {
      //   studentId: authSlice?.student_id?.toString() ?? "",
      //   email: authSlice?.email ?? "",
      //   photo: result ?? "",
      // },
    };
    setIsLoader(true);
    setError("");
    try {
      const response = await client.postMethod(
        "offerURL",
        payload,
        authSlice.token,
      );
      if (response) {
        dispatch(setQr(response?.offerUrl));
        setIsLoader(false);
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      setError("Failed to generate QR code");
      setIsLoader(false);
    }
  };

  // const callEnrollment = async () => {
  //   try {
  //     const payload = {
  //       student_id: authSlice?.student_id ?? "",
  //       enrol_status_id: 3,
  //       status_remarks: "test",
  //       status_response: "test",
  //       submitted_by: authSlice?.student_id ?? "",
  //     };
  //     const response = await client.postMethod(
  //       "enrollmentstatus",
  //       payload,
  //       authSlice.token,
  //     );

  //     console.log("update enrolment status on Qr------", response);
  //   } catch (error) {
  //     console.log(error, "enrollmentstatus error on Qr------");
  //   }
  // };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    offerUrl();
  }, []);

  useEffect(() => {
    if (data?.mdoc_credential === null) {
      return;
    } else if (data?.mdoc_credential?.length > 0) {
      // callEnrollment();
      const img_tag = data?.mdoc_credential?.at(0)?.credentials;
      const final = JSON.parse(img_tag);
      dispatch(setStudentInfo(final));
      navigate("/student/dashboard");
    }
  }, [data]);

  if (isLoader) {
    return (
      <div className="flex min-h-[260px] items-center justify-center px-4 text-center text-sm text-gray-600 sm:min-h-[360px]">
        {error ? error : "Loading..."}
      </div>
    );
  }
  return (
    <div className="flex min-h-[calc(100dvh-90px)] w-full flex-col items-center justify-center gap-4 overflow-y-auto px-4 py-6 sm:gap-5 sm:px-6 sm:py-8 md:min-h-[70vh]">
      <div className="w-full max-w-md text-center">
        <h2 className="mb-2 text-xl font-bold leading-tight text-gray-800 sm:mb-4 sm:text-2xl">
          ✅ QR Code Generated Successfully!
        </h2>
        <p className="mb-3 text-sm leading-relaxed text-gray-600 sm:mb-6 sm:text-base md:text-lg">
          Your QR code is ready to use. Open your mobile camera or any QR
          scanner app and point it at the code below to scan instantly.
        </p>
      </div>

      <div className="w-full max-w-[260px] rounded-xl border-2 border-dashed border-gray-200 bg-white p-3 shadow-lg sm:max-w-[290px] sm:p-4">
        <QRCode
          value={Qr ?? ""}
          title="QR Code"
          level="L"
          size={256}
          style={{ height: "auto", maxWidth: "100%", width: "100%" }}
        />
      </div>

      <p className="max-w-sm px-2 text-center text-xs leading-relaxed text-gray-500 sm:text-sm">
        Tip: Works with iPhone Camera, Google Lens, or any QR scanner app
      </p>
    </div>
  );
};

export default QRView;
