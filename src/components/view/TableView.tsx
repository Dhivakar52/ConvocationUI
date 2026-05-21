/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { BurgerIcon, FilterIcon, MagnifyIcon } from "../../assets/icons";
import InputField from "../field/InputField";
import { Styles } from "../../utils/styles";
import ButtonField from "../field/ButtonField";
import { render_page_title } from "../../utils/helpers";
import { useLocation } from "react-router-dom";
import ModalView from "./ModelView";
import SecretComponent from "./SecretComponent";

// Type definitions
export interface TableHeader {
  key: string;
  label: string;
  render?: (value: any, row?: TableRow) => React.ReactNode;
}

export interface TableRow {
  id: string | number;
  [key: string]: any;
}

export interface DynamicTableProps {
  data: TableRow[];
  headers?: TableHeader[];
  striped?: boolean;
  hoverable?: boolean;
  onRowClick?: (row: TableRow) => void;
  emptyMessage?: string;
  itemsPerPage?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  showPagination?: boolean;
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const DynamicTable: React.FC<DynamicTableProps> = ({
  data,
  headers,
  hoverable = true,
  onRowClick,
  emptyMessage = "No data available",
  itemsPerPage = 10,
  currentPage = 1,
  onPageChange,
  showPagination = true,
}) => {
  // Default headers if not provided
  const defaultHeaders: TableHeader[] = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "status", label: "Status" },
    { key: "view", label: "View" },
  ];

  const tableHeaders = headers || defaultHeaders;

  // Pagination calculations
  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = data.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    if (onPageChange && page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        {/* Table Header */}
        <thead className="bg-[#D5EAFF]">
          <tr>
            {tableHeaders.map((header) => (
              <th
                key={header.key}
                className="text-left px-6 py-3 text-[14px] font-semibold text-gray-500"
              >
                {header.label}
              </th>
            ))}
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="text-[13px]">
          {paginatedData.length > 0 ? (
            paginatedData.map((row, index) => (
              <tr
                key={row.id || index}
                onClick={() => onRowClick && onRowClick(row)}
                className={`border-b border-gray-200 ${"bg-white"} ${hoverable ? "hover:bg-blue-50 cursor-pointer" : ""}`}
                // className={`border-b border-gray-200 ${
                //   striped && index % 2 === 0 ? "bg-white" : "bg-gray-50"
                // } ${hoverable ? "hover:bg-blue-50 cursor-pointer" : ""}`}
              >
                {tableHeaders.map((header) => (
                  <td
                    key={`${row.id || index}-${header.key}`}
                    className="px-6 py-2 text-left"
                  >
                    {header.render
                      ? header.render(row[header.key], row)
                      : row[header.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={tableHeaders.length}
                className="text-center p-8 text-gray-500"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      {showPagination && data.length > itemsPerPage && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </div>
  );
};

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const pageNumbers = [];
  const maxVisiblePages = 8;

  // Calculate range of page numbers to display
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  // Adjust startPage if we're near the end
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-transparent  sm:px-6">
      <div className="flex justify-between flex-1 sm:hidden">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="relative inline-flex items-center px-4 py-2 ml-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-center">
        {/* <div>
          <p className="text-sm text-gray-700">
            Showing{" "}
            <span className="font-medium">{(currentPage - 1) * 5 + 1}</span> to{" "}
            <span className="font-medium">
              {Math.min(currentPage * 5, totalPages * 5)}
            </span>{" "}
            of <span className="font-medium">{totalPages * 5}</span> results
          </p>
        </div> */}
        <div>
          <nav
            className="inline-flex -space-x-px rounded-md shadow-sm gap-2"
            aria-label="Pagination"
          >
            <button
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-2 py-2 text-gray-400 rounded-l-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Previous</span>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {/* First page */}
            {startPage > 1 && (
              <>
                <button
                  onClick={() => onPageChange(1)}
                  className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 bg-white hover:bg-gray-50"
                >
                  1
                </button>
                {startPage > 2 && (
                  <span className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 bg-white">
                    ...
                  </span>
                )}
              </>
            )}

            {/* Page numbers */}
            {pageNumbers.map((page) => (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`relative inline-flex items-center px-3 py-1 text-sm font-medium border  rounded-md ${
                  currentPage === page
                    ? "z-10 bg-dark-blue text-white"
                    : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}

            {/* Last page */}
            {endPage < totalPages && (
              <>
                {endPage < totalPages - 1 && (
                  <span className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 bg-white">
                    ...
                  </span>
                )}
                <button
                  onClick={() => onPageChange(totalPages)}
                  className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 bg-white hover:bg-gray-50"
                >
                  {totalPages}
                </button>
              </>
            )}

            <button
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center px-2 py-2 text-gray-400 rounded-r-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="sr-only">Next</span>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

const TableView: React.FC<{ header?: any }> = ({ header }) => {
  const [tableData, setTableData] = useState<TableRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPasswordShow, setIsPasswordShow] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage] = useState<number>(10);
  const location = useLocation();

  // Custom headers with render function
  const customHeaders: TableHeader[] = [
    { key: "id", label: "Student ID" },
    { key: "name", label: "Full Name" },
    { key: "email", label: "Email Address" },
    { key: "department", label: "Department" },
    {
      key: "status",
      label: "Status",
      render: (value: string) => (
        <span
          className={` py-1 rounded-md text-xs ${
            value === "Active"
              ? "bg-green-100 text-green-800 px-4"
              : "bg-red-100 text-red-800 px-3"
          }`}
        >
          {value}
        </span>
      ),
    },
    {
      key: "view",
      label: "Actions",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      render: (_value: any, row?: TableRow) => (
        <span
          className="w-full  h-full flex justify-start"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            setIsModalOpen(true);
            if (row) handleView(row);
          }}
        >
          <BurgerIcon />
        </span>
      ),
    },
  ];

  // Fetch data example
  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // API call would go here
      const mockData: TableRow[] = [
        {
          id: "SRM011",
          name: "Arjun Nair",
          email: "arjun@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM012",
          name: "Divya Iyer",
          email: "divya@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM013",
          name: "Rohit Sharma",
          email: "rohit@srmist.edu.in",
          department: "B.Tech Civil",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM014",
          name: "Meera Joshi",
          email: "meera@srmist.edu.in",
          department: "B.Arch",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM015",
          name: "Siddharth Rao",
          email: "siddharth@srmist.edu.in",
          department: "B.Tech ECE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM016",
          name: "Lakshmi Narayan",
          email: "lakshmi@srmist.edu.in",
          department: "B.Tech Mechanical",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM017",
          name: "Nitin Agarwal",
          email: "nitin@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM018",
          name: "Kavya Menon",
          email: "kavya@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM019",
          name: "Harsh Vardhan",
          email: "harsh@srmist.edu.in",
          department: "B.Tech Civil",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM020",
          name: "Ananya Das",
          email: "ananya@srmist.edu.in",
          department: "B.Arch",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM021",
          name: "Yash Patel",
          email: "yash@srmist.edu.in",
          department: "B.Tech ECE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM022",
          name: "Shruti Kapoor",
          email: "shruti@srmist.edu.in",
          department: "MBA",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM023",
          name: "Aditya Verma",
          email: "aditya@srmist.edu.in",
          department: "B.Tech Mechanical",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM024",
          name: "Ritika Sharma",
          email: "ritika@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM025",
          name: "Manoj Kumar",
          email: "manoj@srmist.edu.in",
          department: "B.Tech Civil",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM026",
          name: "Ishita Jain",
          email: "ishita@srmist.edu.in",
          department: "B.Arch",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM027",
          name: "Vishal Reddy",
          email: "vishal@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM028",
          name: "Tanvi Bhatia",
          email: "tanvi@srmist.edu.in",
          department: "B.Tech ECE",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM029",
          name: "Deepak Singh",
          email: "deepak@srmist.edu.in",
          department: "B.Tech Mechanical",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM030",
          name: "Aishwarya Pillai",
          email: "aishwarya@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM031",
          name: "Gaurav Mehta",
          email: "gaurav@srmist.edu.in",
          department: "MBA",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM032",
          name: "Preeti Nair",
          email: "preeti@srmist.edu.in",
          department: "B.Tech Civil",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM033",
          name: "Sanjay Rao",
          email: "sanjay@srmist.edu.in",
          department: "B.Tech ECE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM034",
          name: "Nandini Iyer",
          email: "nandini@srmist.edu.in",
          department: "B.Arch",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM035",
          name: "Rakesh Yadav",
          email: "rakesh@srmist.edu.in",
          department: "B.Tech Mechanical",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM036",
          name: "Bhavya Sharma",
          email: "bhavya@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM037",
          name: "Kunal Gupta",
          email: "kunal@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM038",
          name: "Swati Mishra",
          email: "swati@srmist.edu.in",
          department: "B.Tech Civil",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM039",
          name: "Abhishek Roy",
          email: "abhishek@srmist.edu.in",
          department: "B.Tech ECE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM040",
          name: "Komal Shah",
          email: "komal@srmist.edu.in",
          department: "B.Arch",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM041",
          name: "Tushar Jain",
          email: "tushar@srmist.edu.in",
          department: "B.Tech Mechanical",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM042",
          name: "Sakshi Verma",
          email: "sakshi@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM043",
          name: "Varun Malhotra",
          email: "varun@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM044",
          name: "Rhea Kapoor",
          email: "rhea@srmist.edu.in",
          department: "B.Tech Civil",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM045",
          name: "Hemant Das",
          email: "hemant@srmist.edu.in",
          department: "B.Tech ECE",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM046",
          name: "Payal Singh",
          email: "payal@srmist.edu.in",
          department: "B.Arch",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM047",
          name: "Akash Nambiar",
          email: "akash@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM048",
          name: "Madhuri Reddy",
          email: "madhuri@srmist.edu.in",
          department: "B.Tech Mechanical",
          status: "Active",
          view: "View",
        },
        {
          id: "SRM049",
          name: "Suresh Babu",
          email: "suresh@srmist.edu.in",
          department: "B.Tech CSE",
          status: "Inactive",
          view: "View",
        },
        {
          id: "SRM050",
          name: "Isha Agarwal",
          email: "isha@srmist.edu.in",
          department: "MBA",
          status: "Active",
          view: "View",
        },
      ];

      setTableData(mockData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  const handleRowClick = (row: TableRow) => {
    console.log("Row clicked:", row);
    // Navigate to detail page or show modal
  };

  const handleView = (row: TableRow) => {
    console.log("View clicked:", row);
    // Handle view action
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="p-5 flex justify-left items-center">
        Loading
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <section className="w-full flex mb-2 justify-between items-center">
        <h1 className="text-[18px] text-[#00458F] font-semibold my-3">
          {render_page_title(location.pathname)}
        </h1>
        <section className="flex justify-between items-center gap-2">
          <InputField
            className={`h-[36px] w-[200px] ${Styles.input}`}
            icon={<MagnifyIcon />}
            iconVisible={true}
            iconPosition="left"
            placeholder="Search"
            showPassword={false}
          />
          <ButtonField
            className={`${Styles.btn_outline} text-gray-400`}
            icon={<FilterIcon />}
            isIconVisible={true}
            iconPosition="left"
            title="Filter"
          />
        </section>
      </section>
      <DynamicTable
        data={tableData}
        headers={header ?? customHeaders}
        striped={true}
        hoverable={true}
        onRowClick={handleRowClick}
        emptyMessage="No student records found"
        currentPage={currentPage}
        onPageChange={handlePageChange}
        itemsPerPage={itemsPerPage}
      />
      <section>
        <ModalView
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Student Info"
          size="sm"
          footer={
            <section className="flex justify-between items-center gap-2">
              <ButtonField
                className={`${Styles.btn} bg-orange-400 rounded-md w-50`}
                title="Revoke"
                onClick={() => setIsModalOpen(false)}
              />
              <ButtonField
                className={Styles.btn + " bg-green-400 rounded-md w-50"}
                title="Regeneration"
              />
            </section>
          }
        >
          <div className="w-full h-full overscroll-none overflow-auto scroll-visible">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                rowGap: "1rem",
                width: "100%",
              }}
            >
              <section>
                <h6 className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                  Student ID
                </h6>
                <p className="font-dm-sans md:text-[14px] text-[22px]">
                  STU2024-02
                </p>
              </section>
              <section>
                <h6 className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                  Full Name
                </h6>
                <p className="font-dm-sans md:text-[14px] text-[18px]">
                  Nithish Raj
                </p>
              </section>
              <section>
                <h6 className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                  Date of Birth
                </h6>
                <p className="font-dm-sans md:text-[14px] text-[18px]">
                  January 1, 2007
                </p>
              </section>
              <section>
                <h6 className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                  Department
                </h6>
                <p className="font-dm-sans md:text-[14px] text-[18px]">
                  B.Tech CSE
                </p>
              </section>
              <section>
                <h6 className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                  Phone Number
                </h6>
                <p className="font-dm-sans md:text-[14px] text-[18px]">
                  +91 xxxxxx5430
                </p>
              </section>
              <section className="flex justify-center items-end gap-2">
                <div>
                  <h6 className="font-dm-sans md:text-[14px] text-[16px] text-terms-gray">
                    Email
                  </h6>
                  <p className="font-dm-sans md:text-[14px] text-[18px]">
                    {`${!isPasswordShow ? "xxxxx" : "82CJ3"}2007@srmist.edu.in`}
                  </p>
                </div>
                <span
                  className="cursor-pointer"
                  onClick={() => setIsPasswordShow(!isPasswordShow)}
                >
                  <SecretComponent isShow={isPasswordShow} />
                </span>
              </section>
              <section style={{ gridColumnEnd: 1, gridColumnStart: 3 }}>
                <h6 className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                  Address
                </h6>
                <p className="font-dm-sans md:text-[14px] text-[18px]">
                  123 University, Campus City, ST 12345
                </p>
              </section>
            </div>
            <section className="my-2">
              <p className="font-dm-sans md:text-[12px] text-[16px] text-terms-gray">
                Status:✅
              </p>
              <select className="my-2 p-2 text-[12px] w-full focus:outline-none border border-custom-gray rounded-[8px] resize-none">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              {/* <textarea className="my-2 p-2 text-[12px] w-full focus:outline-none border border-custom-gray rounded-[8px] resize-none"></textarea> */}
            </section>
          </div>
        </ModalView>
      </section>
    </div>
  );
};

export default TableView;
