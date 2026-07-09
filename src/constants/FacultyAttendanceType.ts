type DateRangeSummary = {
  total_periods: number;
  total_present: number;
  total_absent: number;
  total_late: number;
  total_spent_duration: string;
  attendance_avg: number;
};

export type AttendancePerDate = {
  attendance_date: string;
  day_name: string;
  day_total_classes: number;
  day_total_att_percentage: number;
  day_total_present_duration: string;
  periods: AttendancePeriod[];
};

export type AttendancePeriod = {
  period_id: number;
  period: string;
  start_time: string;
  end_time: string;
  course: string;
  section: string;
  room_no: string;
  dept_program: string;
  first_check_in: string | null;
  last_check_out: string | null;
  status: "Present" | "Absent" | "Late";
  spent_duration: string | null;
  course_id: number | string;
  semester_id: number | string;
  section_id: number | string;
};
export type FacultyAttendanceResponse = {
  date_range_summary: DateRangeSummary;
  per_date: AttendancePerDate[];
};
