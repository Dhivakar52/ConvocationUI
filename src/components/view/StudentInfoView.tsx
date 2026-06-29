/* eslint-disable react-hooks/set-state-in-effect */
import { KeyIcon, UserIcon, WalletIcon } from "../../assets/icons";
import { COLOR } from "../../utils/colors";
import QR from "../../assets/images/qrNot.png";
import { useEffect, useState } from "react";
import { ApiClient } from "../../utils/api";
import { useDispatch, useSelector } from "react-redux";
import { setStudentInfo } from "../../redux/userSlice";
import type { I_STUDENT } from "../../constants/reduxTypes";
import SecretComponent from "./SecretComponent";
import type { RootState } from "../../redux/store";
import Loader from "../Loader/Loader";
import QRCode from "react-qr-code";
import moment from "moment";
import WalletCardView from "./WalletCardView";

const StudentInfoView = () => {
  const client = new ApiClient();

  const dispatch = useDispatch();

  const authState = useSelector((state: RootState) => state);

  const [studentInfo] = useState<I_STUDENT[]>([]);

  const [isEmailShow, setIsEmailShow] = useState<boolean>(true);

  const [isPhoneShow, setIsPhoneShow] = useState<boolean>(true);

  const [loader, setLoader] = useState<boolean>(true);

  const student = authState?.authSlice?.student_Detail;
  console.log(authState?.authSlice);

  const getStudentInfo = async () => {
    setLoader(true);

    try {
      const res = await client.getMethod(
        `studentdetailwithcredentialbyid/${authState?.authSlice?.student_id?.toString()}`,
        authState?.authSlice?.token,
      );

      if (res?.data?.at(0)?.mdoc_credential?.length > 0) {
        const img_tag = res?.data?.at(0)?.mdoc_credential?.at(0)?.credentials;

        const { Item1 } = JSON.parse(img_tag);
        console.log(Item1);
        dispatch(setStudentInfo(Item1));
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    getStudentInfo();
  }, []);

  const email_secret = (isShow: boolean, email: string | undefined) => {
    if (!email) return "-:-";

    const firstHalf = isShow ? "xxxxx" : email?.slice(0, 5);

    const secondHalf = email?.slice(5);

    const finalMail = `${firstHalf}${secondHalf}`;

    return (
      <>
        <span className="break-all">{finalMail}</span>

        <span
          className="cursor-pointer"
          onClick={() => setIsEmailShow(!isEmailShow)}
        >
          <SecretComponent isShow={isEmailShow} />
        </span>
      </>
    );
  };

  const phone_secret = (isShow: boolean, phoneNumber: string | undefined) => {
    if (!phoneNumber) return "-:-";

    const code = "+91";

    const first_half = isShow ? "xxxxxx" : phoneNumber?.slice(0, 5);

    const second_half = phoneNumber?.slice(5);

    const final = `${code} ${first_half}${second_half}`;

    return (
      <>
        <span>{final}</span>

        <span
          className="cursor-pointer"
          onClick={() => setIsPhoneShow(!isPhoneShow)}
        >
          <SecretComponent isShow={isPhoneShow} />
        </span>
      </>
    );
  };

  if (loader) return <Loader />;

  return (
    <div className="w-full h-full flex flex-col gap-4 p-3 md:p-4 overflow-hidden box-border">
      {/* ================= STUDENT INFO ================= */}

      <section className="bg-white rounded-[10px] shadow-sm w-full p-4 md:p-5 overflow-hidden">
        {/* HEADER */}

        <div className="flex items-center gap-2 font-dm-sans mb-5">
          <span>
            <UserIcon height={20} color={COLOR.black} />
          </span>

          <span className="text-black text-[15px] mt-1">
            Student Information
          </span>
        </div>

        {/* CONTENT */}

        <div className="flex flex-col xl:flex-row gap-6">
          {/* IMAGE */}

          <div className="flex justify-center xl:justify-start shrink-0">
            <img
              src={`data:image/jpeg;base64,${authState?.authSlice?.student_Detail?.portrait}`}
              className="h-40 w-36 object-cover rounded-md border"
              alt="student"
            />
          </div>

          {/* DETAILS */}

          <div className="flex-1 flex flex-col gap-6 min-w-0">
            {/* TOP DETAILS */}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* COLUMN 1 */}

              <section className="flex flex-col gap-5 min-w-0">
                <div>
                  <h4 className="text-gray-400 text-[12px]">Full Name</h4>

                  <p className="text-gray-600 text-[14px] break-words">
                    {student?.given_name || "-:-"}
                  </p>
                </div>

                <div>
                  <h4 className="text-gray-400 text-[12px]">Student ID</h4>

                  <p className="text-gray-600 text-[14px] break-words">
                    {student?.student_id ?? "-:-"}
                  </p>
                </div>
              </section>

              {/* COLUMN 2 */}

              <section className="flex flex-col gap-5 min-w-0">
                <div>
                  <h4 className="text-gray-400 text-[12px]">Date of Birth</h4>

                  <p className="text-gray-600 text-[14px] capitalize">
                    {student?.date_of_birth
                      ? moment(student?.date_of_birth).format("DD-MM-YYYY")
                      : "-:-"}
                  </p>
                </div>

                <div>
                  <h4 className="text-gray-400 text-[12px]">Department</h4>

                  <p className="text-gray-600 text-[14px] break-words">
                    {student?.degree ?? "-:-"}
                  </p>
                </div>
              </section>

              {/* COLUMN 3 */}

              <section className="flex flex-col gap-5 min-w-0">
                <div>
                  <h4 className="text-gray-400 text-[12px]">Email</h4>

                  <p className="text-gray-600 text-[14px] flex items-center gap-2 flex-wrap break-all">
                    {email_secret(isEmailShow, authState?.authSlice?.email)}
                  </p>
                </div>

                <div>
                  <h4 className="text-gray-400 text-[12px]">Phone Number</h4>

                  <p className="text-gray-600 text-[14px] flex items-center gap-2 flex-wrap">
                    {phone_secret(
                      isPhoneShow,
                      studentInfo?.at(0)?.stud_mobile_no,
                    )}
                  </p>
                </div>
              </section>
            </div>

            {/* ADDRESS */}

            <div className="min-w-0">
              <h5 className="text-gray-400 text-[12px]">Address</h5>

              <p className="text-gray-600 text-[14px] break-words">
                {authState?.authSlice?.student_Detail?.address || "-:-"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BOTTOM SECTION ================= */}

      <section className="grid grid-cols-1 lg:grid-cols-[30%_70%] md:grid-cols-[30%_70%] gap-4 w-full overflow-hidden">
        {/* ================= DIGITAL ID ================= */}

        <div className="bg-white rounded-[10px] shadow-sm p-4 md:p-5 flex flex-col items-center gap-6 overflow-hidden">
          {/* HEADER */}

          <div className="w-full flex items-center gap-2 font-dm-sans">
            <span>
              <KeyIcon height={20} color={COLOR.black} />
            </span>

            <span className="text-black text-[15px] mt-1">
              Student Digital ID
            </span>
          </div>

          {/* QR */}

          <section className="border border-custom-gray rounded-[10px] p-4 flex justify-center items-center">
            {authState?.authSlice?.student_Detail?.student_id ? (
              <QRCode
                value={authState?.authSlice?.student_Detail?.student_id}
                className="w-32 h-32 sm:w-40 sm:h-40"
              />
            ) : (
              <img
                src={QR}
                className="h-28 w-28 sm:h-32 sm:w-32 object-contain"
                alt="qr"
              />
            )}
          </section>
        </div>

        {/* ================= WALLET ================= */}

        <div className="bg-white rounded-[10px] shadow-sm p-4 md:p-5 overflow-hidden">
          {/* HEADER */}

          <div className="flex items-center gap-2 font-dm-sans">
            <span>
              <WalletIcon height={20} color={COLOR.black} />
            </span>

            <span className="text-black text-[15px] mt-1">Wallet Details</span>
          </div>

          {/* CONTENT */}

          <div className="w-full flex flex-col justify-center items-center px-2 sm:px-6 gap-4">
            {/* <img
              src={IMG_WITH}
              className="h-28 w-28 sm:h-36 sm:w-36 object-contain"
              alt="wallet"
            /> */}

            {/* <WalletCard cardId={authState?.authSlice?.student_id ?? ""} /> */}
            <WalletCardView />

            {/* <ButtonField
              icon={<BalanceIcon color={COLOR.black} />}
              isIconVisible={true}
              iconPosition="left"
              iconLeftPosition="left-30"
              className={`w-full bg-gray-400 ${Styles.btn_outline}`}
              title="Add Funds"
              containerStyle="w-full"
              style={{
                cursor: "not-allowed",
                opacity: "0.2",
              }}
            /> */}
          </div>
        </div>
      </section>
    </div>
  );
};

export default StudentInfoView;
