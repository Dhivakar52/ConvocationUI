import React from "react";
import { AppleIcon, GoogleIcon, RightArrowIcon } from "../../assets/icons";
import CredentialCardView from "./CredentialCardView";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { Collapse } from "antd";

type T_WALLET = {
  icon: React.ReactNode;
  title: string;
  description: string;
};
const Wallet_Data: T_WALLET[] = [
  {
    icon: <GoogleIcon />,
    title: "Google Wallet",
    description: "Add a google wallet",
  },
  {
    icon: <AppleIcon />,
    title: "Apple Wallet",
    description: "Add a apple wallet",
  },
];
const WalletView = () => {
  const { student_Detail } = useSelector((state: RootState) => state.authSlice);
  const image_background = ({ Icon }: { Icon: React.ReactNode }) => {
    return (
      <section className="h-11.75 w-11.75 bg-gray-100 rounded-[50%] flex justify-center items-center">
        {Icon}
      </section>
    );
  };
  const wallet_background = (wallet_items: T_WALLET) => {
    return (
      <section className="custom-box-shadow w-full h-auto px-6 rounded-[10px] py-2 bg-white flex justify-left items-center gap-16">
        <div className="flex gap-3 justify-center items-center">
          {image_background({ Icon: wallet_items.icon })}
          <div>
            <h1 className="font-dm-sans md:text-[16px] text-[18px] my-1 text-black">
              {wallet_items.title}
            </h1>
            <p className="font-dm-sans md:text-[14px] text-[16px] text-terms-gray">
              {wallet_items.description}
            </p>
          </div>
        </div>
        <RightArrowIcon />
      </section>
    );
  };
  return (
    <div className="w-full">
      <h2 className="mt-6 ml-6 ">Wallet Options</h2>
      <section className="flex gap-5 ml-10 mt-6">
        {Wallet_Data.map((w_item, index) => {
          return <section key={index}>{wallet_background(w_item)}</section>;
        })}
      </section>
      <div className="border border-gray-300 w-[92%] mx-auto mb-2  mt-6" />
      <section className="w-[92%] mx-auto mt-6">
        <Collapse
          collapsible={student_Detail?.student_id ? "header" : "disabled"}
          styles={{
            header: { backgroundColor: "#fff", font: "DM Sans, sans-serif" },
            body: {
              marginBottom: "100px",
            },
            root: {
              backgroundColor: "transparent",
              border: "none",
              font: "DM Sans, sans-serif",
            },
            title: {
              font: "DM Sans, sans-serif",
            },
          }}
          items={[
            {
              key: "1",
              label: "SRM Student ID Credential",
              children: (
                <section className="w-full">
                  <CredentialCardView
                    name={student_Detail?.given_name ?? "-:-"}
                    familyName={student_Detail?.family_name ?? "-:-"}
                    studentId={student_Detail?.student_id ?? "-:-"}
                    program={student_Detail?.program ?? "-:-"}
                    issueDate={student_Detail?.issue_date ?? "-:-"}
                    academicYear={student_Detail?.academic_year ?? "-:-"}
                    gender={student_Detail?.gender ?? "-:-"}
                    dob={student_Detail?.date_of_birth ?? "-:-"}
                    address={student_Detail?.address ?? "-:-"}
                    city={student_Detail?.city ?? "-:-"}
                    campus={student_Detail?.campus ?? "-:-"}
                    degree={student_Detail?.degree ?? "-:-"}
                    regNo={student_Detail?.registration_no ?? "-:-"}
                    graduationType={student_Detail?.graduation_type ?? "-:-"}
                    image={student_Detail?.portrait ?? "-:-"}
                  />
                </section>
              ),
            },
          ]}
        />
      </section>
      {/* <section className="w-full">
        <CredentialCardView
          name={student_Detail?.given_name ?? "-:-"}
          familyName={student_Detail?.family_name ?? "-:-"}
          studentId={student_Detail?.student_id ?? "-:-"}
          program={student_Detail?.program ?? "-:-"}
          issueDate={student_Detail?.issue_date ?? "-:-"}
          academicYear={student_Detail?.academic_year ?? "-:-"}
          gender={student_Detail?.gender ?? "-:-"}
          dob={student_Detail?.date_of_birth ?? "-:-"}
          address={student_Detail?.address ?? "-:-"}
          city={student_Detail?.city ?? "-:-"}
          campus={student_Detail?.campus ?? "-:-"}
          degree={student_Detail?.degree ?? "-:-"}
          regNo={student_Detail?.registration_no ?? "-:-"}
          graduationType={student_Detail?.graduation_type ?? "-:-"}
          image={student_Detail?.portrait ?? "-:-"}
        />
      </section> */}
    </div>
  );
};

export default WalletView;
