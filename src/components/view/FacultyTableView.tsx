/* eslint-disable @typescript-eslint/no-explicit-any */
import { ChevronDown, ChevronRight } from "lucide-react";
import React, { useMemo, useState } from "react";

export type ScheduleItem = {
  block: string;
  course_name: string;
  day: string;
  floor: number;
  period_name: string;
  period_sec_id: number;
  professor: string;
  room: string;
  section: string;
  semester: string;
  total_count: number;
  total_students: number;
  program: string;
  course_id: string | number | null;
  semester_id: string | number | null;
  section_id: string | number | null;
  period_id?: number;
};

export type Slot = {
  subject: string;
  location: string;
  roomLabel: string;
  blockLabel: string;
  students: number;
  professor: string;
  onNavigate?: (path: string, props: Slot) => void;
  type?: "faculty" | "student";
  student_count: number;
  program: string;
  course_id?: string | number | null;
  semester_id?: string | number | null;
  section_id?: string | number | null;
  isExpand?: boolean;
  isEmpty?: boolean;
  isLunch?: boolean;
  period_id?: number;
};

const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const dayColors: Record<string, string> = {
  Monday: "#2457E6",
  Tuesday: "#E58A00",
  Wednesday: "#0099A8",
  Thursday: "#F13E7B",
  Friday: "#7B52FF",
};

const getTimeLabelForPeriod = (periodId: number, orgTime?: any[]) => {
  const timeLabel = orgTime?.find((item) => item[periodId]);

  if (timeLabel) {
    return Object.values(timeLabel)?.toString();
  }

  const fallbackTimes: Record<number, string> = {
    1: "09:00–10:00",
    2: "10:00–11:00",
    3: "11:00–12:00",
    4: "12:00–01:00",
    5: "01:00–02:00",
    6: "03:00–04:00",
  };

  return fallbackTimes[periodId] || `Period ${periodId}`;
};

const normalizeTimeLabel = (label: string) =>
  label.replace(/\s+/g, "").replace(/[–—]/g, "-").toLowerCase();

const isLunchTimeLabel = (label: string) => {
  const normalizedLabel = normalizeTimeLabel(label);

  return [
    "12:00-13:00",
    "12:00-1:00",
    "12:00-01:00",
  ].includes(normalizedLabel);
};

const isFreeHourSubject = (subject?: string) =>
  String(subject ?? "").trim().toLowerCase() === "free hour";

const formatSubjectLabel = (subject?: string | null) =>
  String(subject ?? "")
    .replace(/\s*-\s*I\s*-\s*/gi, " ")
    .replace(/\s{2,}/g, " ")
    .trim();

const formatRoomLabel = (room?: string | number | null) => {
  const value = String(room ?? "").trim();
  if (!value) return "";

  const roomNumber = value.replace(/^room[-\s:]*/i, "").trim();
  return roomNumber ? `Room-${roomNumber}` : "";
};

const formatBlockLabel = (block?: string | number | null) => {
  const value = String(block ?? "").trim();
  if (!value) return "";

  const blockNumber = value
    .replace(/^block[-\s:]*/i, "")
    .replace(/^b/i, "")
    .trim();

  return blockNumber ? `Block-${blockNumber}` : "";
};

const formatLocationLabel = (
  room?: string | number | null,
  block?: string | number | null,
) => [formatRoomLabel(room), formatBlockLabel(block)].filter(Boolean).join(" ");

const removeMetaPrefix = (value: string, prefix: string) =>
  value.replace(new RegExp(`^${prefix}[-\\s:]*`, "i"), "").trim() || value;

const LocationDetails: React.FC<{
  slot: Slot;
  type?: "faculty" | "student";
  first?: boolean;
}> = ({ slot, type, first }) => {
  const roomLabel = slot.roomLabel || slot.location || "Room-210";
  const blockLabel = slot.blockLabel || "";

  if (type === "faculty") {
    return (
      <>
        <p className="mt-[clamp(1px,0.22vw,4px)] break-words text-[clamp(9px,0.78vw,13px)] leading-[1.2] text-[#858B99]">
          <span className="font-medium text-[#4B5563]">Room:</span>{" "}
          {removeMetaPrefix(roomLabel, "Room")}
        </p>
        {blockLabel && (
          <p className="mt-[clamp(1px,0.18vw,3px)] break-words text-[clamp(9px,0.78vw,13px)] leading-[1.2] text-[#858B99]">
            <span className="font-medium text-[#4B5563]">Block:</span>{" "}
            {removeMetaPrefix(blockLabel, "Block")}
          </p>
        )}
      </>
    );
  }

  return (
    <>
      {!first && (
        <p className="mt-2 break-words text-[clamp(9px,0.78vw,13px)] leading-[1.25] text-[#858B99]">
          <span className="font-medium text-[#4B5563]">Professor:</span>{" "}
          {slot.professor || "-"}
        </p>
      )}
      {first && (
        <p className="mt-1 break-words text-[clamp(9px,0.78vw,13px)] leading-[1.25] text-[#858B99]">
          <span className="font-medium text-[#4B5563]">Room:</span>{" "}
          {removeMetaPrefix(roomLabel, "Room")}
        </p>
      )}
      {first && blockLabel && (
        <p className="mt-1 break-words text-[clamp(9px,0.78vw,13px)] leading-[1.25] text-[#858B99]">
          <span className="font-medium text-[#4B5563]">Block:</span>{" "}
          {removeMetaPrefix(blockLabel, "Block")}
        </p>
      )}
    </>
  );
};

const FacultyTableView: React.FC<{
  timeTables?: ScheduleItem[];
  type?: "faculty" | "student";
  timeSlots?: any[];
  orgTime?: any[];
}> = ({ timeTables = [], type, orgTime }) => {
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  const isExpandableView = type === "student" || type === "faculty";

  const periods = useMemo(() => {
    const timetablePeriodIds = timeTables
      .map((item) => Number(item.period_id || 0))
      .filter((periodId) => periodId > 0);
    const configuredPeriodIds = (orgTime ?? [])
      .flatMap((item) => Object.keys(item ?? {}))
      .map(Number)
      .filter((periodId) => Number.isFinite(periodId) && periodId > 0);
    const allPeriodIds = [...timetablePeriodIds, ...configuredPeriodIds];

    if (!allPeriodIds.length) return [];

    const maxPeriod = Math.max(...allPeriodIds);
    const periodByTimeLabel = new Map<string, number>();

    Array.from({ length: maxPeriod }, (_, index) => index + 1).forEach(
      (periodId) => {
        const labelKey = normalizeTimeLabel(
          getTimeLabelForPeriod(periodId, orgTime),
        );
        const existingPeriodId = periodByTimeLabel.get(labelKey);

        if (!existingPeriodId) {
          periodByTimeLabel.set(labelKey, periodId);
          return;
        }

        const existingHasClass = timeTables.some(
          (item) => Number(item.period_id) === Number(existingPeriodId),
        );
        const currentHasClass = timeTables.some(
          (item) => Number(item.period_id) === Number(periodId),
        );

        if (!existingHasClass && currentHasClass) {
          periodByTimeLabel.set(labelKey, periodId);
        }
      },
    );

    return Array.from(periodByTimeLabel.values()).sort((a, b) => a - b);
  }, [timeTables, orgTime]);

  const data = useMemo(() => {
    return dayOrder.map((day) => {
      const dayItems = timeTables.filter(
        (item) => item.day?.toLowerCase() === day.toLowerCase(),
      );

      const slots = periods.map((periodId) => {
        const isLunchPeriod = isLunchTimeLabel(
          getTimeLabelForPeriod(periodId, orgTime),
        );

        if (isLunchPeriod) {
          return {
            subject: "Lunch",
            location: "",
            roomLabel: "",
            blockLabel: "",
            students: 0,
            professor: "",
            student_count: 0,
            program: "",
            period_id: periodId,
            semester_id: null,
            section_id: null,
            course_id: null,
            isEmpty: false,
            isLunch: true,
          };
        }

        const matched = dayItems.find(
          (item) => Number(item.period_id) === Number(periodId),
        );
        const subject = formatSubjectLabel(matched?.course_name);

        if (!matched || !subject) {
          return {
            subject: "No Subject",
            location: "",
            roomLabel: "",
            blockLabel: "",
            students: 0,
            professor: "",
            student_count: 0,
            program: "",
            period_id: periodId,
            semester_id: null,
            section_id: null,
            course_id: null,
            isEmpty: true,
          };
        }

        return {
          subject,
          location: formatLocationLabel(matched.room, matched.block),
          roomLabel: formatRoomLabel(matched.room),
          blockLabel: formatBlockLabel(matched.block),
          students: matched.total_count,
          professor: matched.professor,
          student_count: matched.total_students,
          program: matched.program,
          course_id: matched.course_id,
          semester_id: matched.semester_id,
          section_id: matched.section_id,
          period_id: matched.period_id,
          isEmpty: false,
        };
      });

      return { day, slots };
    });

  }, [timeTables, periods, orgTime]);

  const toggleRow = (periodId: number) => {
    if (!isExpandableView) return;

    setExpandedRows((prev) =>
      prev.includes(periodId)
        ? prev.filter((id) => id !== periodId)
        : [...prev, periodId],
    );
  };

  const getTimeLabel = (periodId: number) => {
    return getTimeLabelForPeriod(periodId, orgTime);
  };
  const currentDay = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  return (
    <div className="student-table-scroll relative isolate min-h-[calc(100dvh-112px)] w-full max-w-full overflow-auto overscroll-contain bg-[#F5F5F7] p-1 sm:min-h-[calc(100dvh-122px)] sm:p-3 lg:p-4">
      <div className="relative w-full min-w-[920px] border border-[#E5E7EB] bg-white xl:min-w-0">
        <div
          className="grid min-w-0"
          style={{
            gridTemplateColumns:
              "clamp(86px, 9vw, 138px) repeat(5, minmax(160px, 1fr))",
            gridTemplateRows: `58px repeat(${Math.max(periods.length, 1)}, minmax(92px, auto))`,
          }}
        >
          <div className="min-h-0 min-w-0 border-b border-r border-[#E5E7EB] bg-white" />

          {data.map((day) => (
            <div
              key={day.day}
              className={`flex min-h-0 min-w-0 items-center justify-center overflow-hidden border-b border-r border-[#E5E7EB] bg-white px-1 text-[clamp(11px,1.05vw,17px)] font-semibold ${
                day.day === currentDay ? "text-[#1857D6]" : "text-[#5F6368]"
              }`}
            >
              <span className="truncate">{day.day}</span>
            </div>
          ))}

          {periods.map((periodId, rowIndex) => {
            const isExpanded = expandedRows.includes(periodId);
            const isLunchRow = isLunchTimeLabel(getTimeLabel(periodId));
            const canToggleRow = isExpandableView && !isLunchRow;
            const rowHeightClass =
              canToggleRow && isExpanded ? "min-h-[132px]" : "min-h-[92px]";

            return (
              <React.Fragment key={periodId}>
                <div
                  onClick={() => {
                    if (canToggleRow) toggleRow(periodId);
                  }}
                  className={`
                    relative z-0 flex min-w-0 items-center justify-center gap-2 overflow-hidden
                    border-b border-r border-[#E5E7EB]
                    bg-white px-1 text-center text-[clamp(10px,0.9vw,16px)] font-medium text-[#5F6368]
                    ${canToggleRow ? "cursor-pointer transition-all duration-300" : ""}
                    ${rowHeightClass}
                    ${rowIndex === periods.length - 1 ? "border-b-0" : ""}
                  `}
                >
                  {canToggleRow &&
                    (isExpanded ? (
                      <ChevronDown className="shrink-0" size={14} />
                    ) : (
                      <ChevronRight className="shrink-0" size={14} />
                    ))}
                  <span className="truncate">{getTimeLabel(periodId)}</span>
                </div>

                {data.map((day) => {
                  const slot = day.slots.find(
                    (s: Slot) => Number(s.period_id) === Number(periodId),
                  );
                  const isLunchSlot = Boolean(slot?.isLunch);
                  const isFreeHourSlot = isFreeHourSubject(slot?.subject);
                  const isSimpleSlot = isLunchSlot || isFreeHourSlot;

                  return (
                    <div
                      key={`${day.day}-${periodId}`}
                      onClick={() => {
                        if (canToggleRow) toggleRow(periodId);
                      }}
                      className={`
                        relative z-0 min-w-0 border-b border-r border-[#E5E7EB]
                        bg-white p-[clamp(4px,0.7vw,14px)]
                        ${canToggleRow ? "cursor-pointer transition-all duration-300" : ""}
                        ${rowHeightClass}
                        ${rowIndex === periods.length - 1 ? "border-b-0" : ""}
                      `}
                    >
                      {slot && !slot.isEmpty && (
                        <div
                          className={`flex min-h-full min-w-0 flex-col justify-center rounded-[7px] px-[clamp(7px,0.9vw,16px)] py-[clamp(4px,0.55vw,10px)] shadow-[0_0_0_1px_rgba(17,24,39,0.01)] ${
                            isLunchSlot ? "bg-[#FFF7E6]" : "bg-[#FAFBFF]"
                          }`}
                          style={{
                            borderLeft: `clamp(3px, 0.3vw, 4px) solid ${
                              isLunchSlot ? "#D97706" : dayColors[day.day]
                            }`,
                          }}
                        >
                          <h3
                            className={`break-words text-[clamp(10px,0.9vw,15px)] leading-[1.2] font-medium ${
                              isLunchSlot ? "text-[#92400E]" : "text-black"
                            }`}
                          >
                            {slot.subject}
                          </h3>
                          {!isSimpleSlot && (
                            <LocationDetails
                              slot={slot}
                              type={type}
                              first={true}
                            />
                          )}
                          {!isSimpleSlot &&
                            type !== "faculty" &&
                            (!isExpandableView || isExpanded) && (
                              <LocationDetails slot={slot} type={type} />
                            )}
                          {!isSimpleSlot && type === "faculty" && isExpanded && (
                            <p
                              className="mt-[clamp(1px,0.22vw,4px)] break-words text-[clamp(9px,0.78vw,13px)] leading-[1.2] font-medium"
                              style={{ color: dayColors[day.day] }}
                            >
                              {slot.student_count || slot.students || 0}{" "}
                              Students
                            </p>
                          )}
                        </div>
                      )}
                      {(!slot || slot.isEmpty) && (
                        <div
                          className="flex min-h-full min-w-0 flex-col justify-center rounded-[7px] bg-[#FAFBFF] px-[clamp(7px,0.9vw,16px)] py-[clamp(4px,0.55vw,10px)] shadow-[0_0_0_1px_rgba(17,24,39,0.01)]"
                          style={{
                            borderLeft: `clamp(3px, 0.3vw, 4px) solid ${dayColors[day.day]}`,
                          }}
                        >
                          <h3 className="text-left text-[clamp(10px,0.9vw,15px)] font-medium leading-[1.2] text-[#697386]">
                            Free hour
                          </h3>
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FacultyTableView;
