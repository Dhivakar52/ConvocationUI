/* eslint-disable react-hooks/set-state-in-effect */
import profilePic from "../../assets/images/profilePic.png";
import { useEffect, useState } from "react";
import { ApiClient } from "../../utils/api";
import { useDispatch, useSelector } from "react-redux";
import {
  setStudentDetailWithCredentialResponse,
  setStudentInfo,
} from "../../redux/userSlice";
import SecretComponent from "./SecretComponent";
import type { RootState } from "../../redux/store";
import Loader from "../Loader/Loader";
import QRCode from "react-qr-code";
import WalletCardView from "./WalletCardView";
import { formatDisplayDate } from "../../utils/helpers";
import {
  getStudentDetailRecord,
  getStudentImageSource,
} from "../../utils/studentDetail";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CreditCard,
  Download,
  History,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Plus,
  User,
  WalletCards,
} from "lucide-react";

const StudentInfoView = () => {
  const client = new ApiClient();
  const dispatch = useDispatch();

  const authState = useSelector((state: RootState) => state);

  const [isEmailShow, setIsEmailShow] = useState<boolean>(true);

  const [isPhoneShow, setIsPhoneShow] = useState<boolean>(true);

  const [loader, setLoader] = useState<boolean>(true);

  const student = authState?.authSlice?.student_Detail;
  const endpointStudent = getStudentDetailRecord(
    authState?.authSlice?.studentDetailWithCredentialResponse,
  );
  const userDetail = authState?.authSlice?.userDetail;
  const studentRecord = Array.isArray(userDetail)
    ? userDetail.at(0)
    : userDetail;
  console.log(authState?.authSlice?.Qr);

  const getStudentInfo = async () => {
    setLoader(true);

    try {
      const res = await client.getMethod(
        `studentdetailwithcredential?student_id=${authState?.authSlice?.student_id?.toString()}`,
        authState?.authSlice?.token,
      );

      dispatch(setStudentDetailWithCredentialResponse(res));
      console.log(res?.data?.at(0)?.mdoc_credential);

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

  const studentName =
    endpointStudent?.student_name ||
    [endpointStudent?.first_name, endpointStudent?.last_name]
      .filter(Boolean)
      .join(" ") ||
    [student?.given_name, student?.family_name].filter(Boolean).join(" ") ||
    studentRecord?.student_name ||
    "Student";
  const studentId =
    endpointStudent?.student_ref_id ||
    endpointStudent?.enrollment_no ||
    endpointStudent?.student_digital_id ||
    endpointStudent?.student_id?.toString() ||
    student?.student_id ||
    studentRecord?.student_digital_id ||
    authState?.authSlice?.student_id ||
    "-:-";
  const profileImage =
    getStudentImageSource(
      endpointStudent?.photo_base64 ||
        endpointStudent?.photo ||
        student?.portrait ||
        studentRecord?.photo,
    ) || profilePic;
  const dob =
    endpointStudent?.dob ||
    endpointStudent?.date_of_birth ||
    student?.date_of_birth ||
    studentRecord?.date_of_birth;
  const department =
    endpointStudent?.degree ||
    endpointStudent?.program ||
    student?.degree ||
    student?.program ||
    studentRecord?.degree ||
    "-:-";
  const address =
    endpointStudent?.address ||
    [endpointStudent?.city, endpointStudent?.state]
      .filter(Boolean)
      .join(", ") ||
    student?.address ||
    [studentRecord?.address, studentRecord?.city, studentRecord?.state]
      .filter(Boolean)
      .join(", ") ||
    "-:-";
  const enrollmentDate =
    endpointStudent?.acs_enrolled_date ||
    endpointStudent?.enrollment_date ||
    endpointStudent?.issue_date ||
    student?.issue_date;
  const phoneNumber =
    endpointStudent?.stud_mobile_no || studentRecord?.stud_mobile_no;
  const email =
    endpointStudent?.officialmail_id ||
    endpointStudent?.personalmail_id ||
    authState?.authSlice?.email;
  const enrollmentStatus = endpointStudent?.enrollment_status || "Active";
  const infoItems = [
    {
      icon: <CalendarDays size={19} />,
      label: "Date of Birth",
      value: formatDisplayDate(dob),
    },
    {
      icon: <Phone size={19} />,
      label: "Phone Number",
      value: phone_secret(isPhoneShow, phoneNumber),
    },
    {
      icon: <Building2 size={19} />,
      label: "Department",
      value: department,
    },
    {
      icon: <MapPin size={19} />,
      label: "Address",
      value: address,
    },
    {
      icon: <Mail size={19} />,
      label: "Email",
      value: email_secret(isEmailShow, email),
    },
  ];
  const actionCards = [
    {
      icon: <CreditCard size={20} />,
      title: "Pay fees",
      description: "Pay your campus fees",
    },
    {
      icon: <History size={20} />,
      title: "Transaction History",
      description: "View transaction history",
    },
    {
      icon: <BadgeCheck size={20} />,
      title: "Digital ID Usage",
      description: "View & use your ID",
    },
    {
      icon: <Plus size={20} />,
      title: "Add Funds",
      description: "Top up your wallet",
    },
  ];

  return (
    <div className="min-h-full w-full bg-[#F4F4F6] font-dm-sans">
      <div className="grid min-h-full min-w-0 grid-cols-1 gap-2 p-1 sm:gap-2.5 sm:p-2.5 md:grid-cols-2 xl:h-full xl:min-h-[650px] xl:grid-cols-[minmax(250px,30%)_minmax(0,1fr)] xl:grid-rows-[220px_minmax(320px,1fr)] xl:p-3">
        <section className="min-w-0 overflow-hidden rounded-[9px] bg-white p-3 shadow-sm xl:min-h-0">
          <div className="flex flex-col items-center text-center">
            <img
              src={profileImage}
              className="h-[92px] w-[92px] rounded-full border-2 border-[#2D60FF] object-cover"
              alt="student"
            />
            <h2 className="mt-3 text-[16px] font-semibold text-[#162033]">
              {studentName}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#666666]">
              Enrolled on {formatDisplayDate(enrollmentDate)}
            </p>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-[#E4F1FF] px-2.5 py-0.5 text-[12px] text-[#1F2937]">
                {studentId}
              </span>
              <span className="rounded-full bg-[#FFECEC] px-2.5 py-0.5 text-[12px] text-[#1F2937]">
                {enrollmentStatus}
              </span>
            </div>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-[10px] bg-white shadow-sm xl:min-h-0">
          <div className="flex h-[40px] items-center gap-2 border-b border-[#E5E7EB] px-3 sm:h-[42px] sm:px-4">
            <User size={18} strokeWidth={2.4} />
            <h2 className="text-[14px] font-medium text-[#111111] sm:text-[16px]">
              Student Information
            </h2>
          </div>

          <div className="relative grid min-w-0 grid-cols-1 gap-x-5 gap-y-2.5 px-3 py-3 pb-10 sm:grid-cols-2 sm:px-4 xl:pb-3">
            {infoItems.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                className="flex min-w-0 gap-2.5"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#DDEEFF] text-[#0B1628] [&>svg]:h-4 [&>svg]:w-4">
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] text-[#666666]">{item.label}</p>
                  <p className="mt-0.5 flex max-h-[44px] flex-wrap items-center gap-1.5 overflow-hidden break-words text-[12px] leading-snug text-[#111111]">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="absolute bottom-3 right-4 grid h-7 w-7 place-items-center rounded-full bg-[#07182C] text-white"
            >
              <ChevronDown size={18} />
            </button>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-[10px] bg-white shadow-sm xl:min-h-0">
          <div className="flex h-[40px] items-center gap-2 border-b border-[#E5E7EB] px-3 sm:h-[42px] sm:px-4">
            <KeyRound size={18} strokeWidth={2.4} />
            <h2 className="text-[14px] font-medium text-[#111111] sm:text-[16px]">
              Student Digital ID
            </h2>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 px-3 py-3 sm:px-4 xl:h-[calc(100%-42px)]">
            <section className="rounded-[7px] border border-[#DADDE4] bg-white p-2.5">
              <QRCode
                value={authState?.authSlice?.Qr as string}
                className="h-auto w-full max-w-[120px]"
              />
            </section>
            <button
              type="button"
              className="flex h-9 w-full max-w-[220px] items-center justify-center gap-2 rounded-[6px] border border-[#DADDE4] bg-white text-[12px] text-[#666666]"
            >
              <Download size={17} />
              Download QR Code
            </button>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-[10px] bg-white shadow-sm xl:min-h-0">
          <div className="flex h-[40px] items-center gap-2 border-b border-[#E5E7EB] px-3 sm:h-[42px] sm:px-4">
            <WalletCards size={18} strokeWidth={2.4} />
            <h2 className="text-[14px] font-medium text-[#111111] sm:text-[16px]">
              Wallet Details
            </h2>
          </div>

          <div className="min-w-0 overflow-hidden px-3 py-2.5 sm:px-4 xl:h-[calc(100%-42px)] xl:overflow-y-auto">
            <WalletCardView />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {actionCards.map((action) => (
                <button
                  key={action.title}
                  type="button"
                  className="flex h-[46px] items-center gap-2.5 rounded-[7px] border border-[#E0E4EF] bg-white px-3 text-left shadow-[0_1px_4px_rgba(16,24,40,0.04)]"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1857D6] text-white shadow-[0_5px_10px_rgba(24,87,214,0.25)]">
                    {action.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium text-[#111111]">
                      {action.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[12px] text-[#8A93A5]">
                      {action.description}
                    </span>
                  </span>
                  <ChevronRight className="shrink-0 text-[#66768F]" size={18} />
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default StudentInfoView;
