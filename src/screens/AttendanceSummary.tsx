import {
  Activity,
  BookOpen,
  CalendarDays,
  CalendarX2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";

type SubjectRow = {
  code: string;
  title: string;
  courseCode: string;
  professor: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
  presentColor: string;
};

type SummaryTotals = {
  total: number;
  present: number;
  late: number;
  absent: number;
  percentage: number;
};

type CalendarDay = {
  date: string;
  label: string;
  muted: boolean;
  status?: string;
  blue?: boolean;
  yellow?: boolean;
  red?: boolean;
  orangeText?: boolean;
};

type CalendarResponseData = {
  statusByDate: Record<string, string>;
  dates: string[];
};

const parseJsonIfString = (value: unknown): unknown => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

const getFirstValue = (
  item: Record<string, unknown>,
  keys: string[],
): unknown => {
  const normalizedItem = Object.fromEntries(
    Object.entries(item).map(([key, value]) => [key.toLowerCase(), value]),
  );

  return keys
    .map((key) => item[key] ?? normalizedItem[key.toLowerCase()])
    .find((value) => value != null && value !== "");
};

const toNumber = (value: unknown, fallback = 0) => {
  const numericValue = Number(value);

  return Number.isFinite(numericValue) ? numericValue : fallback;
};

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const findArrayByKeys = (
  payload: unknown,
  keys: string[],
  depth = 0,
): unknown[] => {
  const parsedPayload = parseJsonIfString(payload);

  if (!parsedPayload || typeof parsedPayload !== "object" || depth > 5) {
    return [];
  }

  if (Array.isArray(parsedPayload)) {
    return [];
  }

  const record = parsedPayload as Record<string, unknown>;
  const normalizedKeys = keys.map((key) => key.toLowerCase());

  for (const [key, value] of Object.entries(record)) {
    const parsedValue = parseJsonIfString(value);

    if (
      normalizedKeys.includes(key.toLowerCase()) &&
      Array.isArray(parsedValue)
    ) {
      return parsedValue;
    }
  }

  for (const value of Object.values(record)) {
    const parsedValue = parseJsonIfString(value);

    if (
      parsedValue &&
      typeof parsedValue === "object" &&
      !Array.isArray(parsedValue)
    ) {
      const nestedArray = findArrayByKeys(parsedValue, keys, depth + 1);

      if (nestedArray.length) {
        return nestedArray;
      }
    }
  }

  return [];
};

const findArrayPayload = (payload: unknown): unknown[] => {
  const parsedPayload = parseJsonIfString(payload);

  if (Array.isArray(parsedPayload)) return parsedPayload;
  if (!parsedPayload || typeof parsedPayload !== "object") return [];

  const subjectArray = findArrayByKeys(parsedPayload, [
    "subjects",
    "subject",
    "subject_wise",
    "subjectWise",
    "subjectwise",
    "student_subject_wise_attendance",
    "studentSubjectWiseAttendance",
  ]);

  if (subjectArray.length) return subjectArray;

  const record = parsedPayload as Record<string, unknown>;
  const arrayKeys = [
    "data",
    "result",
    "results",
    "records",
    "rows",
    "items",
    "subjects",
    "subject",
    "subject_wise",
    "subjectWise",
    "subjectwise",
    "student_subject_wise_attendance",
    "studentSubjectWiseAttendance",
  ];

  for (const key of arrayKeys) {
    const value = parseJsonIfString(record[key]);

    if (Array.isArray(value)) return value;
  }

  for (const value of Object.values(record)) {
    const parsedValue = parseJsonIfString(value);

    if (Array.isArray(parsedValue)) return parsedValue;
  }

  return [];
};

const normalizeCalendarDate = (value: unknown) => {
  const parsedDate = moment(
    String(value ?? ""),
    ["YYYY-MM-DD", "YYYY/MM/DD", "DD-MM-YYYY", "DD/MM/YYYY", moment.ISO_8601],
    true,
  );

  return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
};

const getCalendarData = (payload: unknown): CalendarResponseData => {
  const calendarRows = findArrayByKeys(payload, [
    "calendar",
    "calendar_response",
    "calendarResponse",
    "calendar_data",
    "calendarData",
    "monthly_calendar",
    "monthlyCalendar",
    "attendance_calendar",
    "attendanceCalendar",
    "date_wise",
    "dateWise",
    "per_date",
    "perDate",
  ]);
  const statusMap: Record<string, string> = {};
  const dates: string[] = [];

  calendarRows.forEach((item) => {
    const row = asRecord(parseJsonIfString(item));
    const date = normalizeCalendarDate(
      getFirstValue(row, [
        "date",
        "attendance_date",
        "attendanceDate",
        "calendar_date",
        "calendarDate",
        "day_date",
        "dayDate",
      ]),
    );
    const status = getFirstValue(row, [
      "status",
      "attendance_status",
      "attendanceStatus",
      "day_status",
      "dayStatus",
    ]);

    if (date && status) {
      statusMap[date] = String(status);
    }

    if (date) {
      dates.push(date);
    }
  });

  return {
    statusByDate: statusMap,
    dates: Array.from(new Set(dates)).sort((a, b) => a.localeCompare(b)),
  };
};

const getSummaryRecord = (payload: unknown) => {
  const parsedPayload = parseJsonIfString(payload);
  const record = asRecord(parsedPayload);

  return asRecord(
    getFirstValue(record, [
      "summary",
      "overall_summary",
      "overallSummary",
      "date_range_summary",
      "dateRangeSummary",
      "total",
      "totals",
    ]),
  );
};

const buildSubjectCode = (title: string, courseCode: string) => {
  const source = courseCode || title;
  const words = source.match(/[A-Za-z0-9]+/g) ?? [];

  if (!words.length) return "-";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const mapSubjectRow = (item: unknown): SubjectRow | null => {
  const row = asRecord(parseJsonIfString(item));
  if (!Object.keys(row).length) return null;

  const title = String(
    getFirstValue(row, [
      "course_name",
      "courseName",
      "subject_name",
      "subjectName",
      "subject",
      "course",
      "title",
      "name",
    ]) ?? "-",
  );
  const courseCode = String(
    getFirstValue(row, [
      "course_code",
      "courseCode",
      "subject_code",
      "subjectCode",
      "code",
      "course_id",
      "courseId",
    ]) ?? "",
  );
  const total = toNumber(
    getFirstValue(row, [
      "total_classes",
      "totalClasses",
      "total_periods",
      "totalPeriods",
      "total",
      "total_count",
      "no_of_period",
      "classes",
    ]),
  );
  const present = toNumber(
    getFirstValue(row, [
      "present",
      "present_count",
      "presentCount",
      "total_present",
      "totalPresent",
      "attended",
    ]),
  );
  const late = toNumber(
    getFirstValue(row, ["late", "late_count", "lateCount", "total_late"]),
  );
  const absent = toNumber(
    getFirstValue(row, [
      "absent",
      "absent_count",
      "absentCount",
      "total_absent",
      "totalAbsent",
    ]),
    Math.max(total - present - late, 0),
  );
  const percentage = toNumber(
    getFirstValue(row, [
      "attendance_percentage",
      "attendancePercentage",
      "attendance_avg",
      "attendanceAvg",
      "percentage",
      "present_percentage",
      "presentPercentage",
      "subject_avg",
    ]),
    total ? Math.round(((present + late) / total) * 100) : 0,
  );
  const professor = String(
    getFirstValue(row, ["professor", "faculty", "staff_name", "staffName"]) ??
      "-",
  );

  return {
    code: buildSubjectCode(title, courseCode),
    title,
    courseCode,
    professor,
    total,
    present,
    absent,
    late,
    percentage,
    presentColor: percentage < 75 ? "text-[#d97706]" : "text-[#009b72]",
  };
};

const normalizeAttendanceResponse = (response: unknown) => {
  const rows = findArrayPayload(response).map(mapSubjectRow).filter(Boolean);
  const subjectRows = rows as SubjectRow[];
  const summary = getSummaryRecord(response);
  const computedTotal = subjectRows.reduce((sum, row) => sum + row.total, 0);
  const computedPresent = subjectRows.reduce(
    (sum, row) => sum + row.present,
    0,
  );
  const computedLate = subjectRows.reduce((sum, row) => sum + row.late, 0);
  const computedAbsent = subjectRows.reduce((sum, row) => sum + row.absent, 0);
  const total = toNumber(
    getFirstValue(summary, [
      "total_classes",
      "totalClasses",
      "total_periods",
      "total",
    ]),
    computedTotal,
  );
  const present = toNumber(
    getFirstValue(summary, ["present", "total_present", "totalPresent"]),
    computedPresent,
  );
  const late = toNumber(
    getFirstValue(summary, ["late", "total_late", "totalLate"]),
    computedLate,
  );
  const absent = toNumber(
    getFirstValue(summary, ["absent", "total_absent", "totalAbsent"]),
    computedAbsent,
  );
  const percentage = toNumber(
    getFirstValue(summary, [
      "attendance_percentage",
      "attendancePercentage",
      "attendance_avg",
      "attendanceAvg",
      "percentage",
    ]),
    total ? Math.round(((present + late) / total) * 100) : 0,
  );
  const calendarData = getCalendarData(response);

  return {
    rows: subjectRows,
    summary: { total, present, late, absent, percentage },
    calendarStatusByDate: calendarData.statusByDate,
    calendarDates: calendarData.dates,
  };
};

const StatCard = ({
  label,
  value,
  icon,
  border,
  iconBg,
  textColor,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  border: string;
  iconBg: string;
  textColor: string;
}) => (
  <div
    role="group"
    aria-label={`${label}: ${value}`}
    className={`flex min-h-[82px] items-center gap-3 rounded-lg border border-[#dfe3eb] border-t-[3px] ${border} bg-white px-3 py-3 shadow-sm sm:h-[104px] sm:gap-4 sm:px-5`}
  >
    <div
      aria-hidden="true"
      className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-md border border-black/5 sm:h-[48px] sm:w-[48px] ${iconBg}`}
    >
      {icon}
    </div>
    <div>
      <p className={`text-[20px] font-bold leading-none sm:text-[25px] ${textColor}`}>
        {value}
      </p>
      <p className="mt-1 text-[12px] leading-tight text-[#667085] sm:mt-1.5 sm:text-[15px]">{label}</p>
    </div>
  </div>
);

const AttendanceSummary = () => {
  const { student_id, token } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const routeDate = searchParams.get("attendanceDate");
  const selectedDate = moment(
    routeDate || moment().format("YYYY-MM-DD"),
    "YYYY-MM-DD",
    true,
  ).isValid()
    ? moment(routeDate || moment().format("YYYY-MM-DD"), "YYYY-MM-DD")
    : moment();
  const [subjectRows, setSubjectRows] = useState<SubjectRow[]>([]);
  const [summary, setSummary] = useState<SummaryTotals>({
    total: 0,
    present: 0,
    late: 0,
    absent: 0,
    percentage: 0,
  });
  const [calendarStatusByDate, setCalendarStatusByDate] = useState<
    Record<string, string>
  >({});
  const [calendarResponseDates, setCalendarResponseDates] = useState<string[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fromDate = selectedDate.clone().startOf("month").format("YYYY-MM-DD");
  const toDate = selectedDate.clone().endOf("month").format("YYYY-MM-DD");
  const responseStartDate = calendarResponseDates.at(0);
  const responseEndDate = calendarResponseDates.at(-1);
  const calendarStartDate = responseStartDate
    ? moment(responseStartDate, "YYYY-MM-DD")
    : selectedDate.clone().startOf("month");
  const calendarEndDate = responseEndDate
    ? moment(responseEndDate, "YYYY-MM-DD")
    : selectedDate.clone().endOf("month");
  const monthTitle =
    responseStartDate && responseEndDate
      ? `${calendarStartDate.format("DD MMM YYYY")} - ${calendarEndDate.format("DD MMM YYYY")}`
      : selectedDate.format("MMMM YYYY");
  const selectedDay = selectedDate.format("D");

  const calendarDays = useMemo<CalendarDay[]>(() => {
    const startOfCalendar = calendarStartDate.clone().startOf("week");
    const endOfCalendar = calendarEndDate.clone().endOf("week");
    const days: CalendarDay[] = [];
    const cursor = startOfCalendar.clone();

    while (cursor.isSameOrBefore(endOfCalendar, "day")) {
      const isInsideResponseRange =
        cursor.isSameOrAfter(calendarStartDate, "day") &&
        cursor.isSameOrBefore(calendarEndDate, "day");

      days.push({
        date: cursor.format("YYYY-MM-DD"),
        label: cursor.format("D"),
        muted: !isInsideResponseRange,
        status: calendarStatusByDate[cursor.format("YYYY-MM-DD")],
        blue: isInsideResponseRange,
      });

      cursor.add(1, "day");
    }

    return days;
  }, [calendarEndDate, calendarStartDate, calendarStatusByDate]);

  const apiCall = useCallback(async () => {
    if (!student_id) return;

    setIsLoading(true);
    setError(null);

    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studentsubjectwiseattendance?p_student_id=${student_id}&p_from_date=${fromDate}&p_to_date=${toDate}`,
        token,
      );
      console.log("Attendance API response:", response);
      const normalizedResponse = normalizeAttendanceResponse(response);

      setSubjectRows(normalizedResponse.rows);
      setSummary(normalizedResponse.summary);
      setCalendarStatusByDate(normalizedResponse.calendarStatusByDate);
      setCalendarResponseDates(normalizedResponse.calendarDates);
    } catch {
      setSubjectRows([]);
      setCalendarStatusByDate({});
      setCalendarResponseDates([]);
      setSummary({
        total: 0,
        present: 0,
        late: 0,
        absent: 0,
        percentage: 0,
      });
      setError("Unable to load subject-wise attendance.");
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, student_id, toDate, token]);

  useEffect(() => {
    apiCall();
  }, [apiCall]);

  const handleMonthChange = (direction: "previous" | "next") => {
    const nextDate = selectedDate
      .clone()
      .add(direction === "next" ? 1 : -1, "month")
      .startOf("month");
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("attendanceDate", nextDate.format("YYYY-MM-DD"));
    setSearchParams(nextParams);
  };

  const handleDaySelect = (date: string) => {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("attendanceDate", date);
    setSearchParams(nextParams);
  };

  return (
    <main
      className="min-h-full min-w-0 bg-[#f6f7fb] p-1 sm:p-3 lg:p-6"
      aria-label="Attendance summary"
    >
      <div className="mx-auto max-w-[1380px] space-y-4">
        <section
          aria-label="Attendance totals"
          className="grid grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4"
        >
          <StatCard
            label="Total Classes"
            value={summary.total}
            border="border-t-[#1557a7]"
            iconBg="bg-[#eef4ff]"
            textColor="text-[#1557a7]"
            icon={<UserRoundCheck size={24} color="#1557a7" />}
          />
          <StatCard
            label="Present"
            value={summary.present}
            border="border-t-[#14762b]"
            iconBg="bg-[#e8fee8]"
            textColor="text-[#14762b]"
            icon={<UsersRound size={24} color="#14762b" />}
          />
          <StatCard
            label="Late Present"
            value={summary.late}
            border="border-t-[#d97706]"
            iconBg="bg-[#fff4e6]"
            textColor="text-[#d97706]"
            icon={<Activity size={24} color="#d97706" />}
          />
          <StatCard
            label="Absent"
            value={summary.absent}
            border="border-t-[#e11d48]"
            iconBg="bg-[#fff1f2]"
            textColor="text-[#e11d48]"
            icon={<CalendarX2 size={24} color="#ef4444" />}
          />
        </section>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_390px]">
          <section
            aria-labelledby="subject-wise-attendance-title"
            className="overflow-hidden rounded-lg border border-[#dfe3eb] bg-white shadow-sm"
          >
            <div className="flex h-[52px] items-center gap-2.5 border-b border-[#dfe3eb] px-3 sm:h-[62px] sm:px-6">
              <BookOpen
                size={20}
                className="text-[#2453d4]"
                aria-hidden="true"
              />
              <h2
                id="subject-wise-attendance-title"
                className="text-[16px] font-semibold text-[#050816] sm:text-[19px]"
              >
                Subject-Wise Attendance
              </h2>
            </div>

            <div className="student-table-scroll divide-y divide-[#dfe3eb] overflow-x-auto" role="list">
              {isLoading ? (
                <div className="px-6 py-12 text-center text-[15px] font-medium text-[#667085]">
                  Loading attendance...
                </div>
              ) : error ? (
                <div className="px-6 py-12 text-center text-[15px] font-medium text-[#e11d48]">
                  {error}
                </div>
              ) : subjectRows.length > 0 ? (
                subjectRows.map((row, index) => (
                  <div
                    key={`${row.courseCode || row.code}-${index}`}
                    role="listitem"
                    aria-label={`${row.title}, ${row.total} total classes, ${row.present} present, ${row.absent} absent`}
                    className="grid min-h-[82px] min-w-[700px] grid-cols-[48px_minmax(180px,5fr)_repeat(5,minmax(64px,1fr))] items-center gap-3 px-3 sm:min-h-[88px] sm:min-w-[760px] sm:gap-5 sm:px-4 lg:min-w-0"
                  >
                    <div
                      className="flex h-[48px] w-[48px] items-center justify-center rounded-md bg-[#eef2ff] text-[16px] font-semibold text-[#4f46e5]"
                      aria-label={`Subject code ${row.code}`}
                    >
                      {/* {row.code} */}
                      {row?.title?.split(" ")?.at(0)?.at(0)}
                      {row?.title?.split(" ")?.at(1)?.at(0)}
                    </div>
                    <div>
                      <h3 className="text-[13px] font-semibold leading-tight text-[#101322]">
                        {row.title}
                      </h3>
                      <p className="mt-1.5 text-[15px] text-[#667085]">
                        Course Code - {row.courseCode || "-"}
                        {/* <span className="mx-1">•</span>{" "} */}
                        {/* {row.professor || "-"} */}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-[21px] font-bold leading-none text-[#101322]">
                        {row.total}
                      </p>
                      <p className="mt-1 text-[13px] text-[#667085]">Total</p>
                    </div>
                    <div className="py-1 text-center">
                      <p
                        className={`text-[21px] font-bold leading-none text-[#14762b]`}
                      >
                        {row.present}
                      </p>
                      <p className="mt-1 text-[13px] text-[#667085]">PRESENT</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[21px] font-bold leading-none text-[#d97706]">
                        {row.late}
                      </p>
                      <p className="mt-1 text-[13px] text-[#667085]">LATE</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[21px] font-bold leading-none text-[#e11d48]">
                        {row.absent}
                      </p>
                      <p className="mt-1 text-[13px] text-[#667085]">ABSENT</p>
                    </div>

                    <div className="text-center">
                      <p className="text-[21px] font-bold leading-none text-[#1557a7]">
                        {row.percentage}%
                      </p>
                      <p className="mt-1 text-[13px] text-[#667085]">
                        PERCENTAGE
                      </p>
                    </div>
                    {/* <button
                      type="button"
                      aria-label={`View details for ${row.title}`}
                      className="flex h-[34px] w-[34px] items-center justify-center rounded-md border border-[#bfc7d4] text-[#667085]"
                    >
                      <ChevronRight size={21} aria-hidden="true" />
                    </button> */}
                  </div>
                ))
              ) : (
                <div className="px-6 py-12 text-center text-[15px] font-medium text-[#667085]">
                  No subject-wise attendance found.
                </div>
              )}
            </div>
          </section>

          <aside className="space-y-4">
            <section
              aria-labelledby="monthly-calendar-title"
              className="overflow-hidden rounded-lg border border-[#dfe3eb] bg-white shadow-sm"
            >
              <div className="flex h-[52px] items-center gap-2.5 border-b border-[#dfe3eb] px-3 sm:h-[62px] sm:px-6">
                <CalendarDays
                  size={20}
                  className="text-[#2453d4]"
                  aria-hidden="true"
                />
                <h2
                  id="monthly-calendar-title"
                  className="text-[16px] font-semibold text-[#050816] sm:text-[19px]"
                >
                  Monthly Calendar
                </h2>
              </div>
              <div className="p-3 sm:p-5">
                <div className="mb-5 flex items-center justify-between">
                  <h3
                    id="calendar-month-title"
                    className="text-[14px] font-semibold text-[#101322] sm:text-[17px]"
                  >
                    {monthTitle}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Previous month"
                      onClick={() => handleMonthChange("previous")}
                      className="flex h-[28px] w-[28px] items-center justify-center rounded-md border border-[#bfc7d4]"
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next month"
                      onClick={() => handleMonthChange("next")}
                      className="flex h-[28px] w-[28px] items-center justify-center rounded-md border border-[#bfc7d4]"
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div
                  className="grid grid-cols-7 gap-1 text-center"
                  role="grid"
                  aria-labelledby="calendar-month-title"
                >
                  {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                    <div
                      key={day}
                      role="columnheader"
                      aria-label={day}
                      className="pb-2 text-[12px] font-medium text-[#98a2b3] sm:text-[15px]"
                    >
                      {day}
                    </div>
                  ))}
                  {calendarDays.map((day, index) => {
                    const isSelected =
                      !day.muted &&
                      day.label === selectedDay &&
                      day.date === selectedDate.format("YYYY-MM-DD");
                    const normalizedStatus = day.status?.toLowerCase();
                    const isHoliday = normalizedStatus === "holiday";
                    const baseClass = isHoliday
                      ? "bg-[#f1eafe] text-[#6d28d9]"
                      : day.blue
                        ? "bg-[#e8eefc] text-[#1d4ed8]"
                        : day.yellow
                          ? "bg-[#fff1bd]"
                          : day.red
                            ? "bg-[#fff1f2] text-[#e11d48]"
                            : day.muted
                              ? "text-[#98a2b3]"
                              : "text-[#050816]";

                    return (
                      <div
                        key={`${day.label}-${index}`}
                        role="gridcell"
                        aria-label={`${moment(day.date).format("D MMMM YYYY")}${day.status ? `, ${day.status}` : ""}${day.muted ? ", outside current month" : ""}`}
                      >
                        <button
                          type="button"
                          disabled={day.muted}
                          aria-pressed={isSelected}
                          aria-label={`Select ${moment(day.date).format("D MMMM YYYY")}`}
                          onClick={() => handleDaySelect(day.date)}
                          className={`flex h-[34px] w-full items-center justify-center rounded-md text-[12px] font-medium transition sm:h-[38px] sm:text-[15px] ${
                            isSelected
                              ? "bg-[#7590dd] text-white ring-2 ring-[#2453d4] ring-offset-1"
                              : baseClass
                          } ${day.orangeText && !isSelected ? "text-[#d97706]" : ""} ${
                            day.muted
                              ? "cursor-not-allowed"
                              : "cursor-pointer hover:ring-2 hover:ring-[#2453d4] hover:ring-offset-1"
                          }`}
                        >
                          {day.label}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section
              aria-labelledby="overall-progress-title"
              className="overflow-hidden rounded-lg border border-[#dfe3eb] bg-white shadow-sm"
            >
              <div className="flex h-[52px] items-center gap-2.5 border-b border-[#dfe3eb] px-3 sm:h-[62px] sm:px-6">
                <Gauge
                  size={21}
                  className="text-[#2453d4]"
                  aria-hidden="true"
                />
                <h2
                  id="overall-progress-title"
                  className="text-[16px] font-semibold text-[#050816] sm:text-[19px]"
                >
                  Overall Progress
                </h2>
              </div>
              <div className="flex h-[176px] items-center justify-center">
                <div
                  role="progressbar"
                  aria-label="Overall attendance present percentage"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(summary.percentage)}
                  className="relative h-[128px] w-[128px] rounded-full"
                  style={{
                    background: `conic-gradient(#3767e8 0 ${Math.min(Math.max(summary.percentage, 0), 100) * 3.6}deg, #eef0f5 ${Math.min(Math.max(summary.percentage, 0), 100) * 3.6}deg 360deg)`,
                  }}
                >
                  <div className="absolute inset-[12px] flex flex-col items-center justify-center rounded-full bg-white">
                    <p className="text-[21px] font-bold leading-none text-[#2453d4]">
                      {Math.round(summary.percentage)}%
                    </p>
                    <p className="mt-1.5 text-[16px] text-[#667085]">Present</p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
};

export default AttendanceSummary;
