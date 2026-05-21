import {
  CameraIcon,
  ClearPhotoIcon,
  ErrorIcon,
  FaceViewIcon,
  PhotoUsageIcon,
} from "../../assets/icons";
import { Styles } from "../../utils/styles";
import { techRequirements } from "../../utils/mockData";
import ButtonField from "../field/ButtonField";
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import type { IPERMISSIONS } from "../../constants/commonTypes";

interface InstructionViewProps {
  selectedTag?: number;
}

const InstructionView: React.FC<InstructionViewProps> = () => {
  const [permissionsTags] = React.useState<IPERMISSIONS[]>([
    {
      icon: <CameraIcon />,
      title: "Camera Access Required",
      description:
        "You will need to allow camera access to capture your photo for verification.",
    },
    {
      icon: <ClearPhotoIcon />,
      title: "Clear Photo",
      description:
        "Ensure your face is clearly visible and well-lit. Remove sunglasses or masks.",
    },
    {
      icon: <FaceViewIcon />,
      title: "Direct Face View",
      description:
        "Look directly at the camera. Your entire face should be in the frame.",
    },
    {
      icon: <PhotoUsageIcon />,
      title: "Photo Usage",
      description:
        "Your photo will be used for identity verification and security purposes only.",
    },
  ]);
  const location = useLocation();
  const navigation = useNavigate();
  return (
    <div
      style={{
        minHeight: location.pathname === "/stepper" ? "60vh" : "85vh",
        maxHeight: location.pathname === "/stepper" ? "60vh" : "85vh",
      }}
      className="flex flex-col h-auto overflow-auto scroll-none bg-white md:mt-5 mt-8 rounded-2xl px-7 py-5 font-thin"
    >
      {/* heading */}
      <section className="w-full flex flex-col md:gap-1 gap-2 items-center md:my-1 my-2">
        <h1 className="font-dm-sans md:text-[20px] text-[22px]">
          Liveness Verification Instructions
        </h1>
        <p className="font-dm-sans md:text-[15px] text-[16px] text-terms-gray">
          Please read the following instructions carefully before proceeding
        </p>
      </section>
      <div className="overflow-auto scroll-none pr-2 py-2">
        {/* request section */}
        <section>
          {permissionsTags?.map((item: IPERMISSIONS, index: number) => {
            return (
              <div
                key={index}
                className="flex items-center  gap-3 my-3 border border-custom-gray rounded-[10px] md:p-2 p-3"
              >
                <span className="bg-icon-bg md:h-10 md:w-10 h-12 w-12 rounded-[50%] flex items-center justify-center">
                  {item.icon}
                </span>
                <div>
                  <h2 className="font-dm-sans md:text-[16px] text-[18px] font-normal">
                    {item.title}
                  </h2>
                  <p className="font-dm-sans md:text-[13px] text-[15px] text-terms-gray">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* important nite section */}
        <section className="flex justify-center bg-light-blue items-start border border-custom-gray rounded-[10px] md:p-3 p-4 gap-3">
          <ErrorIcon />
          <div>
            <h2 className="font-dm-sans md:text-[16px] text-[18px] font-normal text-dark-blue">
              Important Note
            </h2>
            <p className="font-dm-sans md:text-[13px] text-[14px] text-terms-gray">
              You will have the option to retake your photo if you're not
              satisfied with the first attempt. Once you're happy with your
              photo, click "Submit" to proceed.
            </p>
          </div>
        </section>

        {/* requirement section */}
        <section className="mt-4">
          <h2 className="font-dm-sans text-[18px] font-normal ">
            Technical Requirements
          </h2>
          <div className="leading-0.5">
            {techRequirements?.map((item, i) => {
              return (
                <li
                  key={i}
                  className="font-dm-sans md:text-[14px] text-[15px] text-terms-gray ml-5 marker:text-2xl marker:text-dark-blue"
                >
                  {item?.content}
                </li>
              );
            })}
          </div>
        </section>
      </div>
      {/* button section */}
      <ButtonField
        className={`${Styles.btn}`}
        title="I Understand, Continue to Camera"
        containerStyle="flex justify-end pt-4 "
        onClick={() => navigation("/stepper/face")}
      />
    </div>
  );
};

export default InstructionView;
