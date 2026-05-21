/* eslint-disable react-hooks/purity */
// AttendanceDetailsDrawer.tsx
import React, { useEffect, useRef, useState } from "react";

interface AttendanceDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  date: string;
  studentName: string;
  attendanceRecord: {
    status: "present" | "absent" | "late" | "holiday";
    checkInTime?: string;
    checkOutTime?: string;
    notes?: string;
    subjectWiseAttendance?: Array<{
      subject: string;
      status: "present" | "absent" | "late";
      time: string;
    }>;
  };
}

const AttendanceDetailsDrawer: React.FC<AttendanceDetailsDrawerProps> = ({
  isOpen,
  onClose,
  date,
  studentName,
  attendanceRecord,
}) => {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle animation states
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
      // Reset animation state after close
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        drawerRef.current &&
        !drawerRef.current.contains(event.target as Node) &&
        isOpen
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Handle escape key press
  useEffect(() => {
    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscapeKey);
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen && !isAnimating) return null;

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "present":
        return "bg-green-100 text-green-800 border-green-200";
      case "absent":
        return "bg-red-100 text-red-800 border-red-200";
      case "late":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "holiday":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: string): string => {
    switch (status) {
      case "present":
        return "✓";
      case "absent":
        return "✗";
      case "late":
        return "⏰";
      case "holiday":
        return "🏖";
      default:
        return "•";
    }
  };

  const getSubjectStatusBadge = (status: string): string => {
    switch (status) {
      case "present":
        return "bg-green-100 text-green-700";
      case "absent":
        return "bg-red-100 text-red-700";
      case "late":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <>
      {/* Backdrop with fade transition */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 ease-in-out z-50 ${
          isOpen ? "opacity-40" : "opacity-0 pointer-events-none"
        }`}
        style={{ backdropFilter: "blur(2px)" }}
      />

      {/* Drawer */}
      <div
        className={`fixed inset-y-0 right-0 max-w-2xl w-full bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        ref={drawerRef}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-white">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">
              Attendance Details
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {formatDate(date)} • {studentName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 focus:outline-none transition-colors duration-200 p-2 hover:bg-gray-100 rounded-full"
            aria-label="Close drawer"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body with smooth scroll */}
        <div
          className="p-6 overflow-y-auto"
          style={{ maxHeight: "calc(100vh - 180px)" }}
        >
          {/* Overall Status */}
          <div className="bg-gradient-to-br from-gray-50 to-white rounded-lg p-5 mb-6 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">
                Overall Status
              </span>
              <span
                className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border shadow-sm ${getStatusColor(attendanceRecord.status)}`}
              >
                <span className="mr-2 text-lg">
                  {getStatusIcon(attendanceRecord.status)}
                </span>
                {attendanceRecord.status.charAt(0).toUpperCase() +
                  attendanceRecord.status.slice(1)}
              </span>
            </div>

            {/* Timings with animation */}
            {(attendanceRecord.checkInTime ||
              attendanceRecord.checkOutTime) && (
              <div className="mt-5 grid grid-cols-2 gap-4">
                {attendanceRecord.checkInTime && (
                  <div className="bg-white p-3 rounded-lg border border-gray-100">
                    <span className="text-xs text-gray-500 block mb-1">
                      Check In Time
                    </span>
                    <span className="text-lg font-semibold text-gray-900 flex items-center">
                      <svg
                        className="w-4 h-4 mr-2 text-green-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {attendanceRecord.checkInTime}
                    </span>
                  </div>
                )}
                {attendanceRecord.checkOutTime && (
                  <div className="bg-white p-3 rounded-lg border border-gray-100">
                    <span className="text-xs text-gray-500 block mb-1">
                      Check Out Time
                    </span>
                    <span className="text-lg font-semibold text-gray-900 flex items-center">
                      <svg
                        className="w-4 h-4 mr-2 text-red-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {attendanceRecord.checkOutTime}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notes Section with animation */}
          {attendanceRecord.notes && (
            <div className="mb-6 animate-fadeIn">
              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <svg
                  className="w-4 h-4 mr-2 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
                Notes
              </h4>
              <p className="text-sm text-gray-600 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                {attendanceRecord.notes}
              </p>
            </div>
          )}

          {/* Subject-wise Attendance with staggered animation */}
          {attendanceRecord.subjectWiseAttendance &&
            attendanceRecord.subjectWiseAttendance.length > 0 && (
              <div className="animate-slideIn">
                <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                  <svg
                    className="w-4 h-4 mr-2 text-purple-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                  Subject-wise Attendance
                </h4>
                <div className="space-y-2">
                  {attendanceRecord.subjectWiseAttendance.map(
                    (subject, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-100 hover:shadow-md transition-all duration-200 hover:border-gray-200"
                        style={{
                          animationDelay: `${index * 50}ms`,
                          animation: "slideIn 0.3s ease-out forwards",
                          opacity: 0,
                          transform: "translateX(20px)",
                        }}
                      >
                        <span className="font-medium text-gray-900">
                          {subject.subject}
                        </span>
                        <div className="flex items-center space-x-4">
                          <span className="text-sm text-gray-500 flex items-center">
                            <svg
                              className="w-3 h-3 mr-1 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {subject.time}
                          </span>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getSubjectStatusBadge(subject.status)}`}
                          >
                            <span className="mr-1">
                              {getStatusIcon(subject.status)}
                            </span>
                            {subject.status}
                          </span>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}

          {/* Additional Info with subtle animation */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-500 block text-xs">Record ID</span>
                <span className="text-gray-900 font-mono text-sm">
                  #{Date.now().toString().slice(-8)}
                </span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="text-gray-500 block text-xs">
                  Last Updated
                </span>
                <span className="text-gray-900 flex items-center">
                  <svg
                    className="w-3 h-3 mr-1 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  {new Date().toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer with action buttons */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t bg-gradient-to-r from-gray-50 to-white rounded-b-lg">
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-md"
            >
              Close
            </button>
            {/* <button
              onClick={() => {
                // Handle edit or other actions
                alert("Edit functionality would go here");
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 border border-transparent rounded-lg hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 hover:shadow-lg flex items-center"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              Edit Record
            </button> */}
          </div>
        </div>
      </div>

      {/* Add animation keyframes to global styles */}
      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out forwards;
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
};

export default AttendanceDetailsDrawer;
