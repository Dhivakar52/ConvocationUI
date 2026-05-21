/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from "react";
import PeopleIcon from "../../assets/icons/PeopleIcon";
import type { AttendancePerDate } from "../../constants/FacultyAttendanceType";

// Helper function to format duration (if needed)
// const formatDuration = (duration: string | null) => {
//   if (!duration) return "-";
//   return duration;
// };

const AttendanceTable: React.FC<{ data: AttendancePerDate[] }> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState("");

  // Filter data based on search term (course name or date)
  const filteredData = data?.filter((item) => {
    const courseName = item.periods?.at(0)?.course || "";
    const date = item.attendance_date;
    return (
      courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      date.includes(searchTerm)
    );
  });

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
            placeholder="Search by course or date..."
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
                Subject
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Check-In
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Check-Out
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Duration
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredData.length > 0 ? (
              filteredData.map((item, idx) => {
                // Get period details
                const period = item.periods[0];
                const status = period?.status || "Absent";
                const checkIn = period?.first_check_in;
                const checkOut = period?.last_check_out;
                const duration = period?.spent_duration;
                const subject = period?.course;

                // Determine status badge color
                const statusColor =
                  status === "Present"
                    ? "bg-green-100 text-green-800"
                    : status === "Late"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800";

                return (
                  <tr
                    key={`${item.attendance_date}-${idx}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {/* You can replace this with actual student name if available */}
                        {subject}
                      </div>
                      <div className="text-xs text-gray-500">
                        {item.attendance_date}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {checkIn || "-:-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {checkOut || "-:-"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {duration || "-:-"}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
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
          Showing {filteredData.length} of {data?.length} records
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
    </div>
  );
};

export default AttendanceTable;
