/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import { useSearchParams } from "react-router-dom";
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
import total from "../assets/image_icons/total.png";
import absent from "../assets/image_icons/absent.png";
import present from "../assets/image_icons/present.png";
import late from "../assets/image_icons/late.png";
import PeopleIcon from "../assets/icons/PeopleIcon";
import Attendace from "../assets/image_icons/attendace.png";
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

const uniqueBy = <T,>(items: T[], getKey: (item: T) => string | number) => {
  const seen = new Set<string | number>();

  return items.filter((item) => {
    const key = getKey(item);

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
};

const parseClassDate = (dateValue?: string | null) => {
  if (!dateValue) {
    return null;
  }

  const parsedDate = moment(
    dateValue,
    ["YYYY-MM-DD", "YYYY/MM/DD", "DD-MM-YYYY", "DD/MM/YYYY"],
    true,
  );

  return parsedDate.isValid() ? parsedDate : null;
};

const toDisplayDate = (dateValue?: string | null) =>
  parseClassDate(dateValue)?.format("DD-MM-YYYY") ?? null;

const toApiDate = (dateValue?: string | null) =>
  parseClassDate(dateValue)?.format("YYYY-MM-DD") ??
  moment().format("YYYY-MM-DD");

const toNumberOrZero = (value?: string | null) => {
  const numericValue = Number(value);

  return Number.isFinite(numericValue) ? numericValue : 0;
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
}> = ({
  AtType = "class",
  AttendaceData,
}) => {
  console.log(AttendaceData);
  const { token, emp_id } = useSelector((state: RootState) => state.authSlice);
  const [studentAttendance, setStudentAttendance] =
    useState<AttendanceResponse>();
  // const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const routeProfessorId = searchParams.get("ProfessorId");
  const routeDate = searchParams.get("Date");
  const routeCourseId = searchParams.get("CourseId");
  const routeSemesterId = searchParams.get("SemesterId");
  const routeSectionId = searchParams.get("SecId");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [date, setDate] = useState<string | null>(
    toDisplayDate(routeDate) ?? moment().format("DD-MM-YYYY"),
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [courseID, setCourseID] = useState<any>("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [semesterID, setSemesterID] = useState<any>("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [sectionID, setSectionID] = useState<any>("");
  const client = new ApiClient();

  const updateHeaderParam = (key: string, value?: string | null) => {
    const nextParams = new URLSearchParams(searchParams);

    if (value) {
      nextParams.set(key, value);
    } else {
      nextParams.delete(key);
    }

    setSearchParams(nextParams);
  };

  useEffect(() => {
    if (AtType === "class") {
      setSearch(searchParams.get("studentSearch") ?? "");
      if (!searchParams.get("classDate")) {
        updateHeaderParam("classDate", date);
      }
    }
  }, [AtType, searchParams]);

  useEffect(() => {
    if (AtType !== "class") {
      return;
    }

    const queryDate = toDisplayDate(routeDate);

    if (queryDate) {
      setDate(queryDate);
    }

    setApiData((prev) => {
      const nextApiData = {
        course_id: toNumberOrZero(routeCourseId),
        semester_id: toNumberOrZero(routeSemesterId),
        section_id: toNumberOrZero(routeSectionId),
      };

      return nextApiData.course_id === prev.course_id &&
        nextApiData.semester_id === prev.semester_id &&
        nextApiData.section_id === prev.section_id
        ? prev
        : nextApiData;
    });
  }, [AtType, routeCourseId, routeDate, routeSectionId, routeSemesterId]);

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
  }>({
    course_id: toNumberOrZero(routeCourseId),
    section_id: toNumberOrZero(routeSectionId),
    semester_id: toNumberOrZero(routeSemesterId),
  });
  // const [getAllMasters, setAllMasters] = useState([]);
  // const slotData = location.state?.slot;

  const onChange: DatePickerProps<Dayjs, false>["onChange"] = (
    _date,
    dateString,
  ) => {
    setDate(dateString);
    updateHeaderParam("classDate", dateString);
  };

  const getAllMasterData = async () => {
    const valid_date = toApiDate(date);
    const params = new URLSearchParams({
      p_emp_id: String(emp_id),
      p_from_date: valid_date,
    });

    const url = `coursesembystaff?${params.toString()}`;

    try {
      const response = await client.getMethod(url, token);
      const mappedCourses: { course: string; course_id: number }[] =
        response?.map((mar: PeriodSchedule) => ({
          course: mar?.course_name,
          course_id: mar?.course_id,
        })) ?? [];
      const mappedSemesters: { semester: string; semesterId: number }[] =
        response?.map((mar: PeriodSchedule) => ({
          semester: mar?.semester_code,
          semesterId: mar?.semester_id,
        })) ?? [];
      const mappedSections: { section: string; sectionId: number }[] =
        response?.map((mar: PeriodSchedule) => ({
          section: mar?.section_name,
          sectionId: mar?.section_id,
        })) ?? [];
      const course = uniqueBy(
        mappedCourses,
        (item) => item.course_id,
      );
      const semester = uniqueBy(
        mappedSemesters,
        (item) => item.semesterId,
      );
      const section = uniqueBy(
        mappedSections,
        (item) => item.sectionId,
      );
      setSectionOption(section);
      setSemesterOption(semester);
      setCourseOption(course);
    } catch (error) {
      console.log(error);
    }
  };
  const get_data = async () => {
    setLoading(true);
    const valid_date = toApiDate(date);
    try {
      const params = new URLSearchParams({
        ProfessorId: String(routeProfessorId ?? emp_id),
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
  }, [
    api_data.course_id,
    api_data.semester_id,
    api_data.section_id,
    date,
    routeProfessorId,
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getAllMasterData();
  }, [date]);

  const summary = studentAttendance?.overall_summary;
  const student = studentAttendance?.student_details?.at(0);
  const weeklySummary = AttendaceData?.date_range_summary;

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

  useEffect(() => {
    const selectedCourse = courseOptions.find(
      (course) => course.course_id === api_data.course_id,
    );
    const selectedSemester = semesterOptions.find(
      (semester) => semester.semesterId === api_data.semester_id,
    );
    const selectedSection = sectionOptions.find(
      (section) => section.sectionId === api_data.section_id,
    );

    if (selectedCourse) {
      setCourseID(selectedCourse.course);
    }

    if (selectedSemester) {
      setSemesterID(selectedSemester.semester);
    }

    if (selectedSection) {
      setSectionID(selectedSection.section);
    }
  }, [
    api_data.course_id,
    api_data.section_id,
    api_data.semester_id,
    courseOptions,
    sectionOptions,
    semesterOptions,
  ]);

  const onCourseClick: MenuProps["onClick"] = ({ key }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selected: any = courseItems?.find((item) => item?.key == key);
    setCourseID(selected?.label);
    updateHeaderParam("classCourse", String(selected?.label ?? ""));
    setApiData((prv) => ({ ...prv, course_id: Number(selected?.key) }));
  };
  const onSemesterClick: MenuProps["onClick"] = ({ key }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selected: any = semesterItems?.find((item) => item?.key == key);
    setSemesterID(selected?.label);
    updateHeaderParam("classSemester", String(selected?.label ?? ""));
    setApiData((prv) => ({ ...prv, semester_id: Number(selected?.key) }));
  };
  const onSectionClick: MenuProps["onClick"] = ({ key }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const selected: any = sectionItems?.find((item) => item?.key == key);
    setSectionID(selected?.label);
    updateHeaderParam("classSection", String(selected?.label ?? ""));
    setApiData((prv) => ({ ...prv, section_id: Number(selected?.key) }));
  };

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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      {AtType === "class" && (
        <div className="mb-4 flex items-center justify-end">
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
                value={date ? dayjs(date, "DD-MM-YYYY") : undefined}
                format={"DD-MM-YYYY"}
                needConfirm
              />
            </div>
          </section>
          {/* <button
          style={{ display: "none" }}
          className="px-4 py-2  bg-gray-200 rounded-md"
        >
          Back
        </button> */}
        </div>
      )}

      {/* Stats */}
      <div
        className={`grid ${AtType === "class" ? "grid-cols-[1fr_1fr_1fr_1fr_1fr]" : "grid-cols-[1fr_1fr_1fr_1fr]"} gap-4 mb-4`}
      >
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
        {AtType === "class" && (
          <div className="bg-white p-2 rounded-lg shadow  flex justify-center gap-4 items-center">
            <img
              src={Attendace}
              className="h-11 w-11 rounded-md p-1 bg-purple-100"
            />
            <section>
              <p className="text-purple-500 text-xl font-bold text-center ">
                {summary?.class_avg ?? 0 + "%"}
              </p>
              <p className="text-gray-500 text-sm">Attendance</p>
            </section>
          </div>
        )}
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
