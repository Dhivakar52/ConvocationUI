/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import TableWithHeaderView from "../components/view/TableWithHeaderView";
import { Divider, type TableProps } from "antd";
import type { DataType } from "../constants/commonTypes";
import { BurgerIcon } from "../assets/icons";
import SideDrawer from "../components/models/SIdeDrawer";
import { CloseOutlined } from "@ant-design/icons";

export interface StudentDataResponse {
  page_no: number;
  record_count: number;
  total_count: number;
  total_pages: number;
  data: StudentData[];
}

interface StudentData {
  total_count: number;
  stud_id: number;
  student_id: number;
  student_name: string;
  student_ref_id: string;
  application_no: string;
  enrollment_no: string;
  academic_year: string;
  campus: string;
  degree: string;
  program: string;
  callback_credential: string | null;
  mdoc_credential: string | null;
}

export interface ManipulatedStudentData {
  id: number;
  name: string;
  department: string;
  action: React.ReactNode;
  email: string;
  phone_number: string;
  data?: StudentData;
}
const AdminStudentInfo = () => {
  const { token } = useSelector((state: RootState) => state?.authSlice);
  const client = new ApiClient();
  const [studentStateData, setStudentData] =
    useState<ManipulatedStudentData[]>();
  const [data, setData] = useState<ManipulatedStudentData[]>([]);
  const [selectedRow, setSelectedRow] = useState<ManipulatedStudentData>();
  const [loader, setLoader] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");

  const openDrawer = (record: any) => {
    setSelectedRow(record);
    setIsDrawerOpen(true);
  };

  const columns: TableProps<DataType>["columns"] = [
    {
      title: "ID",
      dataIndex: "id",
      render: (text) => <span className="text-sm">{text}</span>,
    },

    {
      title: "Name",
      dataIndex: "name",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Email",
      dataIndex: "email",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Phone Number",
      dataIndex: "phone_number",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Department",
      dataIndex: "department",
      render: (text) => <span className="text-sm">{text}</span>,
    },

    {
      title: "Action",
      dataIndex: "action",
      render: (text, record) => (
        <span className="text-sm" onClick={() => openDrawer(record)}>
          {text}
        </span>
      ),
    },
  ];

  const getStudentDetail = async () => {
    try {
      setLoader(true);
      const response: StudentDataResponse = await client.getMethod(
        `studentdetailwithcredential`,
        token,
      );
      const manipulated = response?.data?.map((itm) => ({
        id: itm?.student_id,
        name: itm?.student_name,
        department: itm?.degree,
        data: itm,
        email: "--",
        phone_number: "--",
        action: (
          <span className="cursor-pointer">
            <BurgerIcon />
          </span>
        ),
      }));
      setData(manipulated);
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getStudentDetail();
  }, []);
  useEffect(() => {
    const filterDetail = data?.filter((itm) => {
      if (search?.trim()?.length === 0) return true;
      return (
        itm?.name?.trim()?.toLowerCase().includes(search?.toLowerCase()) ||
        itm?.id?.toString()?.trim()?.toLowerCase().includes(search?.toString())
      );
    });
    setStudentData(filterDetail);
  }, [search, data]);
  return (
    <div className="h-full">
      <section className="w-full h-full">
        <TableWithHeaderView
          title={"Verification Log Entries"}
          loading={loader}
          columns={columns}
          data={studentStateData}
          setSearch={(value) => setSearch(value)}
          popoverDisplay={false}
        />
      </section>
      <SideDrawer
        open={isDrawerOpen}
        setOpen={setIsDrawerOpen}
        selectedData={selectedRow as ManipulatedStudentData}
        header={
          <>
            <div className="w-full flex justify-between items-center">
              <h6 className="font-semibold">Student Info</h6>
              <span
                className="cursor-pointer"
                onClick={() => setIsDrawerOpen(false)}
              >
                <CloseOutlined />
              </span>
            </div>
            <Divider
              size="large"
              styles={{ rail: { border: "1px solid #DADADA" } }}
            />
          </>
        }
        content={
          <>
            <div className="grid grid-cols-[1fr_1fr] gap-4">
              <span>
                <label className="text-xs text-gray-500">Student ID</label>
                <p className="text-sm text-gray-900">
                  {selectedRow?.data?.student_id}
                </p>
              </span>
              <span>
                <label className="text-xs text-gray-500">Name</label>
                <p className="text-sm text-gray-900">
                  {selectedRow?.data?.student_name}
                </p>
              </span>
              <span>
                <label className="text-xs text-gray-500">Department</label>
                <p className="text-sm text-gray-900">
                  {selectedRow?.data?.degree}
                </p>
              </span>

              <span>
                <label className="text-xs text-gray-500">Acadomic Year</label>
                <p className="text-sm text-gray-900 capitalize">
                  {selectedRow?.data?.academic_year}
                </p>
              </span>
              <span>
                <label className="text-xs text-gray-500">
                  Enrollment Number
                </label>
                <p className="text-sm text-gray-900">
                  {selectedRow?.data?.enrollment_no ?? "--"}
                </p>
              </span>
            </div>
          </>
        }
      />
    </div>
  );
};

export default AdminStudentInfo;
