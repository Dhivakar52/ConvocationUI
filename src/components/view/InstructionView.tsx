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
import { useNavigate } from "react-router-dom";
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
  const navigation = useNavigate();
  return (
    <div
      className="scroll-none mt-3 flex h-auto min-h-[calc(100dvh-76px)] flex-col overflow-auto rounded-xl bg-white px-4 py-4 font-thin sm:mt-5 sm:rounded-2xl sm:px-6 sm:py-5 md:min-h-0 md:px-7"
    >
      {/* heading */}
      <section className="my-2 flex w-full flex-col items-center gap-1 text-center md:my-1">
        <h1 className="font-dm-sans text-[19px] font-medium leading-tight sm:text-[22px] md:text-[20px]">
          Liveness Verification Instructions
        </h1>
        <p className="font-dm-sans text-[14px] leading-snug text-terms-gray sm:text-[16px] md:text-[15px]">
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
                className="my-2 flex items-start gap-3 rounded-[10px] border border-custom-gray p-3 sm:my-3 md:items-center md:p-2"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[50%] bg-icon-bg sm:h-12 sm:w-12 md:h-10 md:w-10">
                  {item.icon}
                </span>
                <div>
                  <h2 className="font-dm-sans text-[15px] font-medium sm:text-[18px] md:text-[16px]">
                    {item.title}
                  </h2>
                  <p className="font-dm-sans text-[13px] leading-snug text-terms-gray sm:text-[15px] md:text-[13px]">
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
        className={`${Styles.btn} w-full sm:w-auto`}
        title="I Understand, Continue to Camera"
        containerStyle="flex w-full justify-end pt-4"
        onClick={() => navigation("/stepper/face")}
      />
    </div>
  );
};

export default InstructionView;
