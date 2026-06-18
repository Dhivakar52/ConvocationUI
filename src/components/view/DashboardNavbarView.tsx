// import { useLocation } from "react-router-dom";
import mainIcon from "../../assets/images/mainIcon.png";
import logo from "../../assets/images/logowithbg.png";
// import { render_heading } from "../../utils/helpers";

import { COLOR } from "../../utils/colors";

const DashboardNavbarView = ({
  isSidebarOpen,
}: {
  isSidebarOpen?: boolean;
}) => {
  // const location = useLocation();
  return (
    <div
      className="flex items-center justify-between h-[80px] px-5 w-full py-4 relative bg-white"
      style={{
        boxShadow:
          "rgba(0, 0, 0, 0.1) 0px 4px 6px -1px, rgba(0, 0, 0, 0.06) 0px 2px 4px -1px",
        borderBottom: `1px solid ${COLOR.border}`,
      }}
    >
      <section
        style={{
          backgroundColor: COLOR.bg,
          width: isSidebarOpen ? "17%" : "5.2%",
          transition: "width 200ms ease-in-out",
          willChange: "width",
        }}
        className="flex justify-center items-center absolute left-0 h-full gap-10"
      >
        {isSidebarOpen ? <img src={mainIcon} /> : <img src={logo} />}
      </section>
    </div>
  );
};

export default DashboardNavbarView;
