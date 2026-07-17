import React from "react";
import icon from "../../assets/images/whiteLogo.png";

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
          backgroundColor: "#0A192E",
        }}
      >
        <img src={icon} alt="Campus Logo" className="h-10 w-50" />
      </div>
    </div>
  );
};

export default LeftNavbarView;
