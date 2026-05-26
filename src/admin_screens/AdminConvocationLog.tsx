/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import { Divider, Table, type MenuProps, type TableProps } from "antd";
import moment from "moment";
import total from "../assets/image_icons/total.png";
import present from "../assets/image_icons/present.png";
import late from "../assets/image_icons/late.png";

import { ClearOutlined, CloseOutlined } from "@ant-design/icons";
import { useSelector } from "react-redux";
import type {
  ApiResponse,
  ConvocationListProps,
  ConvoLog,
  DataType,
} from "../constants/commonTypes";
import type { RootState } from "../redux/store";
import { ApiClient } from "../utils/api";
import DropdownField from "../components/field/DropdownField";
import { BurgerIcon } from "../assets/icons";
import TableWithHeaderView from "../components/view/TableWithHeaderView";
import SideDrawer from "../components/models/SIdeDrawer";
import VerifiedIcon from "../assets/icons/VerifiedIcon";
import FailedIcon from "../assets/icons/FailedIcon";

// Main Component
const AdminConvocationLog: React.FC<ConvocationListProps> = ({
  className = "",
}) => {
  const { token } = useSelector((state: RootState) => state.authSlice);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  //dropdown
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectSession, setSelectSession] = useState("");
  const [selectStatus, setSelectStatus] = useState("");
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
  const [data, setData] = useState<ConvoLog[]>([]);
  const [convocationData, setConvocationData] = useState<ApiResponse>();

  const client = new ApiClient();
  const onSelectClick = (value: string) => {
    const val = value?.toLowerCase();
    setIsPaid(val);
  };

  const colorGenerator = (status: string) => {
    switch (status?.toLowerCase()) {
      case "success":
        return "bg-green-200 px-2 py-0.5 rounded-md text-xs text-green-800";
      case "failed":
        return "bg-red-200 px-2 py-0.5 rounded-md text-xs text-red-800";
    }
  };

  const reasonColorGenerator = (status: string) => {
    switch (status?.toLowerCase()) {
      case "success":
        return "px-2 py-0.5 rounded-md text-xs text-green-800";
      case "failed":
        return "px-2 py-0.5 rounded-md text-xs text-red-800";
    }
  };
  const columns: TableProps<DataType>["columns"] = [
    // {
    //   title: "Log ID",
    //   dataIndex: "log_id",
    //   render: (text) => <span className="text-sm">{text}</span>,
    // },
    {
      title: "Net ID",
      dataIndex: "net_id",
      render: (text) => <span className="text-sm">{text}</span>,
    },

    {
      title: "Name",
      dataIndex: "name",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    // {
    //   title: "Department",
    //   dataIndex: "department",
    //   render: (text) => <span className="text-sm">{text}</span>,
    // },
    {
      title: "Verification Point",
      dataIndex: "edge",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Verified Time",
      dataIndex: "verified_at",
      render: (text) => <span className="text-sm">{text}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (text) => <span className={colorGenerator(text)}>{text}</span>,
    },
    {
      title: "Reason",
      dataIndex: "reason",
      render: (text, sec) => (
        <span className={reasonColorGenerator(sec?.status as string)}>
          {text}
        </span>
      ),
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

  const status_items: MenuProps["items"] = [
    {
      key: "1",
      label: "yes",
    },
    {
      key: "2",
      label: "no",
    },
  ];
  const items: MenuProps["items"] = [
    {
      key: "1",
      label: "yes",
    },
    {
      key: "2",
      label: "no",
    },
  ];
  const onDepartmentClick = (e: any) => {
    const filter: any = departmentItems?.find((itm) => itm?.key === e?.key);
    setSelectedDepartment(filter?.label);
  };
  const onSessionClick = (e: any) => {
    const filter: any = items?.find((itm) => itm?.key === e?.key);
    setSelectSession(filter?.label);
  };
  const onStatusClick = (e: any) => {
    const filter: any = status_items?.find((itm) => itm?.key === e?.key);
    setSelectStatus(filter?.label);
  };
  const openDrawer = (text: DataType) => {
    setSelectedRow(text);
    setIsDrawerOpen(true);
  };
  const getConvocationData = async () => {
    try {
      setLoading(true);
      const response = await client.getMethod(`authpersonlog/15`, token);
      setConvocationData(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };
  const getDegree = async () => {
    try {
      const response = await client.getMethod("program", token);
      const desired = response?.map((mu: any) => ({
        key: mu?.prog_id?.toString(),
        label: mu?.program,
      }));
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
        const matchesSearch = search
          ? itm?.net_id
              ?.toString()
              ?.toLowerCase()
              ?.includes(search.toLowerCase())
          : true;
        const nameSearch = search
          ? itm?.person_name?.toLowerCase()?.includes(search?.toLowerCase())
          : true;
        return matchesSearch || nameSearch;
      })
      .map((conv: any) => ({
        key: conv?.student_id?.toString() ?? "-",
        name: conv?.person_name ?? "-",
        // department: conv?.degree ?? "-",
        // log_id: conv?.student_id ?? "-",
        net_id: conv?.net_id ?? "-",
        edge: conv?.edge_name?.trim()?.length > 0 ? conv?.edge_name : "-:-",
        verified_at: conv?.verified_time ?? "-:-",
        status: conv?.verified,
        reason: conv?.reason,
        data: conv,
        action: (
          <span className="cursor-pointer">
            <BurgerIcon />
          </span>
        ),
      }))
      ?.filter((itm: any) => {
        const filterAte = selectStatus
          ? itm?.Attended?.toLowerCase()?.includes(selectStatus.toLowerCase())
          : true;

        const filterDep = selectedDepartment
          ? selectedDepartment
              ?.toLowerCase()
              ?.includes(itm?.department.toLowerCase())
          : true;

        return filterAte && filterDep;
      })
      .filter((itm) => {
        if (isPaid?.toLocaleLowerCase() === "clear") {
          return true;
        }
        return itm?.status?.toLowerCase()?.includes(isPaid);
      });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(manipulateData ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [convocationData, isPaid, search, selectStatus, selectedDepartment]);

  return (
    <>
      <div className={`p-4 ${className}`}>
        {/* Header with Convocation Info */}
        <section className="w-full flex flex-wrap mb-4 justify-between items-center">
          <div>
            <h6 className="text-lg font-bold text-gray-800 ">
              Convocation Verification Logs
            </h6>
            {
              <p className="text-gray-600 text-sm">
                Academic Year {moment().format("YYYY/MM")}
              </p>
            }
          </div>

          <section className="flex justify-between items-center gap-2">
            {/* <DropdownField
              items={departmentItems}
              containerStyle="h-[30px] w-[150px] border border-[#d9d9d9] bg-mauve-50 rounded-md  px-3 flex items-center justify-between cursor-pointer bg- transition-all"
              textStyle="text-xs text-gray-700 truncate"
              value={selectedDepartment}
              onClick={onDepartmentClick}
              placeholder="Select Department"
            />
            <DropdownField
              items={[]}
              containerStyle="h-[30px] w-[150px] border border-[#d9d9d9] bg-mauve-50 rounded-md  px-3 flex items-center justify-between cursor-pointer bg- transition-all"
              textStyle="text-xs text-gray-700 truncate"
              value={selectSession}
              onClick={onSessionClick}
              placeholder="edge"
              disabled={true}
            />
            <DropdownField
              items={status_items}
              containerStyle="h-[30px] w-[150px] border border-[#d9d9d9] bg-mauve-50 rounded-md  px-3 flex items-center justify-between cursor-pointer bg- transition-all"
              textStyle="text-xs text-gray-700 truncate"
              value={selectStatus}
              onClick={onStatusClick}
              placeholder="Status"
            />
            {(selectedDepartment?.length > 0 || selectStatus?.length > 0) && (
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
            <img
              src={present}
              className="h-11 w-11 rounded-md p-1 bg-blue-50"
            />
            <section>
              <p className="text-blue-600 text-xl font-bold text-center ">
                {convocationData?.total_records ?? "0"}
              </p>
              <p className="text-gray-500 text-sm">Total Logs</p>
            </section>
          </div>
          <div className="bg-white p-2 rounded-lg shadow flex justify-center gap-4 items-center">
            <p className="bg-green-100 p-2 rounded-md">
              <VerifiedIcon height={22} />
            </p>
            <section>
              <p className="text-green-600 text-xl font-bold text-center">
                {convocationData?.record_count ?? "0"}
              </p>
              <p className="text-gray-500 text-sm">Verified</p>
            </section>
          </div>
          <div className="bg-white p-2 rounded-lg shadow  flex justify-center gap-4 items-center">
            <p className="bg-red-100 p-2 rounded-md">
              <FailedIcon height={22} />
            </p>
            <section>
              <p className="text-red-600 text-xl font-bold text-center">
                {convocationData?.page_no ?? "0"}
              </p>
              <p className="text-red-500 text-sm">Failed</p>
            </section>
          </div>
        </div>

        <TableWithHeaderView
          title={"Verification Log Entries"}
          loading={loading}
          columns={columns}
          data={data}
          search={search}
          setSearch={setSearch}
          popOverOpen={popOverOpen}
          setPopoverOpen={setPopoverOpen}
          onSelectClick={onSelectClick}
          FilterOptions={["success", "failed", "clear"]}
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
                <h6 className="font-semibold">Payload Details</h6>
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
              <section
                className={`${selectedRow?.status === "suceess" ? "text-green-300 bg-green-100 p-1" : "text-red-400 bg-red-100 p-1"} flex items-center gap-2 rounded-md pl-2 text-[14px] mb-3 capitalize`}
              >
                {selectedRow?.status === "suceess" ? (
                  <VerifiedIcon height={20} />
                ) : (
                  <FailedIcon height={20} />
                )}
                <p className="mb-0.5">{selectedRow?.reason}</p>
              </section>
              <h6 className="font-semibold mb-2">Request Info</h6>
              <div className="flex-col bg-blue-50 py-2 px-3 rounded-lg">
                <span className="w-full flex justify-between border-b-1 border-gray-300 py-2">
                  <label>Request ID</label>
                  <p>{selectedRow?.data?.edge_id ?? "--"}</p>
                </span>
                <span className="w-full flex justify-between border-b-1 border-gray-300 py-2">
                  <label>Student ID</label>
                  <p>{selectedRow?.net_id ?? "--"}</p>
                </span>
                <span className="w-full flex justify-between border-b-1 border-gray-300 py-2">
                  <label>Name</label>
                  <p>{selectedRow?.name ?? "--"}</p>
                </span>

                <span className="w-full flex justify-between py-2">
                  <label>Status</label>
                  <p className={colorGenerator(selectedRow?.status as string)}>
                    {selectedRow?.status ?? "--"}
                  </p>
                </span>
              </div>

              <h6 className="font-semibold mt-3 mb-2">Request Info</h6>
              <div className="flex-col bg-blue-50 py-2 px-3 rounded-lg">
                <span className="w-full flex justify-between border-b-1 border-gray-300 py-2">
                  <label>Method</label>
                  <p>QR + Face Recognition</p>
                </span>
                <span className="w-full flex justify-between border-b-1 border-gray-300 py-2">
                  <label>Device ID</label>
                  <p>DEV-001-GATE-A</p>
                </span>
                <span className="w-full flex justify-between  py-2">
                  <label>IP Address</label>
                  <p>192.168.1.45</p>
                </span>
              </div>
            </>
          }
        />
      </div>
    </>
  );
};

export default AdminConvocationLog;
