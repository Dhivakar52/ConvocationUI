import React, { useState } from "react";
import { Drawer } from "antd";
import PeopleIcon from "../../assets/icons/PeopleIcon";
import type { AttendancePerDate } from "../../constants/FacultyAttendanceType";
import { RxHamburgerMenu } from "react-icons/rx";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { formatDisplayDate } from "../../utils/helpers";

const getStatusColor = (status: string) =>
  status === "Present"
    ? "bg-green-100 text-green-800"
    : status === "Late"
      ? "bg-yellow-100 text-yellow-800"
      : "bg-red-100 text-red-800";

const AttendanceTable: React.FC<{ data: AttendancePerDate[] }> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState<AttendancePerDate | null>(
    null,
  );
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { emp_id } = useSelector((state: RootState) => state.authSlice);
  const selectedProfessorId =
    searchParams.get("ProfessorId") ||
    searchParams.get("professorID") ||
    searchParams.get("professorId") ||
    emp_id;
  const classAttendancePath = location.pathname.startsWith(
    "/admin/dashboard/facultyInfo",
  )
    ? "/admin/dashboard/facultyInfo/class-attendance"
    : "/faculty/dashboard/data-structure";

  const filteredData = data.filter((item) =>
    [
      item.attendance_date,
      item.day_name,
      item.day_total_classes,
      item.day_total_att_percentage,
      item.day_total_present_duration,
      ...item.periods.flatMap((period) => [
        period.course,
        period.period,
        period.section,
        period.room_no,
        period.status,
        period.course_id,
        period.semester_id,
        period.section_id,
      ]),
    ].some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    ),
  );

  console.log(selectedDate);
  return (
    <div className="w-full max-w-7xl mx-auto p-4 bg-white rounded-lg shadow-md">
      {/* Header with Search */}
      <div className="flex justify-between items-center mb-4">
        <h6 className="font-medium flex items-end gap-1 text-[15px]">
          <span className="mb-1">
            <PeopleIcon />
          </span>
          Attendance
        </h6>
        <div className="relative">
          <input
            type="text"
            placeholder="Search attendance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 text-sm py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-none focus:border-transparent"
          />
          <svg
            className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Day
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Classes
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Periods
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredData.length > 0 ? (
              filteredData.map((item) => (
                <tr
                  key={item.attendance_date}
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => setSelectedDate(item)}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {formatDisplayDate(item.attendance_date)}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.day_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.day_total_classes}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedDate(item);
                      }}
                      className="h-8 w-8 inline-flex cursor-pointer items-center justify-center rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50"
                      aria-label={`View periods for ${item.attendance_date}`}
                    >
                      <RxHamburgerMenu size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <svg
                      className="h-12 w-12 text-gray-400 mb-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p className="text-gray-500 text-lg">No data Found !</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer with pagination (optional) */}
      <div className="flex justify-between items-center mt-4">
        <div className="text-sm text-gray-500">
          Showing {filteredData.length} of {data.length} records
        </div>
        <div className="flex space-x-2">
          <button
            className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            disabled
          >
            Previous
          </button>
          <button
            className="px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            disabled
          >
            Next
          </button>
        </div>
      </div>

      <Drawer
        title={
          selectedDate
            ? `${formatDisplayDate(selectedDate.attendance_date)}, ${selectedDate.day_name}`
            : "Periods"
        }
        placement="right"
        width={560}
        open={Boolean(selectedDate)}
        onClose={() => setSelectedDate(null)}
      >
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          {selectedDate?.periods.length ? (
            <table className="min-w-full divide-y divide-gray-200 text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-xs font-medium uppercase text-gray-500">
                    Subject
                  </th>
                  <th className="px-3 py-2 text-xs font-medium uppercase text-gray-500">
                    Semester
                  </th>

                  <th className="px-3 py-2 text-xs font-medium uppercase text-gray-500">
                    Status
                  </th>
                  <th className="px-3 py-2 text-xs font-medium uppercase text-gray-500">
                    In
                  </th>
                  <th className="px-3 py-2 text-xs font-medium uppercase text-gray-500">
                    Out
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {selectedDate.periods.map((period) => (
                  <tr
                    key={`${selectedDate.attendance_date}-${period.period_id}`}
                  >
                    <td className="px-3 py-3 align-top">
                      {/* <p className="text-sm font-medium text-gray-900">
                        {period.period}
                      </p> */}
                      <p className="mt-1 text-xs text-gray-500">
                        {period.course}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Section - {period.section} | Room - {period.room_no} |{" "}
                        <Link
                          to={`${classAttendancePath}?ProfessorId=${selectedProfessorId}&Date=${selectedDate.attendance_date}&CourseId=${period.course_id}&SemesterId=${period.semester_id}&SecId=${period.section_id}&classCourse=${encodeURIComponent(period.course ?? "")}&classSection=${encodeURIComponent(period.section ?? "")}`}
                        >
                          {period.start_time?.slice(0, 5)} -{" "}
                          {period.end_time?.slice(0, 5)}
                        </Link>
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600">
                      3
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusColor(period.status)}`}
                      >
                        {period.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600">
                      {period.first_check_in?.slice(0, 5) || "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600">
                      {period.last_check_out?.slice(0, 5) || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="p-4 text-sm text-gray-500">No periods found.</p>
          )}
        </div>
      </Drawer>
    </div>
  );
};

export default AttendanceTable;
