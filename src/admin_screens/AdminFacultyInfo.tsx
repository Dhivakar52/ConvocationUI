import { useEffect, useRef, useState } from "react";
import { Popover } from "antd";
import { useSelector } from "react-redux";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  PanelRightOpen,
  UserCheck,
  X,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { RootState } from "../redux/store";
import { ApiClient } from "../utils/api";

interface FacultyData {
  rowKey: string;
  faculty_id: string;
  netid: string;
  emp_ref_id: string;
  first_name: string;
  last_name: string;
  faculty_name: string;
  inst_id: string;
  institution: string;
  enrolled_status: string;
  univ_id: string;
  dept_id: string;
  department: string;
  email: string;
  designation: string;
  phone_number: string;
  whatsapp_no: string;
  gender: string;
  dob: string;
  joining_date: string;
  prof_photo_path: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  status: "Active" | "Inactive";
}

type EmployeeRecord = Record<string, unknown>;

type FilterKey = "institution" | "department" | "enrolled_status";
type FacultyFilterState = Record<FilterKey, string[]>;
type FacultyFilterIdState = Record<FilterKey, Record<string, string>>;

type FacultyInfoNavigationCache = {
  facultyRows: FacultyData[];
  totalCount: number;
  currentPage: number;
  jumpPage: string;
  serverTotalPages: number;
  pageSize: number;
  filters: FacultyFilterState;
  selectedFilters: FacultyFilterState;
  filterIds: FacultyFilterIdState;
};

let facultyInfoNavigationCache: FacultyInfoNavigationCache | undefined;

interface FilterSectionProps {
  title: string;
  options: string[];
  selected: string[];
  onChange: (value: string) => void;
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "--";

const getDepartmentBadgeClass = (department: string) => {
  const value = department.toLowerCase();

  if (value.includes("m.b.a")) return "bg-[#F1E6FF] text-[#7C3DFF]";
  if (value.includes("nursing")) return "bg-[#EDF4FF] text-[#1A56DB]";
  return "bg-[#EAF7EF] text-[#12805C]";
};

const getStringValue = (
  record: EmployeeRecord,
  keys: string[],
  fallback = "--",
) => {
  const normalizedKeys = new Set(
    keys.map((key) => key.replace(/[^a-z0-9]/gi, "").toLowerCase()),
  );
  const value =
    keys
      .map((key) => record[key])
      .find(
        (candidate) =>
          typeof candidate === "string" || typeof candidate === "number",
      ) ??
    Object.entries(record).find(
      ([key, candidate]) =>
        normalizedKeys.has(key.replace(/[^a-z0-9]/gi, "").toLowerCase()) &&
        (typeof candidate === "string" || typeof candidate === "number"),
    )?.[1];

  if (value == null || String(value).trim() === "") return fallback;
  return String(value).trim();
};

const getBooleanValue = (record: EmployeeRecord, keys: string[]) => {
  for (const key of keys) {
    const directValue = record[key];
    if (typeof directValue === "boolean") return directValue;
  }

  const normalizedKeys = new Set(
    keys.map((key) => key.replace(/[^a-z0-9]/gi, "").toLowerCase()),
  );
  const matchedValue = Object.entries(record).find(
    ([key, candidate]) =>
      normalizedKeys.has(key.replace(/[^a-z0-9]/gi, "").toLowerCase()) &&
      typeof candidate === "boolean",
  )?.[1];

  return typeof matchedValue === "boolean" ? matchedValue : null;
};

const getResponseNumber = (
  response: unknown,
  keys: string[],
  fallback: number,
) => {
  if (!response || typeof response !== "object") return fallback;
  const record = response as Record<string, unknown>;
  const value = keys
    .map((key) => record[key])
    .find(
      (candidate) =>
        typeof candidate === "number" ||
        (typeof candidate === "string" && candidate.trim() !== ""),
    );
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const getMasterDataOptions = (
  response: unknown,
  candidateKeys: string[],
): string[] => {
  const findCollection = (value: unknown, depth = 0): unknown[] => {
    if (Array.isArray(value)) return value;
    if (!value || typeof value !== "object" || depth > 4) return [];

    const record = value as Record<string, unknown>;
    const preferredKeys = [
      "data",
      "result",
      "results",
      "items",
      "institutions",
      "institution",
      "degrees",
    ];

    for (const key of preferredKeys) {
      const collection = findCollection(record[key], depth + 1);
      if (collection.length) return collection;
    }

    for (const nestedValue of Object.values(record)) {
      const collection = findCollection(nestedValue, depth + 1);
      if (collection.length) return collection;
    }

    return [];
  };

  const normalizedKeys = new Set(
    candidateKeys.map((key) => key.replace(/[^a-z0-9]/gi, "").toLowerCase()),
  );

  return [
    ...new Set(
      findCollection(response)
        .map((item) => {
          if (typeof item === "string" || typeof item === "number") {
            return String(item).trim();
          }
          if (!item || typeof item !== "object") return "";

          const record = item as Record<string, unknown>;
          const value =
            candidateKeys
              .map((key) => record[key])
              .find((candidate) =>
                ["string", "number"].includes(typeof candidate),
              ) ??
            Object.entries(record).find(
              ([key, candidate]) =>
                normalizedKeys.has(
                  key.replace(/[^a-z0-9]/gi, "").toLowerCase(),
                ) && ["string", "number"].includes(typeof candidate),
            )?.[1];

          return value == null ? "" : String(value).trim();
        })
        .filter(Boolean),
    ),
  ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
};

const getMasterDataIdMap = (
  response: unknown,
  labelKeys: string[],
  idKeys: string[],
): Record<string, string> => {
  const findCollection = (value: unknown, depth = 0): unknown[] => {
    if (Array.isArray(value)) return value;
    if (!value || typeof value !== "object" || depth > 4) return [];
    for (const nestedValue of Object.values(
      value as Record<string, unknown>,
    )) {
      const collection = findCollection(nestedValue, depth + 1);
      if (collection.length) return collection;
    }
    return [];
  };
  const getValue = (record: Record<string, unknown>, keys: string[]) => {
    const normalizedKeys = new Set(
      keys.map((key) => key.replace(/[^a-z0-9]/gi, "").toLowerCase()),
    );
    return (
      keys.map((key) => record[key]).find((value) => value != null) ??
      Object.entries(record).find(
        ([key, value]) =>
          normalizedKeys.has(
            key.replace(/[^a-z0-9]/gi, "").toLowerCase(),
          ) && value != null,
      )?.[1]
    );
  };

  return Object.fromEntries(
    findCollection(response)
      .map((item) => {
        if (!item || typeof item !== "object") return ["", ""];
        const record = item as Record<string, unknown>;
        return [
          String(getValue(record, labelKeys) ?? "").trim(),
          String(getValue(record, idKeys) ?? "").trim(),
        ];
      })
      .filter(([label, id]) => label && id),
  );
};

const getEnrollmentStatus = (record: EmployeeRecord) => {
  const value = getStringValue(record, [
    "enrol_status",
    "enroll_status",
    "enrolled_status",
    "enrollment_status",
    "enrol_status_id",
  ]);

  if (value === "3") return "ACS Enrolled";
  if (value === "4") return "Credential Issued";
  return value;
};

const getBase64ImageSrc = (value: string) => {
  const imageValue = value.trim();

  if (!imageValue || imageValue === "--") return "";
  if (imageValue.startsWith("data:image/")) return imageValue;
  if (/^(\/9j\/|iVBOR|R0lGOD|UklGR)/.test(imageValue)) {
    return `data:image/jpeg;base64,${imageValue}`;
  }

  return "";
};

const findEmployeeCollection = (
  value: unknown,
  depth = 0,
): EmployeeRecord[] => {
  if (typeof value === "string") {
    try {
      return findEmployeeCollection(JSON.parse(value), depth + 1);
    } catch {
      return [];
    }
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => findEmployeeCollection(item, depth + 1));
  }

  if (!value || typeof value !== "object" || depth > 4) return [];

  const record = value as EmployeeRecord;
  const preferredKeys = [
    "data",
    "result",
    "results",
    "response",
    "payload",
    "items",
    "item1",
    "Item1",
    "list",
    "table",
    "records",
    "employees",
    "Employees",
    "employee",
    "Employee",
    "rows",
  ];

  for (const key of preferredKeys) {
    const collection = findEmployeeCollection(record[key], depth + 1);
    if (collection.length) return collection;
  }

  const normalizedRecordKeys = Object.keys(record).map((key) =>
    key.replace(/[^a-z0-9]/gi, "").toLowerCase(),
  );
  const looksLikeEmployee = [
    "empid",
    "employeeid",
    "facultyid",
    "employeecode",
    "empcode",
    "netid",
    "employeename",
    "facultyname",
    "staffname",
    "officialmailid",
    "phoneno",
    "mobileno",
    "designation",
    "department",
    "departmentname",
  ].some((key) => normalizedRecordKeys.includes(key));

  if (looksLikeEmployee) return [record];

  const nestedCollections = Object.values(record).flatMap((nestedValue) =>
    findEmployeeCollection(nestedValue, depth + 1),
  );

  if (nestedCollections.length) return nestedCollections;

  return [];
};

const normalizeEmployee = (
  record: EmployeeRecord,
  index: number,
): FacultyData => {
  const firstName = getStringValue(record, ["first_name", "firstname"], "");
  const lastName = getStringValue(record, ["last_name", "lastname"], "");
  const combinedName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const facultyName =
    getStringValue(
      record,
      [
        "faculty_name",
        "employee_name",
        "emp_name",
        "staff_name",
        "name",
        "username",
      ],
      combinedName,
    ) || `Faculty ${index + 1}`;
  const facultyId = getStringValue(record, [
    "emp_id",
    "employee_id",
    "faculty_id",
    "employee_code",
    "emp_code",
    "netid",
    "id",
  ]);
  const status = getStringValue(
    record,
    ["status", "employee_status", "active_status", "is_active"],
    "Active",
  );
  const isActive = getBooleanValue(record, ["active", "is_active"]);

  return {
    rowKey: [
      index,
      facultyId,
      getStringValue(record, ["id", "employee_pk", "employee_master_id"], ""),
      facultyName,
    ]
      .filter((value) => value && value !== "--")
      .join("-"),
    faculty_id:
      facultyId === "--"
        ? `FAC${String(index + 1).padStart(5, "0")}`
        : facultyId,
    netid: getStringValue(record, ["netid", "net_id"]),
    emp_ref_id: getStringValue(record, ["emp_ref_id", "employee_ref_id"]),
    first_name: firstName || "--",
    last_name: lastName || "--",
    faculty_name: facultyName,
    inst_id: getStringValue(record, ["inst_id", "institution_id"]),
    institution: getStringValue(record, [
      "inst_name",
      "institution",
      "institution_name",
    ]),
    enrolled_status: getEnrollmentStatus(record),
    univ_id: getStringValue(record, ["univ_id", "university_id"]),
    dept_id: getStringValue(record, ["dept_id", "department_id"]),
    department: getStringValue(record, [
      "dept_name",
      "department",
      "department_name",
      "dept",
      "degree",
    ]),
    email: getStringValue(record, [
      "officialmail_id",
      "official_mail_id",
      "email",
      "email_id",
      "mail",
      "office_email",
    ]),
    designation: getStringValue(record, [
      "designation",
      "designation_name",
      "role",
      "employee_type",
    ]),
    phone_number: getStringValue(record, [
      "phone_no",
      "phone_number",
      "mobile",
      "mobile_no",
      "contact_no",
      "phone",
    ]),
    whatsapp_no: getStringValue(record, ["whatsapp_no", "whatsapp_number"]),
    gender: getStringValue(record, ["gender"]),
    dob: getStringValue(record, ["dob", "date_of_birth"]),
    joining_date: getStringValue(record, ["joining_date", "date_of_joining"]),
    prof_photo_path: getStringValue(record, [
      "prof_photo_path",
      "profile_photo_path",
      "photo_path",
    ]),
    created_at: getStringValue(record, ["created_at", "createdAt"]),
    created_by: getStringValue(record, ["created_by", "createdBy"]),
    updated_at: getStringValue(record, ["updated_at", "updatedAt"]),
    updated_by: getStringValue(record, ["updated_by", "updatedBy"]),
    status:
      isActive === false ||
      ["inactive", "false", "0", "disabled"].includes(status.toLowerCase())
        ? "Inactive"
        : "Active",
  };
};

const FilterSection = ({
  title,
  options,
  selected,
  onChange,
}: FilterSectionProps) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selectedText = selected.length ? `${selected.length} selected` : "";
  const [inputValue, setInputValue] = useState(selectedText);

  useEffect(() => {
    setInputValue(selectedText);
  }, [selectedText]);

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (isOpen && !dropdownRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
        setInputValue(selectedText);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () =>
      document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen, selectedText]);

  const searchValue =
    inputValue === selectedText ? "" : inputValue.trim().toLowerCase();
  const visibleOptions = options.filter(
    (option) => !searchValue || option.toLowerCase().includes(searchValue),
  );

  return (
    <div className="min-w-0">
      <h4 className="mb-1 text-[11px] font-medium capitalize text-[#7A8499]">
        {title}
      </h4>
      <div ref={dropdownRef} className="relative">
        <div
          className={`flex h-[32px] items-center rounded-[5px] border bg-white px-2 ${
            isOpen ? "border-[#2459D6]" : "border-[#CCD3E1]"
          }`}
        >
          <input
            type="text"
            value={inputValue}
            onFocus={() => setIsOpen(true)}
            onChange={(event) => {
              setInputValue(event.target.value);
              setIsOpen(true);
            }}
            placeholder={`Type or select ${title.toLowerCase()}`}
            className="min-w-0 flex-1 bg-transparent text-[11px] text-[#202124] outline-none placeholder:text-[#9AA1B3]"
            aria-label={`Search ${title}`}
          />
          <button
            type="button"
            onClick={() => {
              setIsOpen((open) => !open);
              setInputValue(selectedText);
            }}
            className="ml-1 shrink-0 text-[#697386]"
            aria-label={`Toggle ${title} options`}
          >
            <ChevronDown
              size={15}
              className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>
        {isOpen && (
          <div className="filter-section-scroll absolute left-0 right-0 z-20 mt-1 max-h-[140px] space-y-0.5 overflow-y-auto rounded-[5px] border border-[#CCD3E1] bg-white p-1 shadow-lg">
            {visibleOptions.length ? (
              visibleOptions.map((option) => {
                const isSelected = selected.includes(option);
                return (
                  <label
                    key={option}
                    className="flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 text-[11px] text-[#202124] hover:bg-[#F3F6FC]"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        onChange(option);
                        setInputValue("");
                      }}
                      className="h-3.5 w-3.5 rounded border-[#CCD3E1] accent-[#2459D6]"
                    />
                    <span className="min-w-0 flex-1 truncate">{option}</span>
                    {isSelected && (
                      <Check
                        size={12}
                        strokeWidth={3}
                        className="text-[#2459D6]"
                      />
                    )}
                  </label>
                );
              })
            ) : (
              <p className="px-2 py-1.5 text-[11px] text-[#9AA1B3]">
                No matching options
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const AdminFacultyInfo = () => {
  const authState = useSelector(
    (state: RootState) =>
      state.authSlice as RootState["authSlice"] & {
        _persist?: { rehydrated?: boolean };
      },
  );
  const { token } = authState;
  const isAuthReady = authState._persist?.rehydrated ?? true;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const client = new ApiClient();
  const [restoredCache] = useState(() => {
    const cachedState = facultyInfoNavigationCache;
    facultyInfoNavigationCache = undefined;
    return cachedState;
  });
  const skipRestoredFetchRef = useRef(Boolean(restoredCache));
  const search = searchParams.get("facultySearch") ?? "";
  const hiddenColumns = new Set(
    (searchParams.get("hiddenFacultyColumns") ?? "").split(",").filter(Boolean),
  );
  hiddenColumns.delete("action");

  const columnWidths: Record<string, string> = {
    facultyId: "165px",
    name: "minmax(240px, 1.45fr)",
    department: "160px",
    email: "220px",
    phoneNumber: "160px",
    designation: "180px",
    action: "150px",
  };
  const minimumColumnWidths: Record<string, number> = {
    facultyId: 165,
    name: 240,
    department: 160,
    email: 220,
    phoneNumber: 160,
    designation: 180,
    action: 150,
  };
  const visibleColumnKeys = Object.keys(columnWidths).filter(
    (key) => !hiddenColumns.has(key),
  );
  const tableGridStyle = {
    gridTemplateColumns: visibleColumnKeys
      .map((key) => columnWidths[key])
      .join(" "),
  };
  const minimumTableWidth = Math.max(
    420,
    visibleColumnKeys.reduce(
      (total, key) => total + minimumColumnWidths[key],
      0,
    ) +
      Math.max(0, visibleColumnKeys.length - 1) * 8 +
      32,
  );
  const isColumnVisible = (key: string) => !hiddenColumns.has(key);
  const nameStickyOffset = isColumnVisible("facultyId") ? 165 : 0;

  const [selectedRow, setSelectedRow] = useState<FacultyData | null>(null);
  const [digitalRow, setDigitalRow] = useState<FacultyData | null>(null);
  const [facultyRows, setFacultyRows] = useState<FacultyData[]>(
    restoredCache?.facultyRows ?? [],
  );
  const [isLoadingFaculty, setIsLoadingFaculty] = useState(false);
  const [facultyError, setFacultyError] = useState<string | null>(null);
  const [openActionRowId, setOpenActionRowId] = useState<string | null>(null);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [totalCount, setTotalCount] = useState(restoredCache?.totalCount ?? 0);
  const [serverTotalPages, setServerTotalPages] = useState(
    restoredCache?.serverTotalPages ?? 1,
  );
  const [currentPage, setCurrentPage] = useState(
    restoredCache?.currentPage ?? 1,
  );
  const [jumpPage, setJumpPage] = useState(restoredCache?.jumpPage ?? "1");
  const [pageSize, setPageSize] = useState(restoredCache?.pageSize ?? 10);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<FilterKey, string[]>
  >(
    restoredCache?.selectedFilters ?? {
      institution: [],
      department: [],
      enrolled_status: [],
    },
  );
  const [draftFilters, setDraftFilters] = useState(selectedFilters);
  const [filters, setFilters] = useState<FacultyFilterState>(
    restoredCache?.filters ?? {
      institution: [],
      department: [],
      enrolled_status: ["All", "ACS Enrolled", "Credential Issued"],
    },
  );
  const [filterIds, setFilterIds] = useState<FacultyFilterIdState>(
    restoredCache?.filterIds ?? {
      institution: {},
      department: {},
      enrolled_status: {
        All: "0",
        "ACS Enrolled": "3",
        "Credential Issued": "4",
      },
    },
  );
  const apiSearchText = search.trim();
  const selectedFilterIds = {
    int_id: selectedFilters.institution
      .map((label) => filterIds.institution[label])
      .filter(Boolean)
      .join(","),
    degree_id: selectedFilters.department
      .map((label) => filterIds.department[label])
      .filter(Boolean)
      .join(","),
    enrol_status_id: selectedFilters.enrolled_status
      .map((label) => filterIds.enrolled_status[label])
      .filter(Boolean)
      .join(","),
  };
  const apiFilterSignature = JSON.stringify(selectedFilterIds);
  const previousApiSearchText = useRef(
    `${apiSearchText}|${apiFilterSignature}`,
  );

  const filteredFaculty = facultyRows;
  const totalFaculty = totalCount;
  const totalPages = Math.max(1, serverTotalPages);
  const startIndex = totalFaculty ? (currentPage - 1) * pageSize : 0;
  const visibleFaculty = filteredFaculty;
  const rangeStart = visibleFaculty.length ? startIndex + 1 : 0;
  const rangeEnd = visibleFaculty.length
    ? Math.min(startIndex + visibleFaculty.length, totalFaculty)
    : 0;
  const pageNumbers = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) =>
      Math.max(1, Math.min(currentPage - 1, totalPages - 2)) + index,
  ).filter((page, index, pages) => pages.indexOf(page) === index);
  const lastVisiblePage = pageNumbers[pageNumbers.length - 1] ?? 1;
  const shouldShowEllipsis = lastVisiblePage < totalPages - 1;
  const shouldShowLastPage = !pageNumbers.includes(totalPages);
  const activeFilterCount = Object.values(draftFilters).reduce(
    (sum, values) => sum + values.length,
    0,
  );
  const pageSizeOptions = Array.from(
    new Set([10, 20, 50, 100, totalFaculty].filter((size) => size > 0)),
  ).sort((a, b) => a - b);

  const openDrawer = (faculty: FacultyData) => {
    setSelectedRow(faculty);
    setOpenActionRowId(null);
  };

  const getFacultyRouteParams = (faculty: FacultyData) =>
    `professorID=${encodeURIComponent(
      faculty.faculty_id,
    )}&facultyName=${encodeURIComponent(
      faculty.faculty_name,
    )}&facultyDepartment=${encodeURIComponent(faculty.department || "--")}`;

  const preserveFacultyInfoState = () => {
    facultyInfoNavigationCache = {
      facultyRows,
      totalCount,
      currentPage,
      jumpPage,
      serverTotalPages,
      pageSize,
      filters,
      selectedFilters,
      filterIds,
    };
  };

  const openFacultyAttendance = (faculty: FacultyData) => {
    preserveFacultyInfoState();
    setOpenActionRowId(null);
    setSelectedRow(null);
    setDigitalRow(null);
    navigate(
      `/admin/dashboard/facultyInfo/attendance?${getFacultyRouteParams(
        faculty,
      )}`,
      { state: { fromFacultyInfo: true } },
    );
  };

  const openFacultyTimetable = (faculty: FacultyData) => {
    preserveFacultyInfoState();
    setOpenActionRowId(null);
    setSelectedRow(null);
    setDigitalRow(null);
    navigate(
      `/admin/dashboard/facultyInfo/timetable?${getFacultyRouteParams(
        faculty,
      )}`,
      { state: { fromFacultyInfo: true } },
    );
  };

  const goToPage = () => {
    const page = Number(jumpPage);

    if (!Number.isFinite(page)) {
      setJumpPage(String(currentPage));
      return;
    }

    const nextPage = Math.min(totalPages, Math.max(1, Math.floor(page)));
    setCurrentPage(nextPage);
    setJumpPage(String(nextPage));
  };

  useEffect(() => {
    if (!isAuthReady || !token) {
      setIsLoadingFaculty(!isAuthReady);
      return;
    }

    if (skipRestoredFetchRef.current) {
      skipRestoredFetchRef.current = false;
      return;
    }

    const requestSignature = `${apiSearchText}|${apiFilterSignature}`;
    if (
      previousApiSearchText.current !== requestSignature &&
      currentPage !== 1
    ) {
      previousApiSearchText.current = requestSignature;
      setCurrentPage(1);
      return;
    }

    let isMounted = true;
    previousApiSearchText.current = requestSignature;
    const getFacultyInfo = async () => {
      try {
        setIsLoadingFaculty(true);
        setFacultyError(null);
        const params = new URLSearchParams({
          search_text: apiSearchText,
          page_no: String(currentPage),
          record_count: String(pageSize),
        });
        Object.entries(selectedFilterIds).forEach(([key, value]) => {
          if (value) params.set(key, value);
        });
        const response = await client.getMethod(
          `employee?${params.toString()}`,
          token,
        );
        const employees = findEmployeeCollection(response);
        const normalized = employees.map((employee, index) =>
          normalizeEmployee(employee, index),
        );
        const responseTotal = getResponseNumber(
          response,
          ["total_count", "totalCount"],
          normalized.length,
        );

        if (isMounted) {
          setFacultyRows(normalized);
          setTotalCount(responseTotal);
          setServerTotalPages(
            getResponseNumber(
              response,
              ["total_pages", "totalPages"],
              Math.max(1, Math.ceil(responseTotal / pageSize)),
            ),
          );
        }
      } catch (error) {
        console.error("Failed to load employee data:", error);
        if (isMounted) {
          setFacultyRows([]);
          setTotalCount(0);
          setServerTotalPages(1);
          setFacultyError("Unable to load faculty data");
        }
      } finally {
        if (isMounted) setIsLoadingFaculty(false);
      }
    };

    getFacultyInfo();
    return () => {
      isMounted = false;
    };
  }, [
    isAuthReady,
    token,
    currentPage,
    pageSize,
    apiSearchText,
    apiFilterSignature,
  ]);

  useEffect(() => {
    if (!token) return;

    let isMounted = true;
    const getFilterOptions = async () => {
      try {
        const [institutionResponse, departmentResponse] = await Promise.all([
          client.getMethod("institution", token),
          client.getMethod("degree", token),
        ]);

        if (!isMounted) return;
        setFilters({
          institution: getMasterDataOptions(institutionResponse, [
            "institution_name",
            "institutionName",
            "institution_master_name",
            "institutionMasterName",
            "inst_name",
            "college_name",
            "institution",
            "campus",
            "name",
            "label",
          ]),
          department: getMasterDataOptions(departmentResponse, [
            "deg_name",
            "degree_name",
            "degreeName",
            "degree",
            "department_name",
            "departmentName",
            "department",
            "name",
            "label",
          ]),
          enrolled_status: ["All", "ACS Enrolled", "Credential Issued"],
        });
        setFilterIds({
          institution: getMasterDataIdMap(
            institutionResponse,
            [
              "institution_name",
              "institutionName",
              "institution_master_name",
              "institutionMasterName",
              "inst_name",
              "college_name",
              "institution",
              "campus",
              "name",
              "label",
            ],
            ["institution_id", "institutionId", "inst_id", "campus_id", "id"],
          ),
          department: getMasterDataIdMap(
            departmentResponse,
            [
              "deg_name",
              "degree_name",
              "degreeName",
              "degree",
              "department_name",
              "departmentName",
              "department",
              "name",
              "label",
            ],
            ["deg_id", "degree_id", "degreeId", "department_id", "id"],
          ),
          enrolled_status: {
            All: "0",
            "ACS Enrolled": "3",
            "Credential Issued": "4",
          },
        });
      } catch (error) {
        console.error("Failed to load faculty filter options:", error);
      }
    };

    getFilterOptions();
    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    setJumpPage(String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    const openFilter = () => {
      setDraftFilters({
        institution: [...selectedFilters.institution],
        department: [...selectedFilters.department],
        enrolled_status: [...selectedFilters.enrolled_status],
      });
      setIsFilterDrawerOpen(true);
    };

    window.addEventListener("admin-faculty-open-filter", openFilter);
    return () =>
      window.removeEventListener("admin-faculty-open-filter", openFilter);
  }, [selectedFilters]);

  useEffect(() => {
    const escapeCsvValue = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const exportCsv = () => {
      const headers = [
        "Faculty ID",
        "Name",
        "Department",
        "Email",
        "Phone Number",
        "Designation",
        "Status",
      ];
      const csv = [
        headers.map(escapeCsvValue).join(","),
        ...filteredFaculty.map((faculty) =>
          [
            faculty.faculty_id,
            faculty.faculty_name,
            faculty.department,
            faculty.email,
            faculty.phone_number,
            faculty.designation,
            faculty.status,
          ]
            .map(escapeCsvValue)
            .join(","),
        ),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "faculty-info.csv";
      link.click();
      URL.revokeObjectURL(url);
    };

    window.addEventListener("admin-faculty-export", exportCsv);
    return () => window.removeEventListener("admin-faculty-export", exportCsv);
  }, [filteredFaculty]);

  return (
    <div className="relative h-full min-h-full bg-[#F4F5F7]">
      <main className="h-full p-0">
        <section className="flex min-h-full w-full flex-col overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
          <div className="student-table-scroll flex min-h-0 w-full flex-1 overflow-x-auto">
            <div
              className="flex min-h-full w-full flex-col"
              style={{ minWidth: `${minimumTableWidth}px` }}
            >
              <div
                style={tableGridStyle}
                className="grid h-[36px] items-center gap-2 border-b border-[#EAECEF] bg-[#FAFAFB] px-3 text-[11px] font-semibold uppercase tracking-[0.03em] text-[#747782]"
              >
                {isColumnVisible("facultyId") && (
                  <span className="sticky left-0 z-20 flex h-full min-w-0 items-center truncate bg-[#FAFAFB] pl-6">
                    Faculty ID
                  </span>
                )}
                {isColumnVisible("name") && (
                  <span
                    style={{ left: `${nameStickyOffset}px` }}
                    className="sticky z-20 flex h-full min-w-0 items-center truncate bg-[#FAFAFB] shadow-[5px_0_7px_-7px_rgba(15,23,42,0.55)]"
                  >
                    Name
                  </span>
                )}
                {isColumnVisible("department") && (
                  <span className="min-w-0 truncate">Department</span>
                )}
                {isColumnVisible("email") && (
                  <span className="min-w-0 truncate">Email</span>
                )}
                {isColumnVisible("phoneNumber") && (
                  <span className="min-w-0 truncate">Phone Number</span>
                )}
                {isColumnVisible("designation") && (
                  <span className="min-w-0 truncate">Designation</span>
                )}
                {isColumnVisible("action") && (
                  <span className="min-w-0 truncate">Action</span>
                )}
              </div>

              <div className="min-h-[460px] flex-1">
                {isLoadingFaculty ? (
                  <div className="flex h-full min-h-[460px] items-center justify-center text-[12px] text-[#697386]">
                    Loading faculty...
                  </div>
                ) : facultyError ? (
                  <div className="flex h-full min-h-[460px] items-center justify-center text-[12px] text-[#D64232]">
                    {facultyError}
                  </div>
                ) : visibleFaculty.length ? (
                  visibleFaculty.map((faculty) => (
                    <div
                      key={faculty.rowKey}
                      style={tableGridStyle}
                      className="grid h-[46px] items-center gap-2 border-b border-[#EAECEF] px-3 text-[12px] text-[#202124]"
                    >
                      {isColumnVisible("facultyId") && (
                        <span
                          className="sticky left-0 z-10 flex h-full min-w-0 items-center truncate bg-white pl-6"
                          title={faculty.faculty_id}
                        >
                          {faculty.faculty_id}
                        </span>
                      )}
                      {isColumnVisible("name") && (
                        <span
                          style={{ left: `${nameStickyOffset}px` }}
                          className="sticky z-10 flex h-full min-w-0 items-center gap-3 bg-white shadow-[5px_0_7px_-7px_rgba(15,23,42,0.55)]"
                        >
                          <span className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#EAF0FF] text-[11px] font-semibold text-[#2459D6]">
                            {getInitials(faculty.faculty_name)}
                          </span>
                          <span
                            className="min-w-0 truncate font-medium"
                            title={faculty.faculty_name}
                          >
                            {faculty.faculty_name}
                          </span>
                        </span>
                      )}
                      {isColumnVisible("department") && (
                        <span className="min-w-0">
                          <span
                            className={`inline-flex h-[25px] max-w-full items-center rounded-[6px] px-2 text-[11px] font-semibold ${getDepartmentBadgeClass(
                              faculty.department,
                            )}`}
                            title={faculty.department}
                          >
                            <span className="truncate">
                              {faculty.department}
                            </span>
                          </span>
                        </span>
                      )}
                      {isColumnVisible("email") && (
                        <span
                          className="min-w-0 truncate"
                          title={faculty.email || "--"}
                        >
                          {faculty.email || "--"}
                        </span>
                      )}
                      {isColumnVisible("phoneNumber") && (
                        <span
                          className="min-w-0 truncate"
                          title={faculty.phone_number || "--"}
                        >
                          {faculty.phone_number || "--"}
                        </span>
                      )}
                      {isColumnVisible("designation") && (
                        <span
                          className="min-w-0 truncate"
                          title={faculty.designation || "--"}
                        >
                          {faculty.designation || "--"}
                        </span>
                      )}
                      {isColumnVisible("action") && (
                        <span className="flex h-[40px] items-center">
                          <Popover
                            key={faculty.rowKey}
                            trigger="click"
                            placement="bottomRight"
                            destroyOnHidden
                            open={openActionRowId === faculty.rowKey}
                            onOpenChange={(open) =>
                              setOpenActionRowId(
                                open ? faculty.rowKey : null,
                              )
                            }
                            content={
                              <div className="flex min-w-[160px] flex-col p-1">
                                <button
                                  type="button"
                                  onClick={() => openDrawer(faculty)}
                                  className="flex h-[34px] w-full items-center gap-2 border-b border-[#E2E4EA] px-2 text-left text-[12px] text-[#202124] hover:bg-[#EDF4FF]"
                                  aria-label={`Open profile for ${faculty.faculty_name}`}
                                >
                                  <PanelRightOpen
                                    className="text-[#2459D6]"
                                    size={16}
                                    strokeWidth={2.2}
                                  />
                                  Profile
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openFacultyTimetable(faculty)}
                                  className="flex h-[34px] w-full items-center gap-2 border-b border-[#E2E4EA] px-2 text-left text-[12px] text-[#202124] hover:bg-[#F1E6FF]"
                                  aria-label={`View timetable for ${faculty.faculty_name}`}
                                >
                                  <CalendarDays
                                    className="text-[#7C3DFF]"
                                    size={16}
                                    strokeWidth={2.2}
                                  />
                                  TimeTable
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openFacultyAttendance(faculty)}
                                  className="flex h-[34px] w-full items-center gap-2 px-2 text-left text-[12px] text-[#202124] hover:bg-[#F7F8FB]"
                                  aria-label={`View attendance for ${faculty.faculty_name}`}
                                >
                                  <UserCheck
                                    className="text-[#111827]"
                                    size={16}
                                    strokeWidth={2.2}
                                  />
                                  Attendance
                                </button>
                              </div>
                            }
                          >
                            <button
                              type="button"
                              className="flex h-[32px] w-[38px] items-center justify-center rounded-[6px] border border-[#CCD3E1] bg-white text-[#747782] hover:border-[#2459D6] hover:text-[#2459D6]"
                              aria-expanded={
                                openActionRowId === faculty.rowKey
                              }
                              aria-label={`Show actions for ${faculty.faculty_name}`}
                            >
                              <MoreHorizontal size={22} strokeWidth={2.4} />
                            </button>
                          </Popover>
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="flex h-full min-h-[460px] items-center justify-center text-[12px] text-[#697386]">
                    No faculty found
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex min-h-[44px] flex-col gap-1.5 px-2.5 py-1.5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-2 text-[11px] text-[#697386]">
              <p>
                Showing{" "}
                <span className="text-[#202124]">
                  {rangeStart}-{rangeEnd}
                </span>{" "}
                of{" "}
                <span className="text-[#202124]">
                  {totalFaculty.toLocaleString()}
                </span>{" "}
                faculty
              </p>
              <label className="flex items-center gap-2">
                Rows
                <select
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-[28px] rounded-[5px] border border-[#CCD3E1] bg-white px-1.5 text-[11px] text-[#202124] outline-none focus:border-[#2459D6]"
                  aria-label="Rows per page"
                >
                  {pageSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size === totalFaculty ? `${size} (All)` : size}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex max-w-full flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="flex h-[30px] w-[30px] items-center justify-center rounded-[6px] border border-[#CCD3E1] bg-white text-[#747782] disabled:opacity-50"
              >
                <ChevronLeft size={15} />
              </button>
              {pageNumbers.map((page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-[30px] min-w-[30px] rounded-[6px] border text-[11px] ${
                    currentPage === page
                      ? "border-[#2459D6] bg-[#2459D6] text-white"
                      : "border-[#CCD3E1] bg-white text-[#565D6D]"
                  }`}
                >
                  {page}
                </button>
              ))}
              {shouldShowEllipsis && (
                <button
                  type="button"
                  disabled
                  className="h-[30px] min-w-[30px] rounded-[6px] border border-[#CCD3E1] bg-white text-[11px] text-[#565D6D]"
                >
                  ...
                </button>
              )}
              {shouldShowLastPage && (
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  className={`h-[30px] min-w-[30px] rounded-[6px] border text-[11px] ${
                    currentPage === totalPages
                      ? "border-[#2459D6] bg-[#2459D6] text-white"
                      : "border-[#CCD3E1] bg-white text-[#565D6D]"
                  }`}
                >
                  {totalPages}
                </button>
              )}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="flex h-[30px] w-[30px] items-center justify-center rounded-[6px] border border-[#CCD3E1] bg-white text-[#747782] disabled:opacity-50"
              >
                <ChevronRight size={15} />
              </button>
              <div className="ml-1 flex items-center gap-1.5 text-[11px] text-[#697386]">
                <span>Go to</span>
                <input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={jumpPage}
                  onChange={(event) => setJumpPage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") goToPage();
                  }}
                  onBlur={() => {
                    if (!jumpPage) setJumpPage(String(currentPage));
                  }}
                  className="h-[30px] w-[56px] rounded-[6px] border border-[#CCD3E1] bg-white px-1.5 text-center text-[11px] text-[#202124] outline-none focus:border-[#2459D6]"
                  aria-label="Go to page"
                />
                <span>of {totalPages}</span>
                <button
                  type="button"
                  onClick={goToPage}
                  className="h-[30px] rounded-[6px] border border-[#2459D6] bg-white px-2.5 text-[11px] font-semibold text-[#2459D6]"
                >
                  Go
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {isFilterDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close filters overlay"
            className="absolute inset-0 cursor-default bg-black/25"
            onClick={() => setIsFilterDrawerOpen(false)}
          />

          <aside className="relative z-10 flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl">
            <div className="flex h-[72px] items-center justify-between border-b border-[#D9DDE5] bg-[#F7F8FB] px-6">
              <div>
                <h2 className="text-[20px] font-semibold text-[#101218]">
                  Filters
                </h2>
                <p className="mt-0.5 text-[13px] text-[#697386]">
                  {activeFilterCount} selected
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeFilterCount === 0}
                  onClick={() =>
                    setDraftFilters({
                      institution: [],
                      department: [],
                      enrolled_status: [],
                    })
                  }
                  className="h-[28px] rounded-[6px] border border-[#CCD3E1] bg-white px-2.5 text-[11px] font-semibold text-[#D64232] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Clear Filters
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="text-[#101218]"
                  aria-label="Close filters"
                >
                  <X size={24} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            <div className="filter-section-scroll grid flex-1 auto-rows-min grid-cols-2 gap-x-2.5 gap-y-3 overflow-y-auto px-4 py-3.5">
              <FilterSection
                title="Institution"
                options={filters.institution}
                selected={draftFilters.institution}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    institution: prev.institution.includes(value)
                      ? prev.institution.filter((item) => item !== value)
                      : [...prev.institution, value],
                  }))
                }
              />

              <FilterSection
                title="Department"
                options={filters.department}
                selected={draftFilters.department}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    department: prev.department.includes(value)
                      ? prev.department.filter((item) => item !== value)
                      : [...prev.department, value],
                  }))
                }
              />

              <FilterSection
                title="Enroll Status"
                options={filters.enrolled_status}
                selected={draftFilters.enrolled_status}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    enrolled_status: prev.enrolled_status.includes(value)
                      ? []
                      : [value],
                  }))
                }
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#E2E4EA] px-4 py-3">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(false)}
                className="h-[34px] flex-1 rounded-[6px] border border-[#CCD3E1] bg-white text-[11px] font-semibold text-[#1F2430]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedFilters({
                    institution: [...draftFilters.institution],
                    department: [...draftFilters.department],
                    enrolled_status: [...draftFilters.enrolled_status],
                  });
                  setIsFilterDrawerOpen(false);
                }}
                className="h-[34px] flex-1 rounded-[6px] border border-[#2459D6] bg-[#2459D6] text-[11px] font-semibold text-white"
              >
                Search
              </button>
            </div>
          </aside>
        </div>
      )}

      {selectedRow && (
        <div className="fixed inset-0 z-40 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close faculty details overlay"
            className="absolute inset-0 cursor-default bg-black/25"
            onClick={() => setSelectedRow(null)}
          />

          <aside className="relative z-10 flex h-full w-full max-w-[20vw] min-w-[400px] flex-col bg-white shadow-2xl">
            <div className="flex h-[64px] items-center justify-between border-b border-[#D9DDE5] bg-[#F7F8FB] px-5">
              <h2 className="text-[16px] font-semibold text-[#101218]">
                Faculty Info
              </h2>
              <button
                type="button"
                className="text-[#101218]"
                onClick={() => setSelectedRow(null)}
                aria-label="Close faculty details"
              >
                <X size={22} strokeWidth={2.2} />
              </button>
            </div>

            <div className="filter-section-scroll flex-1 overflow-y-auto p-5">
              <div className="flex min-w-0 items-center gap-3">
                {getBase64ImageSrc(selectedRow.prof_photo_path) ? (
                  <img
                    src={getBase64ImageSrc(selectedRow.prof_photo_path)}
                    alt={selectedRow.faculty_name}
                    className="h-[42px] w-[42px] shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-[#EAF0FF] text-[15px] font-semibold text-[#2459D6]">
                    {getInitials(selectedRow.faculty_name)}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-[14px] font-medium leading-tight text-[#202124]">
                    {selectedRow.faculty_name}
                  </h3>
                  <p className="mt-0.5 truncate text-[12px] text-[#6B6F79]">
                    {selectedRow.faculty_id}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-0">
                {[
                  ["Faculty ID", selectedRow.netid],
                  ["Employee Ref ID", selectedRow.emp_ref_id],
                  ["First Name", selectedRow.first_name],
                  ["Last Name", selectedRow.last_name],
                  ["Employee Name", selectedRow.faculty_name],
                  ["Institution", selectedRow.institution],
                  ["Department", selectedRow.department],
                  ["Designation", selectedRow.designation],
                  ["Gender", selectedRow.gender],
                  ["DOB", selectedRow.dob],
                  ["Joining Date", selectedRow.joining_date],
                  ["Email ID", selectedRow.email],
                  ["Phone Number", selectedRow.phone_number],
                  ["WhatsApp Number", selectedRow.whatsapp_no],
                  ["Status", selectedRow.status],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex min-h-[43px] items-center justify-between gap-3 border-b border-[#E2E4EA] py-1.5 text-[12px]"
                  >
                    <span className="shrink-0 text-[#62666F]">{label}</span>
                    <span
                      className={`max-w-[58%] break-words text-right font-medium ${
                        label === "Status"
                          ? "text-[#00956B]"
                          : "text-[#111318]"
                      }`}
                    >
                      {value || "--"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex h-[68px] items-center justify-end gap-2 border-t border-[#E2E4EA] px-5">
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="h-[36px] min-w-[96px] rounded-[6px] border border-[#CCD3E1] bg-white text-[12px] font-semibold text-[#1F2430]"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

      {digitalRow && (
        <div className="fixed inset-0 z-40 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close faculty digital info overlay"
            className="absolute inset-0 cursor-default bg-black/25"
            onClick={() => setDigitalRow(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[380px] flex-col border-l border-[#D9DDE5] bg-white shadow-2xl">
            <div className="flex h-[68px] items-center justify-between border-b border-[#D9DDE5] bg-[#F7F8FB] px-6">
              <h2 className="text-[16px] font-semibold text-[#101218]">
                Faculty Digital Info
              </h2>
              <button
                type="button"
                onClick={() => setDigitalRow(null)}
                className="text-[#101218]"
                aria-label="Close faculty digital info"
              >
                <X size={22} strokeWidth={2.2} />
              </button>
            </div>
            <div className="filter-section-scroll flex-1 overflow-y-auto p-5">
              <section className="rounded-[10px] border border-[#D9DDE5] bg-white p-4">
                <div className="flex items-center gap-3 border-b border-[#E2E4EA] pb-4">
                  <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[8px] bg-[#EAF0FF] text-[16px] font-semibold text-[#2459D6]">
                    {getInitials(digitalRow.faculty_name)}
                  </span>
                  <div className="min-w-0">
                    <span className="inline-flex rounded-[5px] bg-[#2459D6] px-2 py-0.5 text-[10px] font-semibold text-white">
                      mDoc
                    </span>
                    <h3 className="mt-1 truncate text-[14px] font-semibold text-[#202124]">
                      {digitalRow.faculty_name}
                    </h3>
                    <p className="truncate text-[12px] text-[#697386]">
                      {digitalRow.faculty_id}
                    </p>
                  </div>
                </div>
                <div className="pt-3 text-[12px] text-[#697386]">
                  Faculty digital credential details will be connected when the
                  API is available.
                </div>
              </section>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default AdminFacultyInfo;
