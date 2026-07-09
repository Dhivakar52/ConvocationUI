/* eslint-disable @typescript-eslint/no-explicit-any */
import { DownOutlined, RightOutlined } from "@ant-design/icons";
import React, { useEffect, useMemo, useState } from "react";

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
  period_id?: number;
};

const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const slotColors = [
  { bg: "#EEF3FF", border: "#2563EB" },
  { bg: "#FFF1EE", border: "#F0440B" },
  { bg: "#E9FAF2", border: "#008A61" },
  { bg: "#F2ECFF", border: "#7C3AED" },
  { bg: "#FFF6E5", border: "#F59E0B" },
  { bg: "#FDECEF", border: "#EC407A" },
];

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
    5: "02:00–03:00",
    6: "03:00–04:00",
  };

  return fallbackTimes[periodId] || `Period ${periodId}`;
};

const normalizeTimeLabel = (label: string) =>
  label.replace(/\s+/g, "").replace(/[–—]/g, "-").toLowerCase();

const Card: React.FC<Slot> = (props) => {
  const { location, professor, type, student_count, program } = props;

  return (
    <div className="mt-2 rounded-md border border-gray-200 bg-white/70 p-2">
      {type === "student" && (
        <p className="text-[10px] text-gray-600 leading-4">
          <span className="font-semibold text-blue-900">Professor:</span>{" "}
          {professor || "-:-"}
        </p>
      )}

      <p className="text-[10px] text-gray-600 leading-4">
        <span className="font-semibold text-blue-900">Room:</span>{" "}
        {location || "-:-"}
      </p>

      {type === "faculty" && (
        <p className="text-[10px] text-gray-600 leading-4">
          <span className="font-semibold text-blue-900">Program:</span>{" "}
          {program || "-:-"}
        </p>
      )}

      {type === "faculty" && (
        <span
          className={`mt-1 inline-flex rounded-md px-2 py-[2px] text-[9px] font-medium text-white ${
            student_count > 0 ? "bg-green-500" : "bg-gray-400"
          }`}
        >
          {student_count || 0} Students
        </span>
      )}
    </div>
  );
};

const FacultyTableView: React.FC<{
  timeTables?: ScheduleItem[];
  onNavigate?: (path: string, props: Slot) => void;
  type?: "faculty" | "student";
  timeSlots?: any[];
  orgTime?: any[];
}> = ({ timeTables = [], onNavigate, type, orgTime }) => {
  const [data, setData] = useState<any[]>([]);
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  const periods = useMemo(() => {
    if (!timeTables.length) return [];

    const maxPeriod = Math.max(
      ...timeTables.map((item) => Number(item.period_id || 0)),
    );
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

  useEffect(() => {
    const result = dayOrder.map((day) => {
      const dayItems = timeTables.filter(
        (item) => item.day?.toLowerCase() === day.toLowerCase(),
      );

      const slots = periods.map((periodId) => {
        const matched = dayItems.find(
          (item) => Number(item.period_id) === Number(periodId),
        );

        if (!matched) {
          return {
            subject: "No Subject",
            location: "",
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
          subject: matched.course_name,
          location: matched.room,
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

    setData(result);
  }, [timeTables, periods]);

  const toggleRow = (periodId: number) => {
    setExpandedRows((prev) =>
      prev.includes(periodId)
        ? prev.filter((id) => id !== periodId)
        : [...prev, periodId],
    );
  };

  const getTimeLabel = (periodId: number) => {
    return getTimeLabelForPeriod(periodId, orgTime);
  };

  return (
    <div className="relative isolate max-h-[calc(100vh-170px)] w-full overflow-auto overscroll-none bg-[#F5F5F7] p-4 scroll-visible">
      <div className="relative min-w-[920px] border border-[#E5E7EB] bg-white">
        <div
          className="grid"
          style={{
            gridTemplateColumns: "120px repeat(5, minmax(160px, 1fr))",
          }}
        >
          <div
            style={{ top: -10 }}
            className="sticky z-40 h-[60px] border-b border-r border-[#E5E7EB] bg-white before:absolute before:-top-10 before:left-0 before:h-10 before:w-full before:bg-white before:content-['']"
          />

          {data.map((day) => (
            <div
              key={day.day}
              style={{ top: -10 }}
              className={`sticky z-40 h-[60px] flex items-center justify-center border-b border-r border-[#E5E7EB] bg-white text-[15px] font-semibold shadow-[0_1px_0_#E5E7EB] before:absolute before:-top-10 before:left-0 before:h-10 before:w-full before:bg-white before:content-[''] ${
                day.day === "Tuesday" ? "text-[#1857D6]" : "text-[#5F6368]"
              }`}
            >
              {day.day}
            </div>
          ))}

          {periods.map((periodId, rowIndex) => {
            const color = slotColors[rowIndex % slotColors.length];
            const isExpanded = expandedRows.includes(periodId);

            return (
              <React.Fragment key={periodId}>
                <div
                  onClick={() => toggleRow(periodId)}
                  className={`
                    relative z-0 flex cursor-pointer items-center justify-center gap-2
                    border-b border-r border-[#E5E7EB]
                    bg-white px-3 text-[13px] font-medium text-[#5F6368]
                    transition-all duration-300
                    ${isExpanded ? "min-h-[125px]" : "h-[95px]"}
                  `}
                >
                  {isExpanded ? (
                    <DownOutlined className="text-[10px]" />
                  ) : (
                    <RightOutlined className="text-[10px]" />
                  )}
                  <span>{getTimeLabel(periodId)}</span>
                </div>

                {data.map((day) => {
                  const slot = day.slots.find(
                    (s: Slot) => Number(s.period_id) === Number(periodId),
                  );

                  return (
                    <div
                      key={`${day.day}-${periodId}`}
                      onClick={() => toggleRow(periodId)}
                      className={`
                        relative z-0 cursor-pointer border-b border-r border-[#E5E7EB]
                        bg-white px-3 py-3 transition-all duration-300
                        ${isExpanded ? "min-h-[125px]" : "h-[95px]"}
                      `}
                    >
                      {!slot?.isEmpty && (
                        <div
                          className="h-full w-full rounded-[8px] px-4 py-3"
                          style={{
                            backgroundColor: color.bg,
                            borderLeft: `4px solid ${color.border}`,
                          }}
                        >
                          <h3 className="text-[14px] leading-[1.35] font-medium text-black">
                            {slot.subject}
                          </h3>

                          {isExpanded && (
                            <Card
                              {...slot}
                              onNavigate={onNavigate}
                              type={type}
                            />
                          )}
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
