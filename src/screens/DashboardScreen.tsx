/* eslint-disable react-hooks/exhaustive-deps */
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import DashboardNavbarView from "../components/view/DashboardNavbarView";
import DashboardSideNavView from "../components/view/DashboardSideNavView";
import type { T_SIDENAV } from "../constants/commonTypes";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { Menu } from "lucide-react";
import { COLOR } from "../utils/colors";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

const DashboardScreen = ({ side_nav_data }: { side_nav_data: T_SIDENAV[] }) => {
  const { userType, enrol_status_id } = useSelector(
    (state: RootState) => state.authSlice,
  );

  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const isStudentDetails = location.pathname === "/student/dashboard";

  useEffect(() => {
    if (userType === "student") {
      if (enrol_status_id == 3) {
        setTimeout(() => {
          navigate("/student/dashboard", { replace: true });
        }, 0);
      }
    }
  }, [userType, enrol_status_id]);

  return (
    <div className="w-full h-screen overflow-hidden bg-silver-bg relative z-[1]">
      <div className="flex flex-col h-full">
        {/* Navbar */}
        <DashboardNavbarView isSidebarOpen={isSidebarOpen} />

        {/* Body */}
        <section className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Mobile Overlay */}
          {isSidebarOpen && (
            <div
              className="
                lg:hidden
                fixed
                inset-0
                bg-black/40
                z-[40]
              "
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <aside
            style={{ backgroundColor: COLOR.bg }}
            className={`
              border-r
              border-gray-200
              transition-all
              duration-300
              ease-in-out
              overflow-visible
              fixed
              lg:relative
              h-full
              z-[60]

              ${
                isSidebarOpen
                  ? "w-[260px] translate-x-0"
                  : "w-0 -translate-x-full lg:translate-x-0 lg:w-[80px]"
              }
            `}
          >
            {/* Sidebar Header */}
            <div
              className="p-3 relative flex items-center"
              style={{
                justifyContent: isSidebarOpen ? "flex-end" : "center",
              }}
            >
              {/* Toggle Button */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                style={{
                  borderRadius: "50%",
                  padding: "2px 7px",
                  fontWeight: "800",
                  color: COLOR.darkBlue,
                }}
                className="
                  absolute
                  -right-3
                  top-0
                  z-[9999]
                  rounded-[50%]
                  hover:bg-gray-100
                  transition
                  bg-white
                  border
                  border-blue-900
                  shadow-md
                "
              >
                {!isSidebarOpen ? (
                  <RightOutlined
                    style={{ borderRadius: "50%", fontSize: "14px" }}
                  />
                ) : (
                  <LeftOutlined
                    style={{ borderRadius: "50%", fontSize: "14px" }}
                  />
                )}
              </button>
            </div>

            {/* Sidebar Content */}
            <div
              className={`
                h-[calc(100vh-70px)]
                overflow-y-auto
                ${!isSidebarOpen ? "hidden lg:block" : ""}
              `}
            >
              <DashboardSideNavView
                nav_data={side_nav_data}
                isSideBarOpen={isSidebarOpen}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main
            className={`
              flex-1
              min-h-0
              transition-all
              duration-300
              overflow-y-auto
              p-2
              sm:p-3
              md:p-4
              relative
              z-[1]
              scroll-none
            `}
          >
            {/* Mobile Burger Button */}
            <div className="lg:hidden mb-3">
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="
                  p-2
                  rounded-md
                  border
                  border-gray-300
                  bg-white
                  shadow-sm
                "
              >
                <Menu size={18} />
              </button>
            </div>

            {/* Dynamic Page Content */}
            <div
              className={`relative z-[1] w-full ${
                isStudentDetails ? "min-h-full" : "h-full min-h-0"
              }`}
            >
              <Outlet />
            </div>
          </main>
        </section>
      </div>
    </div>
  );
};

export default DashboardScreen;
