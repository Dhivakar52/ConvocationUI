import React from "react";
import { formatDisplayDate } from "../../utils/helpers";
import mdocBackground from "../../assets/images/bg.jpg";
import campusImage from "../../assets/images/campus.png";
import srm_logo from "../../assets/images/srmLogo.png";
import profilePlaceholder from "../../assets/images/profilePic.png";
import { getStudentImageSource } from "../../utils/studentDetail";

type CredentialProps = {
  name: string;
  fatherName: string;
  studentId: string;
  program: string;
  issueDate: string;
  academicYear: string;
  gender: string;
  dob: string;
  address: string;
  city: string;
  campus: string;
  degree: string;
  regNo: string;
  graduationType: string;
  image: string | undefined;
};

const CredentialCardView: React.FC<CredentialProps> = ({
  name,
  fatherName,
  studentId,
  program,
  issueDate,
  academicYear,
  gender,
  dob,
  address,
  city,
  campus,
  degree,
  regNo,
  graduationType,
  image,
}) => {
  const profileImage = getStudentImageSource(image) || profilePlaceholder;

  const detailRows = [
    [
      { label: "Given Name", value: name },
      { label: "Father Name", value: fatherName },
      { label: "Student ID", value: studentId },
    ],
    [
      { label: "Program", value: program },
      {
        label: "Credential Issued Date",
        value: formatDisplayDate(issueDate),
      },
      { label: "Academic Year", value: academicYear },
    ],
    [
      { label: "Gender", value: gender },
      { label: "Date of Birth", value: formatDisplayDate(dob) },
      { label: "Degree", value: degree },
    ],
    [
      { label: "Address", value: address },
      { label: "City", value: city },
      { label: "Campus", value: campus },
    ],
    [
      { label: "Registration No", value: regNo },
      { label: "Graduation Type", value: graduationType },
      null,
    ],
  ];

  return (
    <div
      className="w-full rounded-[10px] bg-cover bg-center p-2 shadow-[0_14px_36px_rgba(15,23,42,0.16)] sm:p-4 lg:p-5 xl:p-7 2xl:p-9"
      style={{ backgroundImage: `url(${campusImage})` }}
    >
      <div className="mx-auto w-[100%]">
        <section
          className="relative min-h-0 overflow-hidden rounded-[10px] bg-cover bg-center px-3 py-4 text-white shadow-[0_18px_38px_rgba(2,6,23,0.22)] sm:px-5 lg:px-9 xl:min-h-[600px] 2xl:min-h-[640px]"
          style={{ backgroundImage: `url(${mdocBackground})` }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(118deg,rgba(7,56,143,0.94)_0%,rgba(18,63,179,0.9)_48%,rgba(15,72,216,0.93)_100%)]" />
          <div className="absolute inset-0 bg-[#0b347f]/30" />
          <div className="relative flex items-start justify-between gap-5">
            <div className="flex items-center gap-3">
              <span className="rounded-[4px] bg-[#3ef05e] px-3 py-1 text-[14px] font-semibold leading-none text-[#073d18] max-sm:text-[12px]">
                mDoc
              </span>
              <p className="text-[14px] font-semibold text-white max-sm:text-[13px]">
                SRM Student ID Credential
              </p>
            </div>
            <div className="flex items-center gap-2 whitespace-nowrap pt-1 text-[14px] font-medium text-[#dbe6ff] max-md:text-[13px] max-sm:hidden">
              <span className="h-2 w-2 rounded-full bg-[#3ef05e]" />
              Valid unthil 15 Aug 2026
            </div>
          </div>

          <div className="relative mt-5 flex items-center justify-between gap-3 sm:mt-6 sm:gap-6">
            <div className="flex min-w-0 items-center gap-3 sm:gap-5 lg:gap-7">
              <img
                src={profileImage}
                alt="profile"
                className="h-[121px] w-[113px] rounded-[8px] border-2 border-white/85 object-cover shadow-[0_8px_18px_rgba(0,0,0,0.22)] max-sm:h-[94px] max-sm:w-[88px]"
              />
              <div className="min-w-0">
                <h3 className="break-words text-[16px] font-semibold leading-tight text-white sm:text-[18px]">
                  {name || "-:-"}
                </h3>
                <p className="mt-1 text-[14px] font-medium leading-tight text-[#d9e4ff] max-sm:text-[13px]">
                  {program}
                </p>
                <p className="mt-1 text-[14px] font-medium leading-tight text-[#d9e4ff] max-sm:text-[13px]">
                  {studentId}
                </p>
              </div>
            </div>
            <div className="mr-3 grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-white bg-white/95 text-[9px] font-bold leading-none text-[#1645b7] shadow-[0_5px_14px_rgba(0,0,0,0.16)] max-sm:hidden">
              <img
                src={srm_logo}
                alt="DRM Logo"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          <div className="relative mt-6 grid grid-cols-2 gap-x-4 gap-y-0 sm:mt-8 sm:gap-x-6 lg:mt-9 lg:grid-cols-3 lg:gap-x-8 xl:gap-x-11">
            {detailRows.map((row, rowIndex) =>
              row.map((item, index) =>
                item ? (
                  <div
                    key={`${item.label}-${rowIndex}-${index}`}
                    className="min-h-[62px] min-w-0 border-b border-white/22 py-2.5 sm:min-h-[72px] sm:py-3"
                  >
                    <p className="text-[13px] font-medium leading-tight text-[#a9bff4] max-sm:text-[12px]">
                      {item.label}
                    </p>
                    <p className="mt-1 break-words text-[12px] font-medium leading-[1.3] text-white sm:text-[13px]">
                      {item.value || "-:-"}
                    </p>
                  </div>
                ) : (
                  <div
                    key={`empty-${rowIndex}-${index}`}
                    className="hidden lg:block"
                  />
                ),
              ),
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CredentialCardView;
