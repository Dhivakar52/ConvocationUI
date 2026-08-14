// StudentAttendanceOverview.tsx
import React from "react";
import AttendanceDetails from "./AttendanceFieldView";
import type { AttendanceResponse } from "../../constants/commonTypes";
import total from "../../assets/image_icons/total.png";
import absent from "../../assets/image_icons/absent.png";
import attendace from "../../assets/image_icons/attendace.png";
import present from "../../assets/image_icons/present.png";
import late from "../../assets/image_icons/late.png";
// Types and Interfaces
interface Student {
  id: string;
  name: string;
  rollNumber: string;
  class: string;
  section: string;
}

interface SubjectAttendance {
  subject: string;
  status: "present" | "absent" | "late";
  time: string;
}

interface AttendanceRecord {
  date: string;
  status: "present" | "absent" | "late" | "holiday";
  checkInTime?: string;
  checkOutTime?: string;
  subjectWiseAttendance?: SubjectAttendance[];
}

interface AttendanceSummary {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  attendancePercentage: number;
}

interface StudentAttendanceOverviewProps {
  student: Student;
  attendanceRecords: AttendanceRecord[];
  summary: AttendanceSummary;
  onDateSelect?: (date: string) => void;
  onRefresh?: () => void;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
  attendanceData?: AttendanceResponse | null;
}

// type DayCard = {
//   day: string;
//   date: string;
//   percentage: string;
//   highlighted?: boolean;
// };

// const data: DayCard[] = [
//   { day: "Monday", date: "17 - Mar", percentage: "75%", highlighted: true },
//   { day: "Tuesday", date: "18 - Mar", percentage: "100%" },
//   { day: "Wednesday", date: "19 - Mar", percentage: "67%" },
//   { day: "Thursday", date: "20 - Mar", percentage: "100%" },
//   { day: "Friday", date: "21 - Mar", percentage: "75%" },
// ];

// Utility function to get status color
// const getStatusColor = (status: AttendanceRecord["status"]): string => {
//   switch (status) {
//     case "present":
//       return "bg-green-100 text-green-800 border-green-200";
//     case "absent":
//       return "bg-red-100 text-red-800 border-red-200";
//     case "late":
//       return "bg-yellow-100 text-yellow-800 border-yellow-200";
//     case "holiday":
//       return "bg-gray-100 text-gray-800 border-gray-200";
//     default:
//       return "bg-gray-100 text-gray-800 border-gray-200";
//   }
// };

// Utility function to get status icon
// const getStatusIcon = (status: AttendanceRecord["status"]): string => {
//   switch (status) {
//     case "present":
//       return "✓";
//     case "absent":
//       return "✗";
//     case "late":
//       return "⏰";
//     case "holiday":
//       return "🏖";
//     default:
//       return "•";
//   }
// };

// Utility function to get subject status color
// const getSubjectStatusColor = (status: string): string => {
//   switch (status) {
//     case "present":
//       return "text-green-600 bg-green-50";
//     case "absent":
//       return "text-red-600 bg-red-50";
//     case "late":
//       return "text-yellow-600 bg-yellow-50";
//     default:
//       return "text-gray-600 bg-gray-50";
//   }
// };

// Main Component
const StudentAttendanceOverview: React.FC<StudentAttendanceOverviewProps> = ({
  // student,
  // attendanceRecords,
  attendanceData,
  // onDateSelect,
  // onRefresh,
  isLoading = false,
  className = "",
}) => {
  // const [selectedDate, setSelectedDate] = useState<string | null>(null);
  // const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Format date for display
  // const formatDate = (dateString: string): string => {
  //   const date = new Date(dateString);
  //   return date.toLocaleDateString("en-US", {
  //     month: "short",
  //     day: "numeric",
  //     year: "numeric",
  //   });
  // };

  // Calculate attendance percentage color
  // const getPercentageColor = (percentage: number): string => {
  //   if (percentage >= 90) return "text-green-600";
  //   if (percentage >= 75) return "text-yellow-600";
  //   return "text-red-600";
  // };

  // const handleViewDetails = (date: string) => {
  //   setSelectedDate(date);
  //   setIsDrawerOpen(true);
  // };

  // const handleCloseDrawer = () => {
  //   setIsDrawerOpen(false);
  //   // Optional: Clear selected date after animation
  //   setTimeout(() => setSelectedDate(null), 300);
  // };

  // Get full attendance record for a specific date
  // const getAttendanceRecordForDate = (date: string) => {
  //   return (
  //     attendanceRecords.find((record) => record.date === date) || {
  //       status: "absent" as const,
  //       notes: "No record found for this date",
  //       subjectWiseAttendance: [],
  //       date: date,
  //     }
  //   );
  // };

  if (attendanceData?.per_date === null) {
    return <h3 className="m-4 text-lg">Attendance Not Found!</h3>;
  }
  if (isLoading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading attendance data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`mb-6 min-h-fit max-h-fit min-w-0 rounded-lg sm:mb-12 ${className}`}>
        {/* Summary Cards */}
        <div className="mb-3 grid grid-cols-2 gap-2 sm:mb-4 sm:gap-3 md:grid-cols-[repeat(5,minmax(0,1fr))]">
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-lg bg-white p-2 text-center shadow-sm sm:p-3">
            <img src={total} alt="" className="h-9 w-9 shrink-0 rounded-md sm:h-10 sm:w-10" />
            <section>
              <p className="text-lg font-bold text-gray-800 sm:text-2xl">
                {attendanceData &&
                  attendanceData?.date_range_summary?.total_present +
                    attendanceData?.date_range_summary?.total_absent}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Total Classes
              </p>
            </section>
          </div>
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-lg bg-white p-2 text-center shadow-sm sm:p-3">
            <img src={present} alt="" className="h-9 w-9 shrink-0 rounded-md sm:h-10 sm:w-10" />
            <section>
              <p className="text-lg font-bold text-[#155098] sm:text-2xl">
                {attendanceData?.date_range_summary?.total_present}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Present
              </p>
            </section>
          </div>
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-lg bg-white p-2 text-center shadow-sm sm:p-3">
            <img src={absent} alt="" className="h-9 w-9 shrink-0 rounded-md sm:h-10 sm:w-10" />
            <section>
              <p className="text-lg font-bold text-red-600 sm:text-2xl">
                {attendanceData?.date_range_summary?.total_absent}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Absent
              </p>
            </section>
          </div>
          <div className="flex min-w-0 items-center justify-center gap-2 rounded-lg bg-white p-2 text-center shadow-sm sm:p-3">
            <img src={late} alt="" className="h-9 w-9 shrink-0 rounded-md sm:h-10 sm:w-10" />
            <section>
              <p className="text-lg font-bold text-yellow-600 sm:text-2xl">
                {attendanceData?.date_range_summary?.total_late}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Late
              </p>
            </section>
          </div>
          <div className="col-span-2 flex min-w-0 items-center justify-center gap-2 rounded-lg bg-white p-2 text-center shadow-sm md:col-span-1 sm:p-3">
            <img src={attendace} alt="" className="h-9 w-9 shrink-0 rounded-md sm:h-10 sm:w-10" />
            <section>
              <p className="text-lg font-bold text-[#7f36c8] sm:text-2xl">
                {attendanceData?.date_range_summary?.attendance_avg || 0}%
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wide">
                Attendance
              </p>
            </section>
          </div>
        </div>
        {/* <AttendanceCards /> */}
        {/* Attendance Records Table */}
        {attendanceData && (
          <AttendanceDetails
            attendanceData={attendanceData}
            loader={isLoading}
          />
        )}
      </div>

      {/* Attendance Details Drawer */}
      {/* {selectedDate && (
        <AttendanceDetailsDrawer
          isOpen={isDrawerOpen}
          onClose={handleCloseDrawer}
          date={selectedDate}
          studentName={student.name}
          attendanceRecord={{
            ...getAttendanceRecordForDate(selectedDate),
            subjectWiseAttendance: getAttendanceRecordForDate(selectedDate)
              .subjectWiseAttendance || [
              {
                subject: "Mathematics",
                status: "present",
                time: "08:30 AM - 09:30 AM",
              },
              {
                subject: "Physics",
                status: "present",
                time: "09:30 AM - 10:30 AM",
              },
              {
                subject: "Chemistry",
                status: "late",
                time: "10:45 AM - 11:45 AM",
              },
              {
                subject: "English",
                status: "present",
                time: "11:45 AM - 12:45 PM",
              },
              {
                subject: "Computer Science",
                status: "present",
                time: "01:30 PM - 02:30 PM",
              },
            ],
            notes: `Additional notes for ${formatDate(selectedDate)}. The student showed good participation in class activities.`,
          }}
        />
      )} */}
    </>
  );
};

export default StudentAttendanceOverview;
