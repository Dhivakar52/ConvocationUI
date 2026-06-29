/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
// import { useLocation } from "react-router-dom";
import moment from "moment";
import Loader from "../components/Loader/Loader";
// import DataNotFound from "../components/view/DataNotFound";
import {
  DatePicker,
  Dropdown,
  type DatePickerProps,
  type MenuProps,
} from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { DownOutlined } from "@ant-design/icons";
import { Calendar1Icon, Clock } from "lucide-react";
import { COLOR } from "../utils/colors";
import total from "../assets/image_icons/total.png";
import absent from "../assets/image_icons/absent.png";
import present from "../assets/image_icons/present.png";
import late from "../assets/image_icons/late.png";
import PeopleIcon from "../assets/icons/PeopleIcon";
import type { FacultyAttendanceResponse } from "../constants/FacultyAttendanceType";
import AttendanceTable from "../components/view/AttendanceTable";

type Student = {
  name: string;
  rollNo: string;
  status: "Present" | "Late" | "Absent";
  checkIn: string;
  checkOut: string;
  duration: string;
};

type OverallSummary = {
  total_students: number;
  total_present: number;
  total_absent: number;
  total_late: number;
  total_spent_duration: string;
  class_avg: number;
};

type StudentDATA = {
  total_students_count: number;
  no_of_students: number;
  student_name: string;
  first_check_in: string | null;
  last_check_out: string | null;
  status: "Present" | "Absent" | "Late";
  period_duration: string;
  early_checkin: string | null;
  late_checkin: string | null;
  early_checkout: string | null;
  late_checkout: string | null;
  spent_duration: string | null;
  spent_avg: number;
  month_avg: number;
  overall_avg: number;
};

type StudentDetail = {
  total_count: number;
  period_sec_id: number;
  period_name: string;
  course_name: string;
  professor: string;
  section_name: string;
  semester_code: string;
  block_name: string;
  floor_no: number;
  room_no: string;
  start_time: string;
  end_time: string;
  students: StudentDATA[];
};

type AttendanceResponse = {
  overall_summary: OverallSummary;
  student_details: StudentDetail[];
};
export type PeriodSchedule = {
  emp_id: number;
  first_name: string;
  course_id: number;
  course_name: string;
  semester_id: number;
  semester_code: string;
  section_id: number;
  section_name: string;
  period_id: number;
  period_name: string;
  day_name: string;
  dayconfig_id: number;
  block_id: number;
  block_name: string;
  floor_id: number;
  floor_no: number;
  room_id: number;
  room_no: string;
};
const getStatusStyle = (status: Student["status"]) => {
  switch (status) {
    case "Present":
      return "bg-green-100 text-green-600";
    case "Late":
      return "bg-yellow-100 text-yellow-600";
    case "Absent":
      return "bg-red-100 text-red-500";
    default:
      return "";
  }
};

// const courseId = [{ value: "151" }, { value: "171" }, { value: "181" }];
// const semesterId = [{ value: "1" }, { value: "2" }, { value: "3" }];
// const sectionId = [{ value: "6" }, { value: "8" }, { value: "3" }];
const DataStructureScreen: React.FC<{
  title?: string;
  AtType?: "weekly" | "class";
  AttendaceData?: FacultyAttendanceResponse;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  dateRange?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onDateRangeChange?: (e: any[] | null) => void;
  currentWeekStart?: any;
  currentWeekEnd?: any;
}> = ({
  title,
  AtType = "class",
  onDateRangeChange,
  AttendaceData,
  dateRange,
  currentWeekStart,
  currentWeekEnd,
}) => {
  console.log(AttendaceData);
  const { token, emp_id } = useSelector((state: RootState) => state.authSlice);
  const [studentAttendance, setStudentAttendance] =
    useState<AttendanceResponse>();
  // const location = useLocation();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [date, setDate] = useState<string | null>(
    moment().format("DD-MM-YYYY"),
  );
  const [day, setday] = useState<string | null>(moment().format("dddd"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [courseID, setCourseID] = useState<any>("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [semesterID, setSemesterID] = useState<any>("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sectionID, setSectionID] = useState<any>("");
  const client = new ApiClient();
  const { RangePicker } = DatePicker;

  const [courseOptions, setCourseOption] = useState<
    {
      course: string;
      course_id: number;
    }[]
  >([]);
  const [sectionOptions, setSectionOption] = useState<
    {
      section: string;
      sectionId: number;
    }[]
  >([]);
  const [semesterOptions, setSemesterOption] = useState<
    {
      semester: string;
      semesterId: number;
    }[]
  >([]);

  const [api_data, setApiData] = useState<{
    course_id: number;
    semester_id: number;
    section_id: number;
  }>({ course_id: 0, section_id: 0, semester_id: 0 });
  // const [getAllMasters, setAllMasters] = useState([]);
  // const slotData = location.state?.slot;

  const onChange: DatePickerProps<Dayjs, false>["onChange"] = (
    date,
    dateString,
  ) => {
    const date_form_seleted = date?.format("dddd");
    setday(date_form_seleted ?? "");
    setDate(dateString);
  };

  const getAllMasterData = async () => {
    const formated_date = moment(date, "DD-MM-YYYY").format("YYYY-MM-DD");
    const valid_date = moment(formated_date).isValid()
      ? formated_date
      : moment().format("YYYY-MM-DD");
    const params = new URLSearchParams({
      p_emp_id: String(emp_id),
      p_from_date: valid_date,
    });

    if (api_data?.course_id) {
      params.append("p_course_id", String(api_data.course_id));
    }

    if (api_data?.semester_id) {
      params.append("p_semester_id", String(api_data.semester_id));
    }

    if (api_data?.section_id) {
      params.append("p_section_id", String(api_data.section_id));
    }

    const url = `coursesembystaff?${params.toString()}`;

    try {
      const response = await client.getMethod(url, token);
      const course = response?.map((mar: PeriodSchedule) => ({
        course: mar?.course_name,
        course_id: mar?.course_id,
      }));
      const semester = response?.map((mar: PeriodSchedule) => ({
        semester: mar?.semester_code,
        semesterId: mar?.semester_id,
      }));
      const section = response?.map((mar: PeriodSchedule) => ({
        section: mar?.section_name,
        sectionId: mar?.section_id,
      }));
      setSectionOption(section);
      setSemesterOption(semester);
      setCourseOption(course);
    } catch (error) {
      console.log(error);
    }
  };
  const get_data = async () => {
    // setLoading(true);
    const formated_date = moment(date, "DD-MM-YYYY").format("YYYY-MM-DD");
    const valid_date = moment(formated_date).isValid()
      ? formated_date
      : moment().format("YYYY-MM-DD");
    try {
      const params = new URLSearchParams({
        ProfessorId: String(emp_id),
        Date: valid_date,
      });

      if (api_data?.course_id) {
        params.append("CourseId", String(api_data.course_id));
      }

      if (api_data?.semester_id) {
        params.append("SemesterId", String(api_data.semester_id));
      }

      if (api_data?.section_id) {
        params.append("SecId", String(api_data.section_id));
      }

      const url = `classwisestudentattendance?${params.toString()}`;
      console.log(url);
      const response = await client.getMethod(
        // `classwisestudentattendance?ProfessorId=${student_id}&Date=${valid_date}&CourseId=${Number(api_data?.course_id)}&SemesterId=${Number(api_data?.semester_id)}&SecId=${Number(api_data?.section_id)}`,
        url,
        token,
      );
      setStudentAttendance(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    get_data();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semesterID, courseID, sectionID, date]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getAllMasterData();
  }, [semesterID, courseID, sectionID, date]);

  const summary = studentAttendance?.overall_summary;
  const student = studentAttendance?.student_details?.at(0);
  const weeklySummary = AttendaceData?.date_range_summary;
  const weeklyRangeLabel =
    dateRange?.length === 2
      ? `${moment(dateRange[0]).format("DD/MM/YYYY")} - ${moment(dateRange[1]).format("DD/MM/YYYY")}`
      : currentWeekStart && currentWeekEnd
        ? `${moment(currentWeekStart.toDate()).format("DD/MM/YYYY")} - ${moment(currentWeekEnd.toDate()).format("DD/MM/YYYY")}`
        : "";

  if (loading) return <Loader />;
  // if (
  //   student?.students?.length == 0 ||
  //   student?.students === undefined ||
  //   student?.students === null
  // )
  //   return <DataNotFound />;
  // const items: MenuProps["items"] = [
  //   {
  //     label: "1st menu item",
  //     key: "1",
  //   },
  //   {
  //     label: "2nd menu item",
  //     key: "2",
  //   },
  //   {
  //     label: "3rd menu item",
  //     key: "3",
  //   },
  // ];

  const courseItems: MenuProps["items"] = courseOptions?.map((ma) => ({
    label: ma?.course,
    key: ma?.course_id,
  }));
  const semesterItems: MenuProps["items"] = semesterOptions?.map((ma) => ({
    label: ma?.semester,
    key: ma?.semesterId,
  }));
  const sectionItems: MenuProps["items"] = sectionOptions?.map((ma) => ({
    label: ma?.section,
    key: ma?.sectionId,
  }));
  const onCourseClick: MenuProps["onClick"] = ({ key }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selected: any = courseItems?.find((item) => item?.key == key);
    setCourseID(selected?.label);
    setApiData((prv) => ({ ...prv, course_id: selected?.key }));
  };
  const onSemesterClick: MenuProps["onClick"] = ({ key }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selected: any = semesterItems?.find((item) => item?.key == key);
    setSemesterID(selected?.label);
    setApiData((prv) => ({ ...prv, semester_id: selected?.key }));
  };
  const onSectionClick: MenuProps["onClick"] = ({ key }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selected: any = sectionItems?.find((item) => item?.key == key);
    setSectionID(selected?.label);
    setApiData((prv) => ({ ...prv, section_id: selected?.key }));
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 ">
        <div>
          <h1 className="text-[17px] text-gray-600 font-semibold">
            {AtType === "weekly" ? title : "Class Attendance"}{" "}
            <span className="text-[14px] text-gray-500">
              {courseID?.length > 0 ? "-" + " " + courseID : ""}
            </span>
          </h1>
          <div className="text-sm text-gray-500 flex gap-2 mt-1">
            {AtType === "class" ? (
              <span className="flex gap-1">
                <Calendar1Icon size={18} /> {date}, {day}
              </span>
            ) : (
              <span className="flex gap-1">
                <Calendar1Icon size={18} /> {weeklyRangeLabel}
              </span>
            )}
            <span className="flex gap-1 items-center">
              <Clock size={18} color={COLOR?.textGray} />
              {student?.start_time?.slice(0, 5) ?? "00:00"} -{" "}
              {student?.end_time?.slice(0, 5) ?? "00:00"}
            </span>
            {/* <span>
              Building {student?.block_name ?? "-"}, Room{" "}
              {student?.room_no ?? "-"}
            </span> */}
          </div>
        </div>
        {AtType === "class" ? (
          <section className="grid grid-cols-4 gap-3 w-[55%]">
            {/* Course Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">
                Course<span className="text-red-600 text-[15px]">*</span>
              </label>

              <Dropdown
                menu={{ items: courseItems, onClick: onCourseClick }}
                trigger={["click"]}
              >
                <div className="h-[30px] border border-[#d9d9d9] rounded-md bg-white px-3 flex items-center justify-between cursor-pointer hover:border-[#4096ff] transition-all">
                  <span className="text-sm text-gray-700 truncate">
                    {courseID || "Select Course"}
                  </span>

                  <DownOutlined className="text-gray-400 text-xs" />
                </div>
              </Dropdown>
            </div>

            {/* Semester Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">
                Semester<span className="text-red-600 text-[15px]"></span>
              </label>

              <Dropdown
                menu={{ items: semesterItems, onClick: onSemesterClick }}
                trigger={["click"]}
              >
                <div className="h-[30px] border border-[#d9d9d9] rounded-md bg-white px-3 flex items-center justify-between cursor-pointer hover:border-[#4096ff] transition-all">
                  <span className="text-sm text-gray-700 truncate">
                    {semesterID || "Select Semester"}
                  </span>

                  <DownOutlined className="text-gray-400 text-xs" />
                </div>
              </Dropdown>
            </div>

            {/* Section Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">
                Section<span className="text-red-600 text-[15px]"></span>
              </label>

              <Dropdown
                menu={{ items: sectionItems, onClick: onSectionClick }}
                trigger={["click"]}
              >
                <div className="h-[30px] border border-[#d9d9d9] rounded-md bg-white px-3 flex items-center justify-between cursor-pointer hover:border-[#4096ff] transition-all">
                  <span className="text-sm text-gray-700 truncate">
                    {sectionID || "Select Section"}
                  </span>

                  <DownOutlined className="text-gray-400 text-xs" />
                </div>
              </Dropdown>
            </div>

            {/* Date Picker */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500">
                Date<span className="text-red-600 text-[15px]">*</span>
              </label>

              <DatePicker
                onChange={onChange}
                className="h-[30px] w-full"
                defaultValue={dayjs(moment().format("YYYY-MM-DD"))}
                format={"DD-MM-YYYY"}
                needConfirm
              />
            </div>
          </section>
        ) : (
          <RangePicker
            defaultValue={[currentWeekStart, currentWeekEnd]}
            onChange={(e) => onDateRangeChange && onDateRangeChange(e)}
          />
        )}
        {/* <button
          style={{ display: "none" }}
          className="px-4 py-2  bg-gray-200 rounded-md"
        >
          Back
        </button> */}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-4 mb-4">
        <div className="bg-white p-2 rounded-lg shadow flex justify-center gap-4 items-center">
          <img src={total} className="h-11 w-11 rounded-md p-1 bg-green-50" />
          <section>
            <p className="text-green-600 text-xl font-bold text-center">
              {AtType === "class"
                ? (summary?.total_students ?? "0")
                : (weeklySummary?.total_periods ?? "0")}
            </p>
            <p className="text-gray-500 text-sm">
              {AtType === "class" ? "Total Student" : "Total Periods"}
            </p>
          </section>
        </div>
        <div className="bg-white p-2 rounded-lg shadow flex justify-center gap-4 items-center">
          <img src={present} className="h-11 w-11 rounded-md p-1 bg-blue-50" />
          <section>
            <p className="text-blue-600 text-xl font-bold text-center ">
              {AtType === "class"
                ? (summary?.total_present ?? "0")
                : (weeklySummary?.total_present ?? "0")}
            </p>
            <p className="text-gray-500 text-sm">Present</p>
          </section>
        </div>
        <div className="bg-white p-2 rounded-lg shadow  flex justify-center gap-4 items-center">
          <img src={late} className="h-11 w-11 rounded-md p-1 bg-orange-100" />
          <section>
            <p className="text-yellow-600 text-xl font-bold text-center">
              {AtType === "class"
                ? (summary?.total_late ?? "0")
                : (weeklySummary?.total_late ?? "0")}
            </p>
            <p className="text-gray-500 text-sm">Late</p>
          </section>
        </div>
        <div className="bg-white p-2 rounded-lg shadow  flex justify-center gap-4 items-center">
          <img src={absent} className="h-11 w-11 rounded-md p-1 bg-red-50" />
          <section>
            <p className="text-red-500 text-xl font-bold text-center ">
              {AtType === "class"
                ? (summary?.total_absent ?? "0")
                : (weeklySummary?.total_absent ?? "0")}
            </p>
            <p className="text-gray-500 text-sm">Absent</p>
          </section>
        </div>
      </div>

      {/* Table */}
      {AtType === "class" ? (
        <div className="bg-white rounded-lg shadow">
          <div className="flex justify-between items-center p-4 ">
            <h6 className="font-medium flex items-end gap-1 text-[15px]">
              <span className="mb-1">
                <PeopleIcon />
              </span>
              Attendance
            </h6>

            <section className="flex justify-center items-center gap-2">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder="Search Student..."
                className="h-[30px] focus:outline-none border border-gray-300 px-3 py-2 rounded-md text-sm"
              />
              {/* <div className="border h-[30px] flex items-center justify-center border-green-500  bg-green-50 text-[14px] px-3 py-2 rounded-md ">
                <span>IN - 09:00 AM</span>
              </div>
              <div className="border h-[30px] flex items-center justify-center border-orange-500 bg-orange-50  text-[14px] px-3 py-2 rounded-md ">
                <span>OUT - 10:00 AM</span>
              </div> */}
            </section>
          </div>

          <table className="w-full text-left mb-20">
            <thead className="bg-gray-100 text-gray-600 text-sm">
              <tr>
                <th className="p-3">Student</th>
                <th className="p-3">Status</th>
                <th className="p-3">Check-In</th>
                <th className="p-3">Check-Out</th>
                <th className="p-3">Duration</th>
              </tr>
            </thead>
            <tbody>
              {student ? (
                student?.students
                  ?.filter((st) =>
                    st.student_name
                      ?.toLocaleLowerCase()
                      .includes(search?.toLocaleLowerCase()),
                  )
                  ?.map((s, i) => (
                    <tr key={i} className="border-t border-gray-300 text-sm">
                      <td className="p-3">{s.student_name?.toUpperCase()}</td>
                      <td className="p-3">
                        <span
                          className={`px-3 py-1 rounded-md text-xs font-medium ${getStatusStyle(s.status)}`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="p-3">
                        {s.first_check_in?.slice(0, 5) ?? "-"}
                      </td>
                      <td className="p-3">
                        {s.last_check_out?.slice(0, 5) ?? "-"}
                      </td>
                      <td className="p-3">{s.spent_duration ?? "-"}</td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td></td>
                  <td></td>
                  <td>
                    <h6 className="text-center  w-full my-2 text-[14px] text-gray-500">
                      No data Found !
                    </h6>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <AttendanceTable data={AttendaceData?.per_date ?? []} />
      )}
    </div>
  );
};

export default DataStructureScreen;
