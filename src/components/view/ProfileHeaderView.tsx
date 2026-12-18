import { Popover } from "antd";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import { resetUser } from "../../redux/userSlice";
import { LogoutIcon } from "../../assets/icons";
import { useNavigate } from "react-router-dom";
import {
  getStudentDetailRecord,
  getStudentImageSource,
} from "../../utils/studentDetail";
type T_PROFILE = {
  userName?: string;
  email?: string;
  photo?: string;
  isSideBarOpen?: boolean;
};

const ProfileHeaderView: React.FC<T_PROFILE> = ({
  userName,
  email,
  photo,
  isSideBarOpen,
}) => {
  const {
    student_id,
    emp_id,
    department_name,
    first_name,
    prof_photo_path,
    inst_name,
    userType,
    student_Detail,
    studentDetailWithCredentialResponse,
  } = useSelector((state: RootState) => state?.authSlice);
  const endpointStudent = getStudentDetailRecord(
    studentDetailWithCredentialResponse,
  );
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const text_avatar_view = (name?: string) => {
    const firstLetter = name && name[0]?.toUpperCase();

    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[50%] bg-amber-400 font-semibold text-white">
        {firstLetter}
      </span>
    );
  };
  const avatar_view = (imageSource?: string) => {
    return (
      <img
        src={imageSource}
        alt="Profile"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[50%] bg-amber-400 object-cover"
      />
    );
  };
  function StudentCard() {
    const student = {
      name: userName ?? first_name,
      rollNo:
        (userType === "faculty" && emp_id) ||
        endpointStudent?.student_ref_id ||
        endpointStudent?.enrollment_no ||
        endpointStudent?.student_digital_id ||
        endpointStudent?.student_id?.toString() ||
        student_Detail?.student_id ||
        student_id ||
        "-",
      department:
        endpointStudent?.degree ||
        endpointStudent?.program ||
        student_Detail?.degree ||
        department_name ||
        "-",
      year:
        endpointStudent?.academic_year || student_Detail?.academic_year || "-",
      section:
        endpointStudent?.section_name || endpointStudent?.section || "-",
      mobile: endpointStudent?.stud_mobile_no || "-",
      email: email ?? "-",
      mentor:
        endpointStudent?.institution_name ||
        endpointStudent?.institution ||
        endpointStudent?.campus ||
        inst_name ||
        "-",
      attendance: "92%",
      cgpa: "8.7",
    };
    const imageUrl = getStudentImageSource(
      userType === "faculty" ? prof_photo_path : photo,
    );
    return (
      <div className="w-[320px] rounded-xl border border-gray-200 bg-white shadow-sm p-3 text-[12px] text-gray-700">
        <div className="flex items-center gap-3">
          <div className="h-14 w-14 rounded-lg bg-gray-200 flex items-center justify-center text-lg font-semibold text-white">
            {imageUrl && imageUrl?.length > 60 ? (
              <img
                src={imageUrl}
                className="rounded-lg"
                alt="no-image"
              />
            ) : (
              text_avatar_view(userName ?? first_name ?? email)
            )}{" "}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-[12px] font-semibold text-gray-900 truncate">
              {student.name}
            </h2>
            <p className="truncate text-gray-500">{student.department}</p>
            {userType !== "faculty" && (
              <p className="text-gray-500">
                {student.year} • Sec {student.section}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          <div>
            <p className="text-gray-400">{userType === "faculty" ? "Faculty ID" : "Roll No"}</p>
            <p className="font-medium text-gray-800">{student.rollNo}</p>
          </div>

          {/* <div>
            <p className="text-gray-400">CGPA</p>
            <p className="font-medium text-gray-800">{student.cgpa}</p>
          </div> */}

          {/* <div>
            <p className="text-gray-400">Attendance</p>
            <p className="font-medium text-gray-800">{student.attendance}</p>
          </div> */}

          <div>
            <p className="text-gray-400">Institute</p>
            <p className="font-medium text-gray-800">{student.mentor}</p>
          </div>
        </div>

        <div className="mt-3 border-t border-gray-100 pt-2 space-y-1">
          <div className="flex gap-2">
            <span className="text-gray-400 min-w-[46px]">Mobile</span>
            <span className="truncate text-gray-700">{student.mobile}</span>
          </div>

          <div className="flex gap-2">
            <span className="text-gray-400 min-w-[46px]">Email</span>
            <span className="truncate text-gray-700">{student.email}</span>
          </div>
        </div>
        <section
          className="group flex items-center justify-center gap-2 
  px-2 py-1 rounded-xl cursor-pointer
  bg-red-50 border border-red-200
  text-red-700 hover:bg-red-100 hover:text-black
  transition-all duration-200 shadow-sm hover:shadow-md
  w-fit ml-auto"
          onClick={() => {
            dispatch(resetUser());
            navigate("/");
          }}
        >
          <LogoutIcon
            height={"12px"}
            className="transition-transform duration-200 group-hover:scale-110"
          />

          <p className="font-dm-sans text-[12px] font-medium leading-none">
            Logout
          </p>
        </section>
      </div>
    );
  }
  const imageUrl = getStudentImageSource(
    userType === "faculty" ? prof_photo_path : photo,
  );
  const displayName = userName || first_name || email;

  return (
    <Popover placement="bottomLeft" content={StudentCard} trigger="click">
      <div className="flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-0.5">
        {imageUrl && imageUrl?.length > 60
          ? avatar_view(imageUrl)
          : text_avatar_view(userName ?? first_name ?? email)}{" "}
        {isSideBarOpen && (
          <section className="min-w-0 flex-1">
            <h4 className="truncate text-[13px] font-semibold text-white">
              {displayName || "Student"}
            </h4>
            <p className="truncate text-[11px] text-white/65 sm:text-[12px]">
              {email || student_id || "Student profile"}
            </p>
          </section>
        )}
      </div>
    </Popover>
  );
};

export default ProfileHeaderView;
