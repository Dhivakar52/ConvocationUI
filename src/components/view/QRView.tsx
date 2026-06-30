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
    return <div>{error ? error : "Loading..."}</div>;
  }
  return (
    <div className="h-[70vh] flex flex-col justify-center items-center gap-5 p-8">
      <div className="text-center max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          ✅ QR Code Generated Successfully!
        </h2>
        <p className="text-lg text-gray-600 mb-6 leading-relaxed">
          Your QR code is ready to use. Open your mobile camera or any QR
          scanner app and point it at the code below to scan instantly.
        </p>
      </div>

      <div className="p-4 bg-white rounded-xl shadow-lg border-2 border-dashed border-gray-200">
        <QRCode value={Qr ?? ""} title="QR Code" level="L" />
      </div>

      <p className="text-sm text-gray-500 text-center">
        Tip: Works with iPhone Camera, Google Lens, or any QR scanner app
      </p>
    </div>
  );
};

export default QRView;
