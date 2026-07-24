import React from "react";
import icon from "../../assets/images/whiteLogo.png";

interface LEFTNAVBAR {
  isHeight: boolean;
}
const LeftNavbarView: React.FC<LEFTNAVBAR> = () => {
  return (
    <div
      className="bg-image-stepper hidden min-h-dvh w-[20%] shrink-0 md:block"
      // style={{
      //   minHeight: isHeight ? "83vh" : "100vh",
      //   maxHeight: isHeight ? "83vh" : "100vh",
      // }}
    >
      <div
        className="min-h-dvh w-full px-5 py-6 opacity-100"
        style={{
          backgroundColor: "#0A192E",
        }}
      >
        <img src={icon} alt="Campus Logo" className="h-10 w-full max-w-[200px] object-contain object-left" />
      </div>
    </div>
  );
};

export default LeftNavbarView;
