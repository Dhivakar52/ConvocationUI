import { useMemo } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import "../convocation/App.css";
import {
  CertificateBundlePage,
  GownReceiveReturnPage,
  RefreshmentsPage,
  RegistrationDeskPage,
  SeatListPage,
  StudentsPage,
  VerificationPage,
  QueriesSupportPage,
  RegistrationLinkPage,
  AttendancePage,
  BundleAssignmentPage,
} from "../convocation/pages";
import type { Page } from "../convocation/types";
import ConvacationScreen from "../screens/ConvacationScreen";

export type ConvocationTab = Page | "Legacy";

export function AdminConvocationPortal({ defaultPage }: { defaultPage?: ConvocationTab }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Read filter state directly from searchParams populated by the top header
  const query = searchParams.get("convocationSearch") ?? "";
  const levelFilter = searchParams.get("convocationLevel") ?? "All";
  const degreeFilterIdValue = Number(searchParams.get("convocationDegreeId"));
  const degreeFilterId = Number.isInteger(degreeFilterIdValue) && degreeFilterIdValue > 0
    ? degreeFilterIdValue
    : null;
  const courseFilter = searchParams.get("convocationCourse") ?? "All";
  const durationFilter = searchParams.get("convocationDuration") ?? "All";
  const statusFilter = searchParams.get("convocationStatus") ?? "All";

  // Determine active tab from URL path or prop
  const activeTab = useMemo((): ConvocationTab => {
    if (defaultPage) return defaultPage;
    const path = location.pathname.toLowerCase();
    if (path.includes("/convocation/seats")) return "Seat List";
    if (path.includes("/convocation/registration-desk")) return "Registration Desk";
    if (path.includes("/convocation/attendance")) return "Attendance";
    if (path.includes("/convocation/assign-bundle")) return "Assign Bundle ID";
    if (path.includes("/convocation/gown")) return "Gown Receive and return";
    if (path.includes("/convocation/refreshments")) return "Refreshments";
    if (path.includes("/convocation/certificates")) return "Certificate Bundle";
    if (path.includes("/convocation/queries") || path.includes("/convocation/support")) return "Queries and Supports";
    if (path.includes("/convocation/registration-link")) return "Registration Link";
    if (path.includes("/convocation/verification")) return "Verification";
    if (path.includes("/convocation/legacy")) return "Legacy";
    return "Student List";
  }, [defaultPage, location.pathname]);

  return (
    <div className="w-full min-h-full flex flex-col bg-[#f6f7fc] font-dm-sans min-w-0 max-w-full overflow-x-hidden">
      {/* Convocation Workspace Content */}
      <div className="app-shell flex-1 flex flex-col w-full min-h-0 min-w-0 max-w-full">
        <main className="w-full flex-1 min-w-0 max-w-full">
          <div className="w-full min-w-0 max-w-full">
            {(activeTab === "Student List" || activeTab === "Students") && (
              <StudentsPage
                query={query}
                levelFilter={levelFilter}
                degreeFilterId={degreeFilterId}
                courseFilter={courseFilter}
                durationFilter={durationFilter}
                statusFilter={statusFilter}
                onNavigateToVerification={() => navigate("/admin/dashboard/convocation/verification")}
              />
            )}
            {activeTab === "Seat List" && (
              <SeatListPage
                query={query}
                levelFilter={levelFilter}
                courseFilter={courseFilter}
                durationFilter={durationFilter}
                statusFilter={statusFilter}
              />
            )}
            {activeTab === "Registration Desk" && (
              <RegistrationDeskPage
                query={query}
                levelFilter={levelFilter}
                degreeFilterId={degreeFilterId}
                courseFilter={courseFilter}
                durationFilter={durationFilter}
                statusFilter={statusFilter}
                onNavigateToVerification={() => navigate("/admin/dashboard/convocation/verification")}
              />
            )}
            {activeTab === "Attendance" && <AttendancePage />}
            {activeTab === "Assign Bundle ID" && <BundleAssignmentPage />}
            {activeTab === "Gown Receive and return" && (
              <GownReceiveReturnPage
                query={query}
                levelFilter={levelFilter}
                degreeFilterId={degreeFilterId}
                courseFilter={courseFilter}
                durationFilter={durationFilter}
                statusFilter={statusFilter}
                onNavigateToVerification={() => navigate("/admin/dashboard/convocation/verification")}
              />
            )}
            {activeTab === "Refreshments" && (
              <RefreshmentsPage
                query={query}
                levelFilter={levelFilter}
                degreeFilterId={degreeFilterId}
                courseFilter={courseFilter}
                durationFilter={durationFilter}
                statusFilter={statusFilter}
                onNavigateToVerification={() => navigate("/admin/dashboard/convocation/verification")}
              />
            )}
            {activeTab === "Certificate Bundle" && (
              <CertificateBundlePage
                query={query}
                levelFilter={levelFilter}
                degreeFilterId={degreeFilterId}
                courseFilter={courseFilter}
                durationFilter={durationFilter}
                statusFilter={statusFilter}
                onNavigateToVerification={() => navigate("/admin/dashboard/convocation/verification")}
              />
            )}
            {activeTab === "Queries and Supports" && <QueriesSupportPage />}
            {activeTab === "Registration Link" && <RegistrationLinkPage />}
            {activeTab === "Verification" && <VerificationPage />}
            {activeTab === "Legacy" && (
              <div className="p-3">
                <ConvacationScreen />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminConvocationPortal;
