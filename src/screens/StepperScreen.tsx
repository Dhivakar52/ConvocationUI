import React from "react";
import { ArrowIcon } from "../assets/icons";
import StepperView from "../components/view/StepperView";
import { Styles } from "../utils/styles";

import LeftNavbarView from "../components/view/LeftNavbarView";

import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetUser } from "../redux/userSlice";

const StepperScreen = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [tags] = React.useState<{ tag: string; path: string }[]>([
    { tag: "Terms & Conditions", path: "/stepper" },
    { tag: "QR", path: "/stepper/qr" },
    // { tag: "Instructions", path: "/stepper/instructions" },
    // { tag: "Face Recognize", path: "/stepper/face" }
  ]);
  const [selectedTag, setSelectedTag] = React.useState<number>(0);
  const location = useLocation();

  return (
    <div className="min-h-dvh w-full bg-silver-bg md:flex md:items-center md:justify-center md:bg-black">
      {/* inner white container  start*/}
      <div
        // style={{
        //   minHeight: location.pathname === "/stepper" ? "83vh" : "100vh",
        //   maxHeight: location.pathname === "/stepper" ? "83vh" : "100vh",
        // }}
        className="min-h-dvh w-full bg-silver-bg md:flex md:items-stretch"
      >
        {/* left section start */}
        <LeftNavbarView isHeight={location.pathname === "/stepper"} />
        {/* left section end */}

        {/* right section start */}
        <div className="mb-auto flex w-full min-w-0 flex-col justify-between px-4 py-4 sm:px-6 md:w-[80%] md:px-10 md:py-5 lg:px-20 xl:px-36">
          <StepperView
            tags={tags}
            className={`${Styles.stepperContainer}`}
            tagStyle={Styles.stepperTag}
            icon={(color) => <ArrowIcon color={color} />}
            onChange={(tagIndex: number) => setSelectedTag(tagIndex)}
            selectedTag={selectedTag}
            onLogout={() => {
              dispatch(resetUser());
              navigate("/");
            }}
          />

          {/* {renderStepperContent(selectedTag)} */}
          {/* <SuccessView /> */}
          <Outlet />
        </div>
        {/* right section end */}
      </div>
    </div>
  );
};

export default StepperScreen;
