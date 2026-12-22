import React, { useEffect } from "react";
import { FacultyHeader } from "./FacultyScreen";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { useSearchParams } from "react-router-dom";

type Slot = {
  time: string;
  subject: string;
  location: string;
  students: number;
};

const slots: Slot[] = [
  {
    time: "09:00 - 10:00",
    subject: "Data Structure",
    location: "SRM Lab 102, Building C",
    students: 20,
  },
  {
    time: "10:00 - 11:00",
    subject: "Database Systems",
    location: "SRM Lab 102, Building C",
    students: 20,
  },
  {
    time: "11:00 - 12:00",
    subject: "Web Development",
    location: "SRM Lab 102, Building C",
    students: 20,
  },
  {
    time: "12:00 - 01:00",
    subject: "Machine Learning",
    location: "SRM Lab 102, Building C",
    students: 20,
  },
  {
    time: "01:00 - 02:00",
    subject: "Data Structure",
    location: "SRM Lab 102, Building C",
    students: 20,
  },
  {
    time: "03:00 - 04:00",
    subject: "Data Structure",
    location: "SRM Lab 102, Building C",
    students: 20,
  },
];

const AttendanceScreen: React.FC = () => {
  // const [filter, setFilter] = React.useState<"daily" | "weekly">("daily");
  const { token, emp_id } = useSelector((state: RootState) => state.authSlice);
  const [searchParams] = useSearchParams();
  const selectedProfessorId =
    searchParams.get("professorID") || searchParams.get("professorId") || emp_id;
  const getAttendance = async () => {
    if (!selectedProfessorId || !token) return;

    try {
      const client = new ApiClient();
      const response = await client.getMethod(
        `classwisestudentattendance?ProfessorId=${selectedProfessorId}&Date=2026-04-29&CourseId=54&SemesterId=21&SecId=2`,
        token,
      );
      console.log("Attendance Data:--------", response);
    } catch (error) {
      console.error("Error fetching attendance data:", error);
    }
  };

  useEffect(() => {
    getAttendance();
  }, [selectedProfessorId, token]);
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <FacultyHeader />
      <div className="max-w-6xl mx-auto border border-gray-300 rounded-xl overflow-hidden bg-white">
        {/* Header */}
        <div className="grid grid-cols-[200px_1fr] bg-white border-b border-gray-300">
          <div className="p-4 font-semibold text-gray-600">Time</div>
          <div className="p-4 text-center font-semibold text-gray-700">
            Monday
          </div>
        </div>

        {/* Rows */}
        {slots.map((slot, index) => (
          <div
            key={index}
            className="grid grid-cols-[200px_1fr] border-b border-gray-300 last:border-none"
          >
            {/* Time */}
            <div className="p-4 flex items-center text-gray-600 bg-gray-50">
              {slot.time}
            </div>

            {/* Card */}
            <div className="p-3">
              <div className="bg-blue-50 rounded-lg p-4 flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {slot.subject}
                  </h3>
                  <p className="text-sm text-gray-500">{slot.location}</p>
                </div>

                <span className="bg-green-500 text-white text-sm px-4 py-1 rounded-[4px]">
                  {slot.students} Students
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceScreen;
