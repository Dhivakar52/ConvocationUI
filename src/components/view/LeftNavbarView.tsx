import React from "react";
import { CampusWhiteIcon } from "../../assets/icons";
import { COLOR } from "../../utils/colors";

interface LEFTNAVBAR {
  isHeight: boolean;
}
const LeftNavbarView: React.FC<LEFTNAVBAR> = () => {
  return (
    <div
      className="bg-image-stepper min-h-full max-h-full"
      // style={{
      //   minHeight: isHeight ? "83vh" : "100vh",
      //   maxHeight: isHeight ? "83vh" : "100vh",
      // }}
    >
      <div
        className={`min-h-full max-h-full opacity-100 py-4  w-full pl-6 pt-6`}
        style={{
          minHeight: "100vh",
          maxHeight: "100vh",
          backgroundColor: COLOR.primary,
        }}
      >
        <CampusWhiteIcon />
      </div>
    </div>
  );
};

export default LeftNavbarView;
