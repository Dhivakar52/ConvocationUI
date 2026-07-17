/* eslint-disable react-hooks/set-state-in-effect */
import QR from "../../assets/images/qrNot.png";
import profilePic from "../../assets/images/profilePic.png";
import { useEffect, useState } from "react";
import { ApiClient } from "../../utils/api";
import { useDispatch, useSelector } from "react-redux";
import { setStudentInfo } from "../../redux/userSlice";
import SecretComponent from "./SecretComponent";
import type { RootState } from "../../redux/store";
import Loader from "../Loader/Loader";
import QRCode from "react-qr-code";
import WalletCardView from "./WalletCardView";
import { formatDisplayDate } from "../../utils/helpers";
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
  const userDetail = authState?.authSlice?.userDetail;
  const studentRecord = Array.isArray(userDetail)
    ? userDetail.at(0)
    : userDetail;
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

  const studentName =
    student?.given_name || studentRecord?.student_name || "Student";
  const studentId =
    student?.student_id ||
    studentRecord?.student_digital_id ||
    authState?.authSlice?.student_id ||
    "-:-";
  const profileImage = student?.portrait
    ? `data:image/jpeg;base64,${student.portrait}`
    : studentRecord?.photo
      ? `data:image/jpeg;base64,${studentRecord.photo}`
      : profilePic;
  const dob = student?.date_of_birth || studentRecord?.date_of_birth;
  const department =
    student?.degree || student?.program || studentRecord?.degree || "-:-";
  const address =
    student?.address ||
    [studentRecord?.address, studentRecord?.city, studentRecord?.state]
      .filter(Boolean)
      .join(", ") ||
    "-:-";
  const enrollmentDate = student?.issue_date;
  const infoItems = [
    {
      icon: <CalendarDays size={19} />,
      label: "Date of Birth",
      value: formatDisplayDate(dob),
    },
    {
      icon: <Phone size={19} />,
      label: "Phone Number",
      value: phone_secret(isPhoneShow, studentRecord?.stud_mobile_no),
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
      value: email_secret(isEmailShow, authState?.authSlice?.email),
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
      <div className="grid min-h-full grid-cols-1 gap-3 p-3 md:grid-cols-2 xl:h-full xl:min-h-[760px] xl:grid-cols-[minmax(280px,30%)_minmax(0,1fr)] xl:grid-rows-[minmax(260px,0.42fr)_minmax(360px,0.58fr)] xl:p-5">
        <section className="overflow-hidden rounded-[10px] bg-white p-4 shadow-sm xl:min-h-0">
          <div className="flex flex-col items-center text-center">
            <img
              src={profileImage}
              className="h-[118px] w-[118px] rounded-full border-2 border-[#2D60FF] object-cover"
              alt="student"
            />
            <h2 className="mt-5 text-[18px] font-semibold text-[#162033]">
              {studentName}
            </h2>
            <p className="mt-1 text-[14px] text-[#666666]">
              Enrolled on{" "}
              {formatDisplayDate(enrollmentDate)}
            </p>
            <div className="mt-1 flex flex-wrap justify-center gap-2">
              <span className="rounded-full bg-[#E4F1FF] px-3 py-1 text-[14px] text-[#1F2937]">
                {studentId}
              </span>
              <span className="rounded-full bg-[#FFECEC] px-3 py-1 text-[14px] text-[#1F2937]">
                Active
              </span>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[10px] bg-white shadow-sm xl:min-h-0">
          <div className="flex h-[50px] items-center gap-3 border-b border-[#E5E7EB] px-5">
            <User size={20} strokeWidth={2.4} />
            <h2 className="text-[18px] font-medium text-[#111111]">
              Student Information
            </h2>
          </div>

          <div className="relative grid grid-cols-1 gap-x-6 gap-y-4 px-5 py-5 pb-14 sm:grid-cols-2 xl:gap-y-2 xl:pb-5">
            {infoItems.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                className="flex min-w-0 gap-3"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#DDEEFF] text-[#0B1628]">
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] text-[#666666]">{item.label}</p>
                  <p className="mt-0.5 flex max-h-[58px] flex-wrap items-center gap-2 overflow-hidden break-words text-[14px] leading-snug text-[#111111]">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
            <button
              type="button"
              className="absolute bottom-4 right-5 grid h-8 w-8 place-items-center rounded-full bg-[#07182C] text-white"
            >
              <ChevronDown size={18} />
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-[10px] bg-white shadow-sm xl:min-h-0">
          <div className="flex h-[52px] items-center gap-3 border-b border-[#E5E7EB] px-5">
            <KeyRound size={20} strokeWidth={2.4} />
            <h2 className="text-[18px] font-medium text-[#111111]">
              Student Digital ID
            </h2>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 px-5 py-4 xl:h-[calc(100%-52px)]">
            <section className="rounded-[8px] border border-[#DADDE4] bg-white p-3">
              {studentId !== "-:-" ? (
                <QRCode value={studentId} className="h-[150px] w-[150px]" />
              ) : (
                <img
                  src={QR}
                  className="h-[150px] w-[150px] object-contain"
                  alt="qr"
                />
              )}
            </section>
            <button
              type="button"
              className="flex h-10 w-full max-w-[250px] items-center justify-center gap-2 rounded-[6px] border border-[#DADDE4] bg-white text-[14px] text-[#666666]"
            >
              <Download size={17} />
              Download QR Code
            </button>
          </div>
        </section>

        <section className="overflow-hidden rounded-[10px] bg-white shadow-sm xl:min-h-0">
          <div className="flex h-[52px] items-center gap-3 border-b border-[#E5E7EB] px-5">
            <WalletCards size={20} strokeWidth={2.4} />
            <h2 className="text-[18px] font-medium text-[#111111]">
              Wallet Details
            </h2>
          </div>

          <div className="px-5 py-3 xl:h-[calc(100%-52px)] xl:overflow-y-auto">
            <WalletCardView />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {actionCards.map((action) => (
                <button
                  key={action.title}
                  type="button"
                  className="flex h-[54px] items-center gap-3 rounded-[7px] border border-[#E0E4EF] bg-white px-4 text-left shadow-[0_1px_4px_rgba(16,24,40,0.04)]"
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
