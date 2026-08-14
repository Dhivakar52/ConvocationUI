// import React from "react";
// import { AppleIcon, GoogleIcon, RightArrowIcon } from "../../assets/icons";
import CredentialCardView from "./CredentialCardView";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

// type T_WALLET = {
//   icon: React.ReactNode;
//   title: string;
//   description: string;
// };
// const Wallet_Data: T_WALLET[] = [
//   {
//     icon: <GoogleIcon />,
//     title: "Google Wallet",
//     description: "Add a google wallet",
//   },
//   {
//     icon: <AppleIcon />,
//     title: "Apple Wallet",
//     description: "Add a apple wallet",
//   },
// ];
const WalletView = () => {
  const { student_Detail } = useSelector((state: RootState) => state.authSlice);
  // const image_background = ({ Icon }: { Icon: React.ReactNode }) => {
  //   return (
  //     <section className="flex h-[49px] w-[49px] shrink-0 items-center justify-center rounded-full bg-[#f2f2f2]">
  //       {Icon}
  //     </section>
  //   );
  // };
  // const wallet_background = (wallet_items: T_WALLET) => {
  //   return (
  //     <section className="flex min-h-[102px] w-full items-center justify-between rounded-[12px] border border-[#e7e7e9] bg-white px-6 shadow-[0_1px_4px_rgba(15,23,42,0.08)]">
  //       <div className="flex items-center justify-center gap-4">
  //         {image_background({ Icon: wallet_items.icon })}
  //         <div>
  //           <h1 className="my-1 font-dm-sans text-[16px] font-semibold leading-tight text-[#1f2026] max-md:text-[16px]">
  //             {wallet_items.title}
  //           </h1>
  //           <p className="font-dm-sans text-[14px] font-medium leading-tight text-[#6b6b73] max-md:text-[14px]">
  //             {wallet_items.description}
  //           </p>
  //         </div>
  //       </div>
  //       <RightArrowIcon width={18} height={18} />
  //     </section>
  //   );
  // };
  return (
    <div className="w-full px-1 py-2 sm:px-4 sm:py-4 md:px-8 md:py-8">
      {/* <h2 className="text-[22px] font-semibold leading-tight text-[#1f2026] max-md:text-[20px]">
        Add to Wallet
      </h2>
      <section className="mt-6 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
        {Wallet_Data.map((w_item, index) => {
          return <section key={index}>{wallet_background(w_item)}</section>;
        })}
      </section> */}
      {/* <div className="mt-6 h-px w-full bg-[#dddddf]" /> */}
      <section className="mt-2 sm:mt-4 md:mt-7">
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
    </div>
  );
};

export default WalletView;
