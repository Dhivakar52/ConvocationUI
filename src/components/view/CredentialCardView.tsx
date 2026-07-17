import React from "react";
import { formatDisplayDate } from "../../utils/helpers";
import mdocBackground from "../../assets/images/bg.jpg";
import campusImage from "../../assets/images/campus.png";
import srm_logo from "../../assets/images/srmLogo.png";
import profilePlaceholder from "../../assets/images/profilePic.png";

type CredentialProps = {
  name: string;
  familyName: string;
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
  familyName,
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
  const profileImage =
    image && image !== "-:-"
      ? `data:image/jpeg;base64,${image}`
      : profilePlaceholder;

  const detailRows = [
    [
      { label: "Given Name", value: name },
      { label: "Family Name", value: familyName },
      { label: "Student ID", value: studentId },
    ],
    [
      { label: "Program", value: program },
      { label: "Issue Date", value: formatDisplayDate(issueDate) },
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
      className="w-full rounded-[10px] bg-cover bg-center p-9 shadow-[0_14px_36px_rgba(15,23,42,0.16)] max-xl:p-7 max-lg:p-5 max-sm:p-3"
      style={{ backgroundImage: `url(${campusImage})` }}
    >
      <div className="mx-auto w-[100%]">
        <section
          className="relative min-h-[640px] overflow-hidden rounded-[10px] bg-cover bg-center px-9 py-5 text-white shadow-[0_18px_38px_rgba(2,6,23,0.22)] max-xl:min-h-[600px] max-lg:min-h-0 max-md:px-5"
          style={{ backgroundImage: `url(${mdocBackground})` }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(118deg,rgba(7,56,143,0.94)_0%,rgba(18,63,179,0.9)_48%,rgba(15,72,216,0.93)_100%)]" />
          <div className="absolute inset-0 bg-[#0b347f]/30" />
          <div className="relative flex items-start justify-between gap-5">
            <div className="flex items-center gap-3">
              <span className="rounded-[7px] bg-[#3ef05e] px-3 py-1 text-[14px] font-semibold leading-none text-[#073d18] max-sm:text-[12px]">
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

          <div className="relative mt-6 flex items-center justify-between gap-6">
            <div className="flex items-center gap-7 max-sm:gap-4">
              <img
                src={profileImage}
                alt="profile"
                className="h-[121px] w-[113px] rounded-[8px] border-2 border-white/85 object-cover shadow-[0_8px_18px_rgba(0,0,0,0.22)] max-sm:h-[94px] max-sm:w-[88px]"
              />
              <div>
                <h3 className="text-[18px] font-semibold leading-tight text-white max-sm:text-[16px]">
                  {name}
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

          <div className="relative mt-9 grid grid-cols-3 gap-x-11 gap-y-0 max-lg:gap-x-6 max-md:grid-cols-2 max-sm:grid-cols-1">
            {detailRows.map((row, rowIndex) =>
              row.map((item, index) =>
                item ? (
                  <div
                    key={`${item.label}-${rowIndex}-${index}`}
                    className="min-h-[72px] border-b border-white/22 py-3"
                  >
                    <p className="text-[13px] font-medium leading-tight text-[#a9bff4] max-sm:text-[12px]">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[13px] font-medium leading-[1.26] text-white max-sm:text-[12px]">
                      {item.value || "-:-"}
                    </p>
                  </div>
                ) : (
                  <div
                    key={`empty-${rowIndex}-${index}`}
                    className="max-md:hidden"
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
