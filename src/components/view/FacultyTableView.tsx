/* eslint-disable @typescript-eslint/no-explicit-any */
import { DownOutlined, RightOutlined } from "@ant-design/icons";
import React, { useEffect, useState } from "react";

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

const Card: React.FC<Slot> = (props) => {
  const { location, professor, type, student_count, program } = props;

  return (
    <div
      className="
        w-full
        rounded-md
        border
        border-gray-200
        bg-gray-50
        p-1.5
        transition-all
        duration-300
      "
      style={{
        lineHeight: "1.2",
        letterSpacing: "0.2px",
      }}
    >
      {type === "student" && (
        <p className="text-[9px] sm:text-[12px] text-gray-600 break-all">
          <span className="font-semibold text-blue-900">Professor:</span>{" "}
          {professor ?? "-:-"}
        </p>
      )}

      <p className="mt-1 text-[9px] sm:text-[12px] text-gray-600 break-all">
        <span className="font-semibold text-blue-900">Room:</span>{" "}
        {location ?? "-:-"}
      </p>

      {type === "faculty" && (
        <p className="mt-1 text-[9px] sm:text-[12px] text-gray-600 break-all">
          <span className="font-semibold text-blue-900">Program:</span>{" "}
          {program ?? "-:-"}
        </p>
      )}

      {type === "faculty" && (
        <div className="mt-1">
          <span
            className={`
              inline-flex
              items-center
              rounded-md
              px-1.5
              py-[2px]
              text-[9px]
              font-medium
              text-white
              ${student_count > 0 ? "bg-green-500" : "bg-gray-400"}
            `}
          >
            {student_count ?? 0} Students
          </span>
        </div>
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
  const [dayCount, setDayCount] = useState<number>(0);
  const [uniquePeriods, setUniquePeriods] = useState<number[]>([]);
  const [expandedRows, setExpandedRows] = useState<number[]>([]);

  useEffect(() => {
    if (!timeTables?.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData([]);
      return;
    }

    const maxPeriod = Math.max(
      ...timeTables.map((item: any) => Number(item.period_id)),
    );

    const periods = Array.from({ length: maxPeriod }, (_, index) => index + 1);

    setUniquePeriods(periods);

    const grouped = timeTables.reduce(
      (acc, item: ScheduleItem) => {
        const day = item.day?.toLowerCase();

        if (!acc[day]) {
          acc[day] = [];
        }

        acc[day].push(item);

        return acc;
      },
      {} as Record<string, ScheduleItem[]>,
    );

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const result = Object.entries(grouped).map(([_, dayItems]) => {
      const slots = periods.map((periodId) => {
        const matchedSlot = dayItems.find(
          (item) => Number(item.period_id) === Number(periodId),
        );

        if (!matchedSlot) {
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
            isEmpty: true,
          };
        }

        return {
          subject: matchedSlot.course_name,
          location: matchedSlot.room,
          students: matchedSlot.total_count,
          professor: matchedSlot.professor,
          student_count: matchedSlot.total_students,
          program: matchedSlot.program,
          period_id: matchedSlot.period_id,
          semester_id: matchedSlot.semester_id,
          section_id: matchedSlot.section_id,
          course_id: matchedSlot.course_id,
          isEmpty: false,
        };
      });

      return {
        day: dayItems[0]?.day,
        slots,
      };
    });

    const dayOrder = [
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
      "sunday",
    ];

    const sortedResult = result.sort(
      (a, b) =>
        dayOrder.indexOf(a.day.toLowerCase()) -
        dayOrder.indexOf(b.day.toLowerCase()),
    );

    setData(sortedResult);
  }, [timeTables]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDayCount(data?.length || 0);
  }, [data]);

  return (
    <div className="w-full p-2 overflow-x-auto overflow-y-hidden">
      <div className="w-full border border-gray-300 rounded-xl overflow-hidden bg-white">
        <div
          className="grid w-full"
          style={{
            gridTemplateColumns: `120px repeat(${dayCount}, minmax(0, 1fr))`,
          }}
        >
          {/* HEADER */}
          <div
            className="
              h-[48px]
              flex
              items-center
              justify-center
              p-2
              font-semibold
              text-gray-700
              text-sm
              border-b
              border-r
              border-gray-300
              bg-gray-50
            "
          >
            Time
          </div>

          {data.map((d) => (
            <div
              key={d.day}
              className="
                h-[48px]
                flex
                items-center
                justify-center
                bg-blue-100
                p-2
                text-center
                font-semibold
                text-sm
                border-b
                border-r
                border-gray-300
                truncate
              "
            >
              {d.day}
            </div>
          ))}

          {/* ROWS */}
          {uniquePeriods.map((periodId) => {
            const timeLabel = orgTime?.find((itm) => itm[periodId]);

            const isExpanded = expandedRows.includes(periodId);

            return (
              <React.Fragment key={`period-${periodId}`}>
                {/* TIME CELL */}
                <div
                  onClick={() => {
                    setExpandedRows((prev) =>
                      prev.includes(periodId)
                        ? prev.filter((id) => id !== periodId)
                        : [...prev, periodId],
                    );
                  }}
                  className={`
                    border-r
                    border-b
                    border-gray-300
                    bg-gray-50
                    cursor-pointer
                    flex
                    gap-2
                    px-2
                    transition-all
                    duration-300
                    ease-in-out
                    overflow-hidden
                    ${
                      isExpanded
                        ? "min-h-[125px] items-start pt-[13px]"
                        : "h-[52px] items-center"
                    }
                  `}
                >
                  <div
                    className={`flex ${!isExpanded ? "items-center" : "items-start"} h-full `}
                  >
                    {isExpanded ? (
                      <DownOutlined className="text-[10px]" />
                    ) : (
                      <RightOutlined className="text-[10px]" />
                    )}
                  </div>

                  <div
                    className={`
                      text-[13px]
                      font-medium
                      text-gray-700
                      leading-4
                      transition-all
                      duration-300
                      ${isExpanded ? "translate-y-[-1px]" : "flex items-center"}
                    `}
                  >
                    {timeLabel
                      ? Object.values(timeLabel)?.toString()
                      : `Period ${periodId}`}
                  </div>
                </div>

                {/* DAY CELLS */}
                {data.map((day) => {
                  const slot = day.slots.find(
                    (s: Slot) => Number(s.period_id) === Number(periodId),
                  );

                  return (
                    <div
                      key={`${day.day}-${periodId}`}
                      className={`
                        border-r
                        border-b
                        border-gray-300
                        px-2
                        transition-all
                        duration-300
                        ease-in-out
                        overflow-hidden
                        ${isExpanded ? "min-h-[125px] py-[7px]" : "h-[52px] flex items-center"}
                      `}
                    >
                      <div
                        className={`
                          w-full
                          transition-all
                          duration-300
                          ease-in-out
                          ${isExpanded ? "flex flex-col justify-start" : ""}
                        `}
                      >
                        {/* SUBJECT */}
                        <h2
                          className={` text-[13px] sm:text-[12px] font-medium leading-4 text-center transition-all duration-300 overflow-hidden  ${isExpanded ? "translate-y-[-1px]" : ""}`}
                        >
                          {slot?.subject || "No Subject"}
                        </h2>

                        {/* DETAILS */}
                        <div
                          className={`
                            transition-all
                            duration-300
                            ease-in-out
                            overflow-hidden
                            ${
                              isExpanded
                                ? "max-h-[200px] opacity-100 mt-1"
                                : "max-h-0 opacity-0"
                            }
                          `}
                        >
                          {slot && !slot?.isEmpty ? (
                            <Card
                              {...slot}
                              onNavigate={onNavigate}
                              type={type}
                            />
                          ) : (
                            <div className="text-[10px] text-gray-400 py-1 text-center">
                              No Subject
                            </div>
                          )}
                        </div>
                      </div>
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
