import React, { useState } from "react";
import { Calendar, Clock, User } from "lucide-react";
import { useSelector } from "react-redux";
import type { DashboardHeaderData } from "../../../constants/facultyDashboardData";
import type { RootState } from "../../../redux/store";
import { getStudentImageSource } from "../../../utils/studentDetail";

interface DashboardHeaderProps {
  data: DashboardHeaderData;
}

const asNonEmptyString = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") {
    return undefined;
  }
  return trimmed;
};

const resolveProfilePhotoSrc = (rawPath?: string): string | undefined => {
  if (!rawPath) return undefined;
  const trimmed = rawPath.trim();
  if (!trimmed) return undefined;

  if (/^(https?:\/\/|data:image\/|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  if (/^(\/9j\/|iVBOR|R0lGOD|UklGR)/.test(trimmed)) {
    return getStudentImageSource(trimmed);
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  if (trimmed.includes("/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(trimmed)) {
    return `/${trimmed}`;
  }
  return getStudentImageSource(trimmed);
};

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ data }) => {
  const {
    profileDetails,
    userDetails,
    first_name,
    last_name,
    username,
    email,
    photo,
    prof_photo_path,
  } = useSelector((state: RootState) => state.authSlice);

  const [failedPhotoSrc, setFailedPhotoSrc] = useState<string | null>(null);

  const combinedName = [
    asNonEmptyString(profileDetails?.firstName) ?? asNonEmptyString(first_name),
    asNonEmptyString(profileDetails?.lastName) ?? asNonEmptyString(last_name),
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  const fullName =
    asNonEmptyString(profileDetails?.fullName) ||
    combinedName ||
    asNonEmptyString(userDetails?.userName) ||
    asNonEmptyString(username) ||
    asNonEmptyString(email) ||
    "Faculty Member";

  const designation =
    asNonEmptyString(profileDetails?.designation) || "Faculty";

  const rawPhotoPath =
    asNonEmptyString(profileDetails?.profilePhotoPath) ??
    asNonEmptyString(photo) ??
    asNonEmptyString(prof_photo_path);

  const photoSrc = resolveProfilePhotoSrc(rawPhotoPath);
  const showPhoto = Boolean(photoSrc && failedPhotoSrc !== photoSrc);

  return (
    <header className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_10px_rgba(10,25,46,0.06)]">
      {/* Top Banner */}
      <div className="relative flex flex-col gap-4 px-5 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* soft accent wash */}
        <div
          className="pointer-events-none absolute inset-0 "
          aria-hidden="true"
        />

        {/* <div className="relative flex min-w-0 items-center gap-4">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#0A192E]/10 bg-[#0A192E] font-dm-sans text-[18px] font-bold text-white shadow-sm"
            aria-hidden="true"
          >
            {data.logoLetter}
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-dm-sans text-[18px] font-bold tracking-tight text-[#0A192E] sm:text-[21px]">
              {data.title}
            </h1>
            <p className="mt-0.5 truncate font-dm-sans text-[12.5px] text-slate-500">
              {data.subtitle}
            </p>
          </div>
        </div> */}
        <div className="flex min-w-0 items-center gap-3.5">
          {showPhoto ? (
            <img
              key={photoSrc}
              src={photoSrc}
              alt={fullName}
              onError={() => setFailedPhotoSrc(photoSrc ?? null)}
              className="h-11 w-11 shrink-0 rounded-full border-2 border-white bg-[#E1EFFF] object-cover shadow-sm ring-1 ring-slate-200"
            />
          ) : (
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-[#E1EFFF] text-[#0A192E] shadow-sm"
              aria-hidden="true"
            >
              <User size={20} />
            </span>
          )}

          <div className="min-w-0">
            <p className="font-dm-sans text-[11px] font-medium text-slate-500">
              Welcome back,
            </p>
            <p className="truncate font-dm-sans text-[15px] font-bold leading-snug text-[#0A192E]">
              {fullName}
            </p>
            <p className="truncate font-dm-sans text-[12px] font-medium text-slate-500">
              {designation}
            </p>
          </div>
        </div>

        <div className="relative flex flex-wrap items-center gap-2.5 lg:justify-end">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-[12px] text-slate-600 shadow-[0_1px_2px_rgba(10,25,46,0.04)]">
            <Clock size={14} className="text-[#0A192E]" />
            <span className="font-medium">{data.eventBadge}</span>
            <span className="h-3.5 w-px bg-slate-200" aria-hidden="true" />
            <Calendar size={13} className="text-slate-400" />
            <span className="font-semibold text-[#0A192E]">{data.eventDate}</span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold tracking-wider text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {data.statusBadge}
          </span>
        </div>
      </div>

      {/* Faculty Profile Strip */}
      {/* <div className="relative flex flex-col gap-3 border-t border-slate-100 bg-[#F8FAFC] px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex min-w-0 items-center gap-3.5">
          {showPhoto ? (
            <img
              key={photoSrc}
              src={photoSrc}
              alt={fullName}
              onError={() => setFailedPhotoSrc(photoSrc ?? null)}
              className="h-11 w-11 shrink-0 rounded-full border-2 border-white bg-[#E1EFFF] object-cover shadow-sm ring-1 ring-slate-200"
            />
          ) : (
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-[#E1EFFF] text-[#0A192E] shadow-sm"
              aria-hidden="true"
            >
              <User size={20} />
            </span>
          )}

          <div className="min-w-0">
            <p className="font-dm-sans text-[11px] font-medium text-slate-500">
              Welcome back,
            </p>
            <p className="truncate font-dm-sans text-[15px] font-bold leading-snug text-[#0A192E]">
              {fullName}
            </p>
            <p className="truncate font-dm-sans text-[12px] font-medium text-slate-500">
              {designation}
            </p>
          </div>
        </div>

        <span className="inline-flex w-fit shrink-0 items-center rounded-lg border border-[#0A192E]/10 bg-[#E1EFFF] px-3 py-1 text-[11px] font-semibold text-[#0A192E]">
          Faculty Dashboard
        </span>
      </div> */}

      <div className="h-1 w-full bg-gradient-to-r from-[#0A192E] via-[#1E3A5F] to-[#0F766E]" />
    </header>
  );
};

export default DashboardHeader;