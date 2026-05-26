/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Divider, Table, type TableProps } from "antd";
import DropdownField from "../field/DropdownField";
import TableWithHeaderView from "./TableWithHeaderView";
import total from "../../assets/image_icons/total.png";
import present from "../../assets/image_icons/present.png";
import late from "../../assets/image_icons/late.png";
import SideDrawer from "../models/SIdeDrawer";
import type {
  ConvocationListProps,
  DataType,
} from "../../constants/commonTypes";
import { BurgerIcon } from "../../assets/icons";
import { CloseOutlined } from "@ant-design/icons";
import { ApiClient } from "../../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";

// Main Component
const ConvocationListView: React.FC<ConvocationListProps> = ({
  isLoading = false,
  error = null,
  className = "",
}) => {
  const { token } = useSelector((state: RootState) => state.authSlice);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  //dropdown
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectStatus, _setSelectStatus] = useState("");
  const [selectedRow, setSelectedRow] = useState<DataType>();

  const [departmentItems, setDepartmentItems] = useState<
    {
      key: string;
      label: string;
    }[]
  >();

  const [popOverOpen, setPopoverOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isPaid, setIsPaid] = useState("");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<DataType[]>([]);
  const [convocationData, setConvocationData] = useState<any>([]);

  const client = new ApiClient();
  const onSelectClick = (value: string) => {
    if (value?.toLowerCase() === "attended") {
      setIsPaid("yes");
    } else if (value?.toLowerCase() === "unattended") {
      setIsPaid("no");
    } else {
      setIsPaid("clear");
    }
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
      sorter: {
        compare: (a, b) => a.name.localeCompare(b.name),
        multiple: 1,
      },
    },

    {
      title: "Campus",
      dataIndex: "campus",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Department",
      dataIndex: "department",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Program",
      dataIndex: "program",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Guest Count",
      dataIndex: "guest_count",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Bay No",
      dataIndex: "bay_no",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Seat No",
      dataIndex: "seat",
      render: (text) => <span className="text-sm">{text}</span>,
    },

    {
      title: "Attended",
      dataIndex: "Attended",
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

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading convocation list...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={`bg-red-50 border border-red-200 rounded-lg p-6 ${className}`}
      >
        <div className="text-center">
          <p className="text-red-600 font-semibold">
            Error loading convocation list
          </p>
          <p className="text-red-500 text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  const onDepartmentClick = (e: any) => {
    const filter: any = departmentItems?.find((itm) => itm?.key === e?.key);
    setSelectedDepartment(filter?.label);
  };

  const openDrawer = (text: DataType) => {
    setSelectedRow(text);
    setIsDrawerOpen(true);
  };
  const getConvocationData = async () => {
    try {
      setLoading(true);
      const response = await client.getMethod(
        `studentconvocation?p_user_id=15`,
        token,
      );
      console.log(response);
      setConvocationData(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  const getDegree = async () => {
    try {
      const response = await client.getMethod("campus", token);
      console.log(response);
      const desired = response?.map((mu: any) => ({
        key: mu?.campus_id?.toString(),
        label: mu?.campus_name,
      }));
      desired?.unshift({ key: "0", label: "All" });
      setDepartmentItems(desired);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getConvocationData();
    getDegree();
  }, []);

  useEffect(() => {
    const manipulateData = convocationData?.data
      ?.filter((itm: any) => {
        const findOne = departmentItems?.find(
          (itm) =>
            itm?.label?.toLowerCase() === selectedDepartment?.toLowerCase(),
        );
        if (Number(findOne?.key) === 0) {
          return true;
        }
        const filterdObject = findOne
          ? itm?.campus_id?.toString().includes(findOne?.key?.toString())
          : true;
        return filterdObject;
      })
      ?.map((conv: any) => ({
        key: conv?.student_id?.toString() ?? "-",
        name: conv?.student_name ?? "-",
        department: conv?.degree ?? "-",
        id: conv?.student_id ?? "-",
        seat: conv?.seat_no ?? "-",
        campus: conv?.campus_name ?? "-",
        Attended: conv?.attendance_logs?.length > 0 ? "Yes" : "No",
        guest_count: conv?.guest_count?.toString() ?? "-",
        bay_no: conv?.bay_no?.toString() ?? "-",
        program: conv?.program ?? "-",
        data: conv ?? "-",
        action: (
          <span className="cursor-pointer">
            <BurgerIcon />
          </span>
        ),
      }))
      ?.filter((itm: any) => {
        if (isPaid?.toLowerCase() === "clear" || !isPaid) {
          return true;
        }
        return itm?.Attended?.toLowerCase() === isPaid?.toLowerCase();
      })
      ?.filter((itm: any) => {
        if (!search?.length) return true;

        const searchTerm = search?.trim()?.toLowerCase();

        const fName = itm?.name?.trim()?.toLowerCase()?.includes(searchTerm);

        const fID = itm?.id?.toString()?.toLowerCase()?.includes(searchTerm);

        return fName || fID;
      });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(manipulateData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convocationData, isPaid, search, selectStatus, selectedDepartment]);
  return (
    <>
      <div className={`p-4 ${className}`}>
        {/* Header with Convocation Info */}
        <section className="w-full flex flex-wrap mb-4 justify-between items-center">
          <div>
            <h6 className="text-lg font-bold text-gray-800 ">
              Convocation List
            </h6>
            {
              <p className="text-gray-600 text-sm flex gap-2">
                <span>Venue : {convocationData?.venue_name ?? "-:-"}</span>
                <span>{","}</span>
                <span>Date : {convocationData?.convocation_date ?? "-:-"}</span>
              </p>
            }
          </div>

          <section className="flex justify-between items-center gap-2">
            <DropdownField
              items={departmentItems}
              containerStyle="h-[30px]  border border-[#d9d9d9] bg-mauve-50 rounded-md  px-3 flex items-center justify-between cursor-pointer bg- transition-all"
              textStyle="text-xs text-gray-700 truncate mr-2"
              value={selectedDepartment}
              onClick={onDepartmentClick}
              placeholder="Select Campus"
            />

            {/* {(selectedDepartment?.length > 0 || selectStatus?.length > 0) && (
              <span
                onClick={() => {
                  setSelectedDepartment("");
                  setSelectStatus("");
                }}
                className="text-blue-900 text-sm h-[20px] cursor-pointer"
              >
                clear <ClearOutlined />
              </span>
            )} */}
          </section>
        </section>

        {/* Stats Cards */}
        {/* Stats */}
        <div className="grid grid-cols-[1fr_1fr_1fr] gap-4 mb-4">
          <div className="bg-white p-2 rounded-lg shadow flex justify-center gap-4 items-center">
            <img src={total} className="h-11 w-11 rounded-md p-1 bg-green-50" />
            <section>
              <p className="text-green-600 text-xl font-bold text-center">
                {convocationData?.total_count ?? "0"}
              </p>
              <p className="text-gray-500 text-sm">Total Student</p>
            </section>
          </div>
          <div className="bg-white p-2 rounded-lg shadow flex justify-center gap-4 items-center">
            <img
              src={present}
              className="h-11 w-11 rounded-md p-1 bg-blue-50"
            />
            <section>
              <p className="text-blue-600 text-xl font-bold text-center ">
                {convocationData?.summary?.registered_count ?? "0"}
              </p>
              <p className="text-gray-500 text-sm">Registered</p>
            </section>
          </div>
          <div className="bg-white p-2 rounded-lg shadow  flex justify-center gap-4 items-center">
            <img
              src={late}
              className="h-11 w-11 rounded-md p-1 bg-orange-100"
            />
            <section>
              <p className="text-yellow-600 text-xl font-bold text-center">
                {convocationData?.summary?.present_logs_count ?? "0"}
              </p>
              <p className="text-gray-500 text-sm">Attended</p>
            </section>
          </div>
        </div>

        <TableWithHeaderView
          title="Student List"
          loading={loading}
          columns={columns}
          data={data}
          search={search}
          setSearch={setSearch}
          popOverOpen={popOverOpen}
          setPopoverOpen={setPopoverOpen}
          onSelectClick={onSelectClick}
          FilterOptions={["Attended", "Unattended", "Clear"]}
        />
      </div>
      {/* Student Details Modal */}
      <div style={{ display: "none" }}>
        <SideDrawer
          open={isDrawerOpen}
          setOpen={setIsDrawerOpen}
          selectedData={selectedRow as DataType}
          header={
            <>
              <div className="w-full flex justify-between items-center">
                <h6 className="font-semibold">Student Details</h6>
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
              <div className="grid grid-cols-[1fr_1fr_1fr] gap-4">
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
                  <label className="text-xs text-gray-500">
                    Registration Status
                  </label>
                  <p className="text-sm text-gray-900 capitalize">
                    {selectedRow?.data?.registered}
                  </p>
                </span>
                <span>
                  <label className="text-xs text-gray-500">Fees Status</label>
                  <p className="text-sm text-gray-900">
                    {selectedRow?.data?.paid?.toLowerCase() === "yes"
                      ? "Paid"
                      : "UnPaid"}
                  </p>
                </span>
                <span>
                  <label className="text-xs text-gray-500">Seat Number</label>
                  <p className="text-sm text-gray-900">
                    {selectedRow?.data?.seat_no}
                  </p>
                </span>
              </div>
              <Divider
                size="large"
                styles={{ rail: { border: "1px solid #DADADA" } }}
              />
              <h2 className="mb-2  text-md font-semibold text-blue-800">
                Face Verification
              </h2>
              <p className="text-[12px] my-2">Check-in-History</p>
              <Table
                pagination={false}
                styles={{
                  header: {
                    cell: {
                      border: "1px solid #DADADA",
                      backgroundColor: "#fff",
                      padding: "8px",
                    },
                  },
                  body: {
                    cell: {
                      border: "1px solid #DADADA",
                      backgroundColor: "#fff",
                      padding: "8px",
                      fontSize: "14px",
                    },
                  },
                }}
                columns={[
                  {
                    title: "Time",
                    dataIndex: "time",
                    render: (text) => <span className="text-sm">{text}</span>,
                  },
                  {
                    title: "Gate",
                    dataIndex: "gate",
                    render: (text) => <span className="text-sm">{text}</span>,
                  },
                ]}
                dataSource={selectedRow?.data?.attendance_logs?.map(
                  (at, i) => ({
                    key: i + 1,
                    time: at?.time,
                    gate: at?.edge_name,
                  }),
                )}
              />
            </>
          }
        />
      </div>
    </>
  );
};

export default ConvocationListView;
