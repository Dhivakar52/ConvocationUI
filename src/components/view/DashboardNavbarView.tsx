// import { useLocation } from "react-router-dom";
import { CampusMainLogoIcon } from "../../assets/icons";
import ProfileHeaderView from "./ProfileHeaderView";
// import { render_heading } from "../../utils/helpers";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

const DashboardNavbarView = () => {
  const { email, photo, student_Detail } = useSelector(
    (state: RootState) => state.authSlice,
  );
  // const location = useLocation();

  return (
    <div
      className="flex items-center justify-between px-5 w-full py-4 bg-white mb-1"
      style={{
        boxShadow:
          "rgba(0, 0, 0, 0.1) 0px 4px 6px -1px, rgba(0, 0, 0, 0.06) 0px 2px 4px -1px",
      }}
    >
      <section className="flex justify-center items-center gap-10">
        <CampusMainLogoIcon height={25} width={170} />
        {/* <h1 className="font-dm-sans md:text-[16px] text-[18px] font-medium mt-1">
          {render_heading(location?.pathname)}
        </h1> */}
      </section>
      <section>
        <ProfileHeaderView
          email={email}
          userName={student_Detail?.given_name}
          photo={photo}
        />
      </section>
    </div>
  );
};

export default DashboardNavbarView;
