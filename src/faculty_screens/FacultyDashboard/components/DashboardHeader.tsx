import React from "react";
import { CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { useSelector } from "react-redux";
import type { RootState } from "../../../redux/store";
import { facultyDashboardData } from "../../../constants/facultyDashboardData";
import { COLOR } from "../../../utils/colors";

function pickString(
  record: Record<string, unknown> | null | undefined,
  keys: string[],
): string {
  if (!record) return "";
  for (const key of keys) {
    const val = record[key];
    if (typeof val === "string" && val.trim()) {
      return val.trim();
    }
  }
  return "";
}

const DashboardHeader: React.FC = () => {
  const {
    first_name,
    last_name,
    username,
    email,
    department_name,
    activeRoleName,
    userDetails,
    profileDetails,
    LocationDetails,
  } = useSelector((state: RootState) => state.authSlice);

  const profileFullName =
    pickString(profileDetails, [
      "fullName",
      "facultyName",
      "staffName",
      "employeeName",
      "name",
    ]) ||
    [
      pickString(profileDetails, ["firstName", "first_name"]) || first_name,
      pickString(profileDetails, ["lastName", "last_name"]) || last_name,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

  const facultyName =
    profileFullName ||
    userDetails?.userName?.trim() ||
    username?.trim() ||
    email?.trim() ||
    "Faculty Member";

  const designation =
    pickString(profileDetails, ["designation", "roleTitle", "title"]) ||
    activeRoleName?.trim() ||
    "Faculty";

  const department =
    pickString(profileDetails, ["departmentName", "department", "deptName"]) ||
    department_name?.trim() ||
    "";

  const eventName =
    pickString(LocationDetails, [
      "convocationName",
      "eventName",
      "title",
      "locationName",
    ]) ||
    pickString(profileDetails, ["convocationName", "eventName"]) ||
    facultyDashboardData.defaultEventName;

  const eventDate =
    pickString(LocationDetails, ["convocationDate", "eventDate", "date"]) ||
    pickString(profileDetails, ["convocationDate", "eventDate"]) ||
    facultyDashboardData.defaultEventDate;

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-[0_2px_10px_rgba(10,25,46,0.04)] sm:px-6 sm:py-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide"
              style={{
                backgroundColor: COLOR.tHeader,
                color: COLOR.darkBlue,
              }}
            >
              <ShieldCheck size={13} />
              Faculty Overview
            </span>
            {designation && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-[#535353]">
                {designation}
                {department ? ` · ${department}` : ""}
              </span>
            )}
          </div>

          <h1 className="font-dm-sans text-xl font-bold tracking-tight text-[#0A192E] sm:text-2xl">
            Faculty Dashboard
          </h1>

          <p className="text-sm text-[#535353]">
            Welcome back,{" "}
            <span className="font-semibold text-[#0A192E]">{facultyName}</span>.
            Monitor convocation registration, payments, graduation kits, seating,
            and venue attendance at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5"
            style={{
              backgroundColor: "#F4F9FF",
              borderColor: "#D6E6FF",
            }}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: COLOR.tHeader,
                color: COLOR.darkBlue,
              }}
            >
              <CalendarDays size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#00458F]">
                {eventName}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#535353]">
                <MapPin size={12} className="shrink-0 text-[#888888]" />
                <span className="truncate">{eventDate}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DashboardHeader;
