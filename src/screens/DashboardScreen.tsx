/* eslint-disable react-hooks/exhaustive-deps */
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import DashboardNavbarView from "../components/view/DashboardNavbarView";
import DashboardSideNavView from "../components/view/DashboardSideNavView";
import type { T_SIDENAV } from "../constants/commonTypes";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { COLOR } from "../utils/colors";
import { X } from "lucide-react";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";

const DashboardScreen = ({ side_nav_data }: { side_nav_data: T_SIDENAV[] }) => {
  const { userType, enrol_status_id } = useSelector(
    (state: RootState) => state.authSlice,
  );

  const navigate = useNavigate();
  const location = useLocation();

  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(min-width: 1024px)").matches,
  );
  const isStudentDetails = location.pathname === "/student/dashboard";
  const isStaffDesk = location.pathname.startsWith("/staff/");
  const isCompactFacultyRoute = isStaffDesk || [
    "/faculty/dashboard/timetable",
    "/faculty/dashboard/data-structure",
    "/faculty/dashboard/weekly-attendance",
  ].includes(location.pathname) || location.pathname.startsWith("/faculty/dashboard/convocation");

  const contentRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (userType === "faculty") contentRef.current?.scrollTo(0, 0);
  }, [location.pathname, userType]);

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
    <div className="relative z-[1] h-dvh w-full overflow-hidden bg-silver-bg">
      <div className="flex flex-col h-full">
        {/* Navbar */}
        <DashboardNavbarView
          isSidebarOpen={isSidebarOpen}
          onMenuClick={() => setIsSidebarOpen(true)}
        />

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
              inset-y-0
              lg:relative
              lg:inset-auto
              h-auto
              lg:h-full
              flex
              flex-col
              z-[60]

              ${
                isSidebarOpen
                  ? "w-[220px] translate-x-0"
                  : "w-0 -translate-x-full lg:translate-x-0 lg:w-[68px]"
              }
            `}
          >
            {/* Sidebar Header */}
            <div
              className="relative flex h-12 shrink-0 items-center justify-end border-b border-white/10 p-2 lg:h-4"
              style={{
                justifyContent: isSidebarOpen ? "flex-end" : "center",
              }}
            >
              {isSidebarOpen && (
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-white/80 hover:bg-white/10 lg:hidden"
                >
                  <X size={20} />
                </button>
              )}
              {/* Toggle Button */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                style={{
                  fontWeight: "800",
                  color: COLOR.darkBlue,
                }}
                className="
                  hidden
                  lg:flex
                  absolute
                  -right-3.5
                  top-0
                  z-[9999]
                  h-7
                  w-7
                  min-h-7
                  min-w-7
                  items-center
                  justify-center
                  rounded-full
                  p-0
                  hover:bg-gray-100
                  transition
                  bg-white
                  border-2
                  border-blue-900
                  shadow-md
                "
              >
                {!isSidebarOpen ? (
                  <RightOutlined
                    style={{ borderRadius: "50%", fontSize: "11px" }}
                  />
                ) : (
                  <LeftOutlined
                    style={{ borderRadius: "50%", fontSize: "11px" }}
                  />
                )}
              </button>
            </div>

            {/* Sidebar Content */}
            <div
              className={`
                flex-1
                min-h-0
                overflow-hidden
                ${!isSidebarOpen ? "hidden lg:block" : ""}
              `}
            >
              <DashboardSideNavView
                nav_data={side_nav_data}
                isSideBarOpen={isSidebarOpen}
                onNavigate={() => {
                  if (userType === "faculty" && window.matchMedia("(max-width: 1023px)").matches) {
                    setIsSidebarOpen(false);
                  }
                }}
              />
            </div>
          </aside>

          {/* Main Content */}
          <main
            ref={contentRef}
            className={`
              flex-1
              min-h-0
              min-w-0
              transition-all
              duration-300
              overflow-y-auto
              ${isCompactFacultyRoute ? "p-1 sm:p-1.5 md:p-2" : "p-2 sm:p-3 md:p-4"}
              relative
              ${isStaffDesk ? "" : "z-[1]"}
              scroll-none
            `}
          >
            {/* Dynamic Page Content */}
            <div
              className={`relative ${isStaffDesk ? "" : "z-[1]"} mx-auto w-full sm:w-[96%] ${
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
