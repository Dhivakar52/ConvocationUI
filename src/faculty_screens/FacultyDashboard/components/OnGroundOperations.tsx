import React from "react";
import { Progress } from "antd";
import { DoorOpen, QrCode, ScanFace } from "lucide-react";
import {
  calculatePercentage,
  formatCount,
  type EntryOperationCardData,
  type GraduationKitOperationData,
  type MetricTileData,
  type SectionMetadata,
} from "../../../constants/facultyDashboardData";

interface OnGroundOperationsProps {
  section: SectionMetadata;
  graduationKit: GraduationKitOperationData;
  securityGate: EntryOperationCardData;
  auditoriumEntry: EntryOperationCardData;
}

const getToneClasses = (tone?: MetricTileData["tone"]) => {
  switch (tone) {
    case "success":
      return "text-[#0F766E]";
    case "danger":
      return "text-custom-red";
    default:
      return "text-[#0A192E]";
  }
};

const OnGroundOperations: React.FC<OnGroundOperationsProps> = ({
  section,
  graduationKit,
  securityGate,
  auditoriumEntry,
}) => {
  const kitCompletionPct = calculatePercentage(
    graduationKit.issuedCount,
    graduationKit.eligibleCount,
  );

  const entryCards = [
    { data: securityGate, icon: QrCode, iconClass: "bg-[#E1EFFF] text-dark-blue" },
    { data: auditoriumEntry, icon: DoorOpen, iconClass: "bg-[#FFF2D2] text-[#B45309]" },
  ];

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-dm-sans text-[15.5px] font-bold text-[#0A192E]">
            {section.title}
          </h2>
          <p className="text-[12px] text-slate-500">{section.subtitle}</p>
        </div>

        {section.badgeText && (
          <span className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-[12px] font-semibold text-slate-700">
            {section.badgeText}
          </span>
        )}
      </div>

      {/* 1 + 2 Bento Layout: Featured Kit Progress Card on Left, Two Entry Telemetry Strips on Right */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Graduation Kit Distribution Spotlight */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_6px_rgba(10,25,46,0.04)] xl:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                  <ScanFace size={17} />
                </span>
                <h3 className="font-dm-sans text-[14.5px] font-bold text-[#0A192E]">
                  {graduationKit.title}
                </h3>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                {graduationKit.tag}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-[#F0FDFA] px-4 py-3 text-center">
                <Progress
                  type="circle"
                  percent={kitCompletionPct}
                  size={88}
                  strokeWidth={9}
                  strokeColor={graduationKit.progressColor}
                  railColor="#CCFBF1"
                  format={() => (
                    <span className="font-dm-sans text-[15px] font-bold text-[#0A192E]">
                      {kitCompletionPct.toFixed(1)}%
                    </span>
                  )}
                />
                <span className="mt-1.5 text-[11px] font-semibold text-[#0F766E]">
                  {graduationKit.completionLabel}
                </span>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-2">
                {graduationKit.metrics.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 ${item.tone === "danger"
                        ? "border-red-200/80 bg-red-50/70"
                        : "border-slate-100 bg-[#F8FAFC]"
                      }`}
                  >
                    <span className="text-[12px] font-medium text-slate-600">
                      {item.label}
                    </span>
                    <span
                      className={`font-dm-sans text-[17px] font-bold tabular-nums ${getToneClasses(item.tone)}`}
                    >
                      {formatCount(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 border-t border-slate-100 pt-2.5 text-[11.5px] text-slate-500">
            {graduationKit.note}
          </p>
        </article>

        {/* Right Stack: Security Gate Entry + Auditorium Entry */}
        <div className="flex flex-col gap-4 xl:col-span-7">
          {entryCards.map(({ data, icon: IconComponent, iconClass }) => (
            <article
              key={data.id}
              className="flex flex-1 flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_6px_rgba(10,25,46,0.04)]"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconClass}`}
                  >
                    <IconComponent size={16} />
                  </span>
                  <h3 className="font-dm-sans text-[14.5px] font-bold text-[#0A192E]">
                    {data.title}
                  </h3>
                </div>
                <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {data.tag}
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-100 bg-[#F8FAFC] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {data.metrics.map((metric) => (
                  <div key={metric.id} className="px-4 py-2.5">
                    <p className="text-[11px] font-medium text-slate-500">
                      {metric.label}
                    </p>
                    <p className="mt-0.5 font-dm-sans text-[22px] font-bold text-[#0A192E] tabular-nums">
                      {formatCount(metric.value)}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-[11.5px] text-slate-500">{data.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OnGroundOperations;
