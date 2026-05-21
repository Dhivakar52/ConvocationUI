import { useEffect, useState } from "react";
import StudentAttendanceOverview from "../components/view/StudentAttendanceOverView";
import PageHeaderView from "../components/view/PageHeaderView";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import type { AttendanceResponse } from "../constants/commonTypes";
import moment from "moment";

// Sample data
const sampleStudent = {
  id: "1",
  name: "John Doe",
  rollNumber: "2024001",
  class: "10",
  section: "A",
};

// Update the sampleAttendanceRecords in StudentAttendanceOverViewScreen.tsx
const sampleAttendanceRecords = [
  {
    date: "2024-01-15",
    status: "present" as const,
    checkInTime: "08:30 AM",
    checkOutTime: "03:30 PM",
    subjectWiseAttendance: [
      {
        subject: "Mathematics",
        status: "present" as const,
        time: "08:30 AM - 09:30 AM",
      },
      {
        subject: "Physics",
        status: "present" as const,
        time: "09:30 AM - 10:30 AM",
      },
      {
        subject: "Chemistry",
        status: "present" as const,
        time: "10:45 AM - 11:45 AM",
      },
      {
        subject: "English",
        status: "present" as const,
        time: "11:45 AM - 12:45 PM",
      },
      {
        subject: "Computer Science",
        status: "present" as const,
        time: "01:30 PM - 02:30 PM",
      },
    ],
  },
  {
    date: "2024-01-14",
    status: "present" as const,
    checkInTime: "08:45 AM",
    checkOutTime: "03:30 PM",
    subjectWiseAttendance: [
      {
        subject: "Mathematics",
        status: "present" as const,
        time: "08:30 AM - 09:30 AM",
      },
      {
        subject: "Physics",
        status: "present" as const,
        time: "09:30 AM - 10:30 AM",
      },
      {
        subject: "Chemistry",
        status: "late" as const,
        time: "10:45 AM - 11:45 AM",
      },
      {
        subject: "English",
        status: "present" as const,
        time: "11:45 AM - 12:45 PM",
      },
      {
        subject: "Computer Science",
        status: "present" as const,
        time: "01:30 PM - 02:30 PM",
      },
    ],
  },
  {
    date: "2024-01-13",
    status: "late" as const,
    checkInTime: "09:15 AM",
    checkOutTime: "03:30 PM",
    subjectWiseAttendance: [
      {
        subject: "Mathematics",
        status: "late" as const,
        time: "08:30 AM - 09:30 AM",
      },
      {
        subject: "Physics",
        status: "late" as const,
        time: "09:30 AM - 10:30 AM",
      },
      {
        subject: "Chemistry",
        status: "present" as const,
        time: "10:45 AM - 11:45 AM",
      },
      {
        subject: "English",
        status: "present" as const,
        time: "11:45 AM - 12:45 PM",
      },
      {
        subject: "Computer Science",
        status: "present" as const,
        time: "01:30 PM - 02:30 PM",
      },
    ],
  },
  {
    date: "2024-01-12",
    status: "absent" as const,
    subjectWiseAttendance: [
      {
        subject: "Mathematics",
        status: "absent" as const,
        time: "08:30 AM - 09:30 AM",
      },
      {
        subject: "Physics",
        status: "absent" as const,
        time: "09:30 AM - 10:30 AM",
      },
      {
        subject: "Chemistry",
        status: "absent" as const,
        time: "10:45 AM - 11:45 AM",
      },
      {
        subject: "English",
        status: "absent" as const,
        time: "11:45 AM - 12:45 PM",
      },
      {
        subject: "Computer Science",
        status: "absent" as const,
        time: "01:30 PM - 02:30 PM",
      },
    ],
  },
  {
    date: "2024-01-11",
    status: "holiday" as const,
  },
  {
    date: "2024-01-10",
    status: "present" as const,
    checkInTime: "08:20 AM",
    checkOutTime: "03:30 PM",
    subjectWiseAttendance: [
      {
        subject: "Mathematics",
        status: "present" as const,
        time: "08:30 AM - 09:30 AM",
      },
      {
        subject: "Physics",
        status: "present" as const,
        time: "09:30 AM - 10:30 AM",
      },
      {
        subject: "Chemistry",
        status: "present" as const,
        time: "10:45 AM - 11:45 AM",
      },
      {
        subject: "English",
        status: "present" as const,
        time: "11:45 AM - 12:45 PM",
      },
      {
        subject: "Computer Science",
        status: "present" as const,
        time: "01:30 PM - 02:30 PM",
      },
    ],
  },
];

const sampleSummary = {
  totalDays: 20,
  presentDays: 15,
  absentDays: 3,
  lateDays: 2,
  attendancePercentage: 85,
};

const StudentAttendanceOverViewScreen = () => {
  const { token, student_id } = useSelector(
    (state: RootState) => state.authSlice,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [attendanceData, setAttendanceData] =
    useState<AttendanceResponse | null>(null);

  const handleDateSelect = (date: string) => {
    // Handle date selection - e.g., show detailed view
    alert(`Viewing details for ${date}`);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setError(null);

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      // In real app, you would fetch new data here
    }, 1500);
  };

  const fetchAttendance = async (date?: string) => {
    setIsLoading(true);
    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `studentattendancesummary?studentID=${student_id}&p_from_date=${date}&p_to_date=${date}`,
        token,
      );

      console.log(response);
      setAttendanceData(response);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-empty
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };
  // const OverallTag = () => {
  //   return (
  //     <div className="bg-[#FFF8EF] p-4 rounded-md  border border-[#99600E33] mb-6 flex justify-left items-center gap-5">
  //       <div className="flex items-center justify-center h-8 w-8 rounded-full bg-[#99600E] mb-2">
  //         <span className="text-white text-lg">!</span>
  //       </div>
  //       <div>
  //         <h2 className="text-lg  text-gray-800">
  //           Overall attendance is at 68% - well below the required 75%
  //         </h2>
  //         <p className="text-md font-thin text-gray-600">
  //           You need to attend at least 9 more consecutive classes without
  //           absence to recover above the threshold. Your coordinator has been
  //           notified.
  //         </p>
  //       </div>
  //     </div>
  //   );
  // };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAttendance(moment().format("YYYY-MM-DD"));
  }, []);

  return (
    <div className="max-h-fit min-h-fit bg-gray-100 p-8 ">
      <div className="max-w-7xl mx-auto">
        <PageHeaderView
          title="Day Attendance"
          description=""
          onChange={(date) => {
            fetchAttendance(date);
          }}
        />
        {/* overall tag */}
        {/* <OverallTag /> */}

        <StudentAttendanceOverview
          attendanceData={attendanceData}
          student={sampleStudent}
          attendanceRecords={sampleAttendanceRecords}
          summary={sampleSummary}
          onDateSelect={handleDateSelect}
          onRefresh={handleRefresh}
          isLoading={isLoading}
          error={error}
          className="mb-8 h-[80%]"
        />
      </div>
    </div>
  );
};

export default StudentAttendanceOverViewScreen;
