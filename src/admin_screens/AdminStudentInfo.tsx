/* eslint-disable react-hooks/exhaustive-deps */
import { type ReactNode, useEffect, useRef, useState } from "react";
import { ApiClient } from "../utils/api";
import { useSelector } from "react-redux";
import type { RootState } from "../redux/store";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MoreHorizontal,
  PanelRightOpen,
  UserCheck,
  X,
  Check,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Modal, Popover } from "antd";
import QRCode from "react-qr-code";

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
  netid?: string | number;
  officialmail_id?: string;
  photo_base64?: string | null;
  student_name: string;
  student_ref_id: string;
  application_no: string;
  enrollment_no: string;
  academic_year: string;
  semester?: string | number;
  current_semester?: string | number;
  gender?: string;
  campus: string;
  degree: string;
  program?: string;
  prog_name?: string;
  institution?: string;
  institution_name?: string;
  section?: string;
  section_name?: string;
  semester_no?: number | string;
  photo_saved?: string | boolean | number;
  enrolled?: string | boolean | number;
  credential_saved?: string | boolean | number;
  callback_credential: string | null;
  mdoc_credential:
    | string
    | Array<{
        credentials?: string;
      }>
    | null;
}

export interface ManipulatedStudentData {
  id: string;
  rowKey: string;
  name: string;
  department: string;
  email: string;
  phone_number: string;
  data?: StudentData;
  program?: string;
  academic_year?: string;
}

type StudentFilterKey =
  | "campus"
  | "degree"
  | "department"
  | "program"
  | "academic_year"
  | "enrolled_status";

type StudentFilterState = Record<StudentFilterKey, string[]>;
type StudentFilterIdState = Record<StudentFilterKey, Record<string, string>>;

type StudentInfoNavigationCache = {
  students?: ManipulatedStudentData[];
  totalCount: number;
  currentPage: number;
  jumpPage: string;
  serverTotalPages: number;
  pageSize: number;
  filters: StudentFilterState;
  selectedFilters: StudentFilterState;
  filterIds: StudentFilterIdState;
};

let studentInfoNavigationCache: StudentInfoNavigationCache | undefined;

type DigitalCardType = "digitalId" | "pharmacy" | "travel";

const getInitials = (name: string) =>
  name
    ?.split(" ")
    ?.filter(Boolean)
    ?.slice(0, 2)
    ?.map((word) => word[0])
    ?.join("")
    ?.toUpperCase() || "--";

const getDepartmentBadgeClass = (department: string) => {
  const value = department?.toLowerCase();

  if (value?.includes("eee")) {
    return "bg-[#FFF1C7] text-[#C85E0C]";
  }

  if (value?.includes("ece")) {
    return "bg-[#F1E6FF] text-[#7C3DFF]";
  }

  return "bg-[#EDF4FF] text-[#1A56DB]";
};

const formatStudentId = (student?: StudentData) =>
  student?.netid?.toString().toUpperCase() ||
  student?.student_ref_id ||
  student?.enrollment_no ||
  `SRM${String(student?.student_id ?? "").padStart(3, "0")}`;

const formatEmail = (student?: StudentData) =>
  student?.officialmail_id ||
  student?.application_no ||
  student?.enrollment_no ||
  `${student?.student_name?.replace(/\s+/g, "")?.toLowerCase()}@srmist.edu.in`;

const getStudentPhotoSrc = (student?: StudentData) => {
  const photo = student?.photo_base64?.trim();
  if (!photo) return undefined;

  return photo.startsWith("data:image")
    ? photo
    : `data:image/jpeg;base64,${photo}`;
};

const findStudentCollection = (value: unknown, depth = 0): StudentData[] => {
  if (typeof value === "string") {
    try {
      return findStudentCollection(JSON.parse(value), depth + 1);
    } catch {
      return [];
    }
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) => findStudentCollection(item, depth + 1));
  }

  if (!value || typeof value !== "object" || depth > 5) return [];

  const record = value as Record<string, unknown>;
  const preferredKeys = [
    "data",
    "result",
    "results",
    "response",
    "payload",
    "items",
    "Item1",
    "item1",
    "Table",
    "table",
    "records",
    "students",
    "student",
    "rows",
  ];

  for (const key of preferredKeys) {
    const collection = findStudentCollection(record[key], depth + 1);
    if (collection.length) return collection;
  }

  const normalizedRecordKeys = Object.keys(record).map((key) =>
    key.replace(/[^a-z0-9]/gi, "").toLowerCase(),
  );
  const looksLikeStudent = [
    "studid",
    "studentid",
    "netid",
    "studentname",
    "studentrefid",
    "applicationno",
    "enrollmentno",
    "officialmailid",
  ].some((key) => normalizedRecordKeys.includes(key));

  if (looksLikeStudent) return [record as unknown as StudentData];

  const nestedCollections = Object.values(record).flatMap((nestedValue) =>
    findStudentCollection(nestedValue, depth + 1),
  );

  return nestedCollections;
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
    .find((candidate) => typeof candidate === "number");

  return typeof value === "number" ? value : fallback;
};

const StudentAvatar = ({
  student,
  name,
  className,
  fallbackClassName,
}: {
  student?: StudentData;
  name: string;
  className: string;
  fallbackClassName: string;
}) => {
  const photoSrc = getStudentPhotoSrc(student);

  if (photoSrc) {
    return (
      <img
        src={photoSrc}
        alt={`${name} profile`}
        className={`${className} object-cover`}
      />
    );
  }

  return (
    <span className={`${className} ${fallbackClassName}`}>
      {getInitials(name)}
    </span>
  );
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
      "sections",
      "programs",
      "academic_years",
    ];

    for (const key of preferredKeys) {
      const nestedCollection = findCollection(record[key], depth + 1);
      if (nestedCollection.length) return nestedCollection;
    }

    for (const nestedValue of Object.values(record)) {
      const nestedCollection = findCollection(nestedValue, depth + 1);
      if (nestedCollection.length) return nestedCollection;
    }

    return [];
  };
  const collection = findCollection(response);
  const normalizedCandidateKeys = new Set(
    candidateKeys.map((key) => key.replace(/[^a-z0-9]/gi, "").toLowerCase()),
  );

  return [
    ...new Set(
      collection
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
                normalizedCandidateKeys.has(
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

    for (const nestedValue of Object.values(value as Record<string, unknown>)) {
      const collection = findCollection(nestedValue, depth + 1);
      if (collection.length) return collection;
    }

    return [];
  };
  const getValue = (
    record: Record<string, unknown>,
    candidateKeys: string[],
  ) => {
    const normalizedKeys = new Set(
      candidateKeys.map((key) => key.replace(/[^a-z0-9]/gi, "").toLowerCase()),
    );
    return (
      candidateKeys.map((key) => record[key]).find((value) => value != null) ??
      Object.entries(record).find(([key, value]) => {
        const normalizedKey = key.replace(/[^a-z0-9]/gi, "").toLowerCase();
        return normalizedKeys.has(normalizedKey) && value != null;
      })?.[1]
    );
  };

  return Object.fromEntries(
    findCollection(response)
      .map((item) => {
        if (!item || typeof item !== "object") return ["", ""];
        const record = item as Record<string, unknown>;
        const label = String(getValue(record, labelKeys) ?? "").trim();
        const id = String(getValue(record, idKeys) ?? "").trim();
        return [label, id];
      })
      .filter(([label, id]) => label && id),
  );
};

interface FilterSectionProps {
  title: string;
  options: string[];
  selected: string[];
  onChange: (value: string) => void;
}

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

const AdminStudentInfo = () => {
  const { token } = useSelector((state: RootState) => state?.authSlice);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const client = new ApiClient();
  const [restoredCache] = useState(() => {
    const cachedState = studentInfoNavigationCache;
    studentInfoNavigationCache = undefined;
    return cachedState;
  });
  const skipRestoredFetchRef = useRef(Boolean(restoredCache));
  const [studentStateData, setStudentData] = useState<
    ManipulatedStudentData[] | undefined
  >(restoredCache?.students);
  const [selectedRow, setSelectedRow] = useState<ManipulatedStudentData>();
  const [openActionRowId, setOpenActionRowId] = useState<string | null>(null);
  const [isDigitalInfoDrawerOpen, setIsDigitalInfoDrawerOpen] = useState(false);
  const [digitalInfo, setDigitalInfo] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [isDigitalInfoLoading, setIsDigitalInfoLoading] = useState(false);
  const [pendingRevokeCard, setPendingRevokeCard] =
    useState<DigitalCardType | null>(null);
  const [revokedDigitalCards, setRevokedDigitalCards] = useState<
    Record<string, boolean>
  >({});
  const [flippedDigitalCards, setFlippedDigitalCards] = useState<
    Record<string, boolean>
  >({});
  const [loader, setLoader] = useState<boolean>(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isDrawerVisible, setIsDrawerVisible] = useState<boolean>(false);
  const [isDrawerAnimating, setIsDrawerAnimating] = useState<boolean>(false);
  const search = searchParams.get("studentSearch") ?? "";
  const hiddenColumns = new Set(
    (searchParams.get("hiddenStudentColumns") ?? "").split(",").filter(Boolean),
  );
  hiddenColumns.delete("action");
  const columnWidths: Record<string, string> = {
    studentId: "minmax(0, 1fr)",
    name: "minmax(0, 1fr)",
    department: "minmax(0, 1fr)",
    email: "minmax(0, 1fr)",
    program: "minmax(0, 1fr)",
    academicYear: "minmax(0, 1fr)",
    action: "minmax(72px, 0.65fr)",
  };
  const visibleColumnKeys = Object.keys(columnWidths).filter(
    (key) => !hiddenColumns.has(key),
  );
  const tableGridStyle = {
    gridTemplateColumns: visibleColumnKeys
      .map((key) => columnWidths[key])
      .join(" "),
  };
  const minimumColumnWidths: Record<string, number> = {
    studentId: 140,
    name: 210,
    department: 150,
    email: 210,
    program: 160,
    academicYear: 125,
    action: 80,
  };
  const minimumTableWidth = Math.max(
    420,
    visibleColumnKeys.reduce(
      (total, key) => total + minimumColumnWidths[key],
      0,
    ) + Math.max(0, visibleColumnKeys.length - 1) * 8 + 24,
  );
  const isColumnVisible = (key: string) => !hiddenColumns.has(key);
  const nameStickyOffset = 0;
  const [totalCount, setTotalCount] = useState<number>(
    restoredCache?.totalCount ?? 0,
  );
  const [currentPage, setCurrentPage] = useState<number>(
    restoredCache?.currentPage ?? 1,
  );
  const [jumpPage, setJumpPage] = useState<string>(
    restoredCache?.jumpPage ?? "1",
  );
  const [serverTotalPages, setServerTotalPages] = useState<number>(
    restoredCache?.serverTotalPages ?? 1,
  );
  const [pageSize, setPageSize] = useState<number>(
    restoredCache?.pageSize ?? 10,
  );
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState<boolean>(false);
  const emptyFilters: StudentFilterState = {
    campus: [],
    degree: [],
    department: [],
    program: [],
    academic_year: [],
    enrolled_status: [],
  };
  const [filters, setFilters] = useState<StudentFilterState>(
    restoredCache?.filters ?? emptyFilters,
  );
  const [selectedFilters, setSelectedFilters] = useState<StudentFilterState>(
    restoredCache?.selectedFilters ?? emptyFilters,
  );
  const [filterIds, setFilterIds] = useState<StudentFilterIdState>(
    restoredCache?.filterIds ?? {
      campus: {},
      degree: {},
      department: {},
      program: {},
      academic_year: {},
      enrolled_status: {
        All: "0",
        "ACS Enrolled": "3",
        "Credential Issued": "4",
      },
    },
  );
  const [draftFilters, setDraftFilters] = useState(selectedFilters);
  const apiSearchText = search.trim();
  const selectedFilterIds = {
    int_id: selectedFilters.campus
      .map((label) => filterIds.campus[label])
      .filter(Boolean)
      .join(","),
    semester_id: selectedFilters.degree
      .map((label) => filterIds.degree[label])
      .filter(Boolean)
      .join(","),
    degree_id: selectedFilters.department
      .map((label) => filterIds.department[label])
      .filter(Boolean)
      .join(","),
    program_id: selectedFilters.program
      .map((label) => filterIds.program[label])
      .filter(Boolean)
      .join(","),
    academic_year_id: selectedFilters.academic_year
      .map((label) => filterIds.academic_year[label])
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
  const openDrawer = (record: ManipulatedStudentData) => {
    setSelectedRow(record);
    setOpenActionRowId(null);
    setIsDigitalInfoDrawerOpen(false);
    setIsDrawerOpen(true);
  };

  const getDigitalCardStatusKey = (card: DigitalCardType) =>
    `${selectedRow?.rowKey || selectedRow?.id || "student"}-${card}`;

  const isDigitalCardRevoked = (card: DigitalCardType) =>
    Boolean(revokedDigitalCards[getDigitalCardStatusKey(card)]);

  const isDigitalCardFlipped = (card: DigitalCardType) =>
    Boolean(flippedDigitalCards[getDigitalCardStatusKey(card)]);

  const toggleDigitalCardFlip = (card: DigitalCardType) => {
    const key = getDigitalCardStatusKey(card);
    setFlippedDigitalCards((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const confirmRevokeDigitalCard = () => {
    if (!pendingRevokeCard) return;

    setRevokedDigitalCards((prev) => ({
      ...prev,
      [getDigitalCardStatusKey(pendingRevokeCard)]: true,
    }));
    setPendingRevokeCard(null);
  };

  const renderDigitalCardStatusButton = (
    card: DigitalCardType,
    className: string,
  ) => {
    const isRevoked = isDigitalCardRevoked(card);

    return (
      <button
        type="button"
        disabled={isRevoked}
        onClick={(event) => {
          event.stopPropagation();
          setPendingRevokeCard(card);
        }}
        className={`${className} disabled:cursor-not-allowed disabled:opacity-70`}
      >
        {isRevoked ? "Revoke" : "Active"}
      </button>
    );
  };

  const getDigitalCardTitle = (card: DigitalCardType) => {
    switch (card) {
      case "digitalId":
        return "Digital ID";
      case "pharmacy":
        return "Pharmacy Card";
      case "travel":
        return "Travel Card";
    }
  };

  const getDigitalCardQrValue = (card: DigitalCardType) => {
    const studentId =
      formatStudentId(selectedRow?.data) || selectedRow?.id || "";
    const basePayload = {
      type: getDigitalCardTitle(card),
      studentId,
      name: selectedRow?.name || "",
      department: selectedRow?.department || "",
      program: selectedRow?.data?.program || selectedRow?.program || "",
      academicYear: selectedRow?.data?.academic_year || "",
    };

    if (card === "digitalId") {
      const credential =
        selectedRow?.data?.callback_credential ||
        (Array.isArray(selectedRow?.data?.mdoc_credential)
          ? selectedRow?.data?.mdoc_credential?.[0]?.credentials
          : selectedRow?.data?.mdoc_credential);

      if (typeof credential === "string" && credential.trim()) {
        return credential;
      }
    }

    return JSON.stringify(basePayload);
  };

  const renderDigitalCardBack = (
    card: DigitalCardType,
    backClassName: string,
  ) => (
    <div
      className={`absolute inset-0 flex [backface-visibility:hidden] [transform:rotateY(180deg)] flex-col items-center justify-center rounded-[10px] p-4 text-white shadow-[0_8px_20px_rgba(15,23,42,0.12)] ${backClassName}`}
    >
      <p className="mb-2 text-[12px] font-semibold">
        {getDigitalCardTitle(card)}
      </p>
      <div className="rounded-[10px] bg-white/12 p-2 ring-1 ring-white/25">
        <QRCode
          value={getDigitalCardQrValue(card)}
          size={92}
          level="M"
          bgColor="transparent"
          fgColor="#FFFFFF"
          aria-label={`${getDigitalCardTitle(card)} QR code for ${selectedRow?.name || "student"}`}
        />
      </div>
      <p className="mt-2 max-w-[210px] truncate text-center text-[10px] font-medium text-white/80">
        {formatStudentId(selectedRow?.data) || selectedRow?.id || "--"}
      </p>
    </div>
  );

  const renderFlippableDigitalCard = (
    card: DigitalCardType,
    frontContent: ReactNode,
    backClassName: string,
  ) => (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${getDigitalCardTitle(card)}. Click to ${isDigitalCardFlipped(card) ? "show card details" : "show QR code"}.`}
      onClick={() => toggleDigitalCardFlip(card)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleDigitalCardFlip(card);
        }
      }}
      className="digital-card-float h-[164px] cursor-pointer outline-none [perspective:1000px] focus-visible:ring-2 focus-visible:ring-[#2459D6] focus-visible:ring-offset-2"
    >
      <div
        className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
          isDigitalCardFlipped(card) ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        <div className="absolute inset-0 [backface-visibility:hidden]">
          {frontContent}
        </div>
        {renderDigitalCardBack(card, backClassName)}
      </div>
    </div>
  );

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setOpenActionRowId(null);
  };

  const openDigitalInfoDrawer = async (record: ManipulatedStudentData) => {
    setSelectedRow(record);
    setOpenActionRowId(null);
    setIsDrawerOpen(false);
    setIsDigitalInfoDrawerOpen(true);
    setDigitalInfo(null);
    setFlippedDigitalCards({});

    const studentId = formatStudentId(record.data);
    if (!studentId) return;

    try {
      setIsDigitalInfoLoading(true);
      const response = await client.getMethod(
        `studentdetailwithcredential?student_id=${studentId?.toString()}`,
        token,
      );
      const responseRecord =
        response && typeof response === "object"
          ? (response as Record<string, unknown>)
          : {};
      const responseData = Array.isArray(responseRecord.data)
        ? (responseRecord.data[0] as StudentData | undefined)
        : undefined;
      const mdocCredential = Array.isArray(responseData?.mdoc_credential)
        ? responseData.mdoc_credential[0]?.credentials
        : responseData?.mdoc_credential;
      const responseDigitalInfo = (responseData ?? {}) as unknown as Record<
        string,
        unknown
      >;
      let credentialInfo: Record<string, unknown> = {};

      if (typeof mdocCredential === "string" && mdocCredential.trim()) {
        const parsedCredential = JSON.parse(mdocCredential) as Record<
          string,
          unknown
        >;
        const item = parsedCredential.Item1;
        credentialInfo =
          item && typeof item === "object"
            ? (item as Record<string, unknown>)
            : parsedCredential;
      }

      setDigitalInfo({ ...credentialInfo, ...responseDigitalInfo });
    } catch (error) {
      console.error("Failed to load student mDoc detail:", error);
    } finally {
      setIsDigitalInfoLoading(false);
    }
  };

  const getStudentDetail = async (pageNo = currentPage) => {
    if (!token) {
      setLoader(false);
      return;
    }

    try {
      setLoader(true);
      const params = new URLSearchParams({
        search_text: apiSearchText,
        page_no: String(pageNo),
        record_count: String(pageSize),
      });
      Object.entries(selectedFilterIds).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
      const queryString = params.toString();
      const response: StudentDataResponse = await client.getMethod(
        `studentdetailwithcredential?${queryString}`,
        token,
      );
      const students = findStudentCollection(response);
      const manipulated =
        students?.map((itm, index) => ({
          id: formatStudentId(itm),
          rowKey: [
            pageNo,
            index,
            itm?.stud_id,
            itm?.student_id,
            formatStudentId(itm),
          ]
            .filter((value) => value != null && String(value).trim() !== "")
            .join("-"),
          name: itm?.student_name,
          department: itm?.degree,
          data: itm,
          email: formatEmail(itm),
          phone_number: "--",
          program: (itm?.prog_name || itm?.program || "--") as string,
          academic_year: itm?.academic_year as string,
        })) ?? [];
      const responseTotal = getResponseNumber(
        response,
        ["total_count", "totalCount"],
        manipulated.length,
      );
      setTotalCount(responseTotal);
      setServerTotalPages(
        getResponseNumber(
          response,
          ["total_pages", "totalPages"],
          Math.max(1, Math.ceil(responseTotal / pageSize)),
        ),
      );
      setStudentData(manipulated);
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (!token) return;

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

    previousApiSearchText.current = requestSignature;
    getStudentDetail(currentPage);
  }, [currentPage, pageSize, token, apiSearchText, apiFilterSignature]);

  useEffect(() => {
    if (!token) return;

    const getFilterOptions = async () => {
      try {
        const [
          academicYearResponse,
          sectionResponse,
          degreeResponse,
          programResponse,
          institutionResponse,
        ] = await Promise.all([
          client.getMethod("academicyear", token),
          client.getMethod("section", token),
          client.getMethod("degree", token),
          client.getMethod("program", token),
          client.getMethod("institution", token),
        ]);

        setFilters({
          academic_year: getMasterDataOptions(academicYearResponse, [
            "acad_yr",
            "academic_year",
            "academicYear",
            "academic_year_name",
            "year",
            "name",
            "label",
          ]),
          degree: getMasterDataOptions(sectionResponse, [
            "section_name",
            "sectionName",
            "section",
            "name",
            "label",
          ]),
          department: getMasterDataOptions(degreeResponse, [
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
          program: getMasterDataOptions(programResponse, [
            "program_name",
            "programName",
            "program",
            "name",
            "label",
          ]),
          campus: getMasterDataOptions(institutionResponse, [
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
          enrolled_status: ["All", "ACS Enrolled", "Credential Issued"],
        });
        setFilterIds({
          academic_year: getMasterDataIdMap(
            academicYearResponse,
            [
              "acad_yr",
              "academic_year",
              "academicYear",
              "academic_year_name",
              "year",
              "name",
              "label",
            ],
            [
              "academic_year_id",
              "academicYearId",
              "acad_yr_id",
              "acadYrId",
              "year_id",
              "id",
            ],
          ),
          degree: getMasterDataIdMap(
            sectionResponse,
            ["section_name", "sectionName", "section", "name", "label"],
            [
              "semester_id",
              "semesterId",
              "section_id",
              "sectionId",
              "sec_id",
              "id",
            ],
          ),
          department: getMasterDataIdMap(
            degreeResponse,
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
          program: getMasterDataIdMap(
            programResponse,
            ["program_name", "programName", "program", "name", "label"],
            ["program_id", "programId", "prog_id", "id"],
          ),
          campus: getMasterDataIdMap(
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
          enrolled_status: {
            All: "0",
            "ACS Enrolled": "3",
            "Credential Issued": "4",
          },
        });
      } catch (error) {
        console.error("Failed to load student filter options:", error);
      }
    };

    getFilterOptions();
  }, [token]);

  useEffect(() => {
    setJumpPage(String(currentPage));
  }, [currentPage]);

  useEffect(() => {
    let animationFrame: number;
    let closeTimer: ReturnType<typeof setTimeout>;

    if (isDrawerOpen) {
      setIsDrawerVisible(true);
      animationFrame = window.requestAnimationFrame(() => {
        setIsDrawerAnimating(true);
      });
    } else {
      setIsDrawerAnimating(false);
      closeTimer = setTimeout(() => {
        setIsDrawerVisible(false);
      }, 300);
    }

    return () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      if (closeTimer) {
        clearTimeout(closeTimer);
      }
    };
  }, [isDrawerOpen]);

  const filteredStudents = studentStateData ?? [];
  const totalStudents = totalCount;
  const totalPages = Math.max(1, serverTotalPages);
  const startIndex = filteredStudents.length ? (currentPage - 1) * pageSize : 0;
  const visibleStudents = filteredStudents;
  const pageNumbers = Array.from(
    { length: Math.min(3, totalPages) },
    (_, index) =>
      Math.max(1, Math.min(currentPage - 1, totalPages - 2)) + index,
  ).filter((page, index, pages) => pages.indexOf(page) === index);
  const lastVisiblePage = pageNumbers[pageNumbers.length - 1] ?? 1;
  const shouldShowEllipsis = lastVisiblePage < totalPages - 1;
  const shouldShowLastPage = !pageNumbers.includes(totalPages);
  const activeFilterCount = Object.values(draftFilters).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );
  const rangeStart = visibleStudents.length ? startIndex + 1 : 0;
  const rangeEnd = visibleStudents.length
    ? Math.min(startIndex + visibleStudents.length, totalStudents)
    : 0;
  const pageSizeOptions = Array.from(
    new Set([10, 20, 50, 100, totalCount].filter((size) => size > 0)),
  ).sort((a, b) => a - b);
  const getDigitalInfoValue = (...keys: string[]) => {
    const value = keys
      .map((key) => digitalInfo?.[key])
      .find(
        (candidate) =>
          typeof candidate === "string" || typeof candidate === "number",
      );
    return value == null || String(value).trim() === ""
      ? undefined
      : String(value);
  };
  const getStudentDataValue = (...keys: string[]) => {
    const data = selectedRow?.data as Record<string, unknown> | undefined;
    const value = keys
      .map((key) => data?.[key])
      .find(
        (candidate) =>
          typeof candidate === "string" || typeof candidate === "number",
      );
    return value == null || String(value).trim() === ""
      ? undefined
      : String(value);
  };
  const formatYesNo = (value: unknown, fallback = false) => {
    if (value == null || String(value).trim() === "") {
      return fallback ? "Yes" : "No";
    }

    const normalizedValue = String(value).trim().toLowerCase();
    return ["yes", "true", "1", "saved", "enrolled", "active"].includes(
      normalizedValue,
    )
      ? "Yes"
      : "No";
  };
  const digitalInfoRows = selectedRow
    ? [
        // [
        //   "Photo saved",
        //   formatYesNo(
        //     digitalInfo?.photo_saved ??
        //       digitalInfo?.photoSaved ??
        //       selectedRow.data?.photo_saved,
        //   ),
        // ],
        [
          "Enrolled",
          formatYesNo(
            digitalInfo?.acs_enrolled ??
              digitalInfo?.enrolled ??
              digitalInfo?.enrol_status ??
              getStudentDataValue("acs_enrolled") ??
              selectedRow.data?.enrolled,
          ),
        ],
        [
          "Credential saved",
          formatYesNo(
            digitalInfo?.credential_issued ??
              digitalInfo?.credential_saved ??
              digitalInfo?.credentialSaved ??
              getStudentDataValue("credential_issued") ??
              selectedRow.data?.credential_saved,
            Boolean(
              selectedRow.data?.callback_credential ||
              (Array.isArray(selectedRow.data?.mdoc_credential)
                ? selectedRow.data.mdoc_credential.length
                : selectedRow.data?.mdoc_credential),
            ),
          ),
        ],
        [
          "Enroll date",
          getDigitalInfoValue(
            "acs_enrolled_date",
            "enroll_date",
            "enrol_date",
            "enrolled_date",
            "enrollment_date",
            "enrolment_date",
            "enrollmentDate",
            "date_of_enrollment",
          ) ||
            getStudentDataValue(
              "acs_enrolled_date",
              "enroll_date",
              "enrol_date",
              "enrolled_date",
              "enrollment_date",
              "enrolment_date",
              "enrollmentDate",
              "date_of_enrollment",
            ),
        ],
        [
          "Credential issue date",
          getDigitalInfoValue(
            "credential_issue_date",
            "credentialIssueDate",
            "credential_issued_date",
            "credentialIssuedDate",
            "issue_date",
            "issueDate",
            "issued_date",
          ) ||
            getStudentDataValue(
              "credential_issue_date",
              "credentialIssueDate",
              "credential_issued_date",
              "credentialIssuedDate",
              "issue_date",
              "issueDate",
              "issued_date",
            ),
        ],
      ]
    : [];

  useEffect(() => {
    const openFilter = () => {
      setDraftFilters({
        campus: [...selectedFilters.campus],
        degree: [...selectedFilters.degree],
        department: [...selectedFilters.department],
        program: [...selectedFilters.program],
        academic_year: [...selectedFilters.academic_year],
        enrolled_status: [...selectedFilters.enrolled_status],
      });
      setIsFilterDrawerOpen(true);
    };
    window.addEventListener("admin-student-open-filter", openFilter);

    return () =>
      window.removeEventListener("admin-student-open-filter", openFilter);
  }, [selectedFilters]);

  useEffect(() => {
    const escapeCsvValue = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;
    const exportCsv = () => {
      const headers = [
        "Student ID",
        "Name",
        "Department",
        "Email",
        "Campus",
        "Program",
        "Academic Year",
        "Status",
      ];
      const rows = filteredStudents.map((student) => [
        formatStudentId(student.data) || student.id,
        student.name,
        student.department,
        student.email || "--",
        student.data?.campus || "--",
        student.data?.program || "--",
        student.data?.academic_year || "--",
        "Active",
      ]);
      const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsvValue).join(","))
        .join("\r\n");
      const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `student-information-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    };

    window.addEventListener("admin-student-export", exportCsv);
    return () => window.removeEventListener("admin-student-export", exportCsv);
  }, [filteredStudents]);

  const getStudentApiId = (student: ManipulatedStudentData) =>
    student.data?.student_id?.toString() || "";
  const getStudentNetId = (student: ManipulatedStudentData) =>
    student.data?.netid?.toString() || formatStudentId(student.data);
  const getStudentName = (student: ManipulatedStudentData) =>
    student?.data?.student_name?.toString() || student.name;

  const preserveStudentInfoState = () => {
    studentInfoNavigationCache = {
      students: studentStateData,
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

  const openStudentAttendance = (student: ManipulatedStudentData) => {
    preserveStudentInfoState();
    setOpenActionRowId(null);
    setIsDrawerOpen(false);
    setIsDigitalInfoDrawerOpen(false);
    navigate(
      `/admin/dashboard/studentInfo/attendance?studentID=${encodeURIComponent(
        getStudentApiId(student),
      )}&studentName=${encodeURIComponent(
        getStudentName(student),
      )}&studentNetId=${encodeURIComponent(
        getStudentNetId(student),
      )}&studentDepartment=${encodeURIComponent(student.department || "--")}`,
      { state: { fromStudentInfo: true } },
    );
  };

  const openStudentTimetable = (student: ManipulatedStudentData) => {
    preserveStudentInfoState();
    setOpenActionRowId(null);
    setIsDrawerOpen(false);
    setIsDigitalInfoDrawerOpen(false);
    navigate(
      `/admin/dashboard/studentInfo/timetable?studentID=${encodeURIComponent(
        getStudentApiId(student),
      )}&studentName=${encodeURIComponent(
        getStudentName(student),
      )}&studentNetId=${encodeURIComponent(
        getStudentNetId(student),
      )}&studentDepartment=${encodeURIComponent(student.department || "--")}`,
      { state: { fromStudentInfo: true } },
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
  return (
    <div className="relative h-full min-h-full bg-[#F4F5F7]">
      <main className="h-full p-0">
        <section className="flex min-h-full w-full flex-col overflow-hidden rounded-[10px] border border-[#E0E4ED] bg-white">
          <div className="student-table-scroll flex min-h-0 w-full flex-1 overflow-x-auto">
            <div className="flex min-h-full w-full flex-col" style={{ minWidth: `${minimumTableWidth}px` }}>
              <div
                style={tableGridStyle}
                className="grid h-[36px] items-center gap-2 border-b border-[#EAECEF] bg-[#FAFAFB] px-3 text-[11px] font-semibold uppercase tracking-[0.03em] text-[#747782]"
              >
                {isColumnVisible("studentId") && (
                  <span className="sticky left-0 z-20 flex h-full min-w-0 items-center truncate bg-[#FAFAFB] pl-6">
                    Student ID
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
                {isColumnVisible("program") && (
                  <span className="min-w-0 truncate">Program</span>
                )}
                {isColumnVisible("academicYear") && (
                  <span className="min-w-0 truncate text-center">
                    Academic Year
                  </span>
                )}
                {/* {isColumnVisible("status") && (
                  <span className="min-w-0 truncate">Status</span>
                )} */}
                {isColumnVisible("action") && (
                  <span className="min-w-0 truncate text-center">Action</span>
                )}
              </div>

              <div className="min-h-[460px] flex-1">
                {loader ? (
                  <div className="flex h-full min-h-[460px] items-center justify-center text-[12px] text-[#697386]">
                    Loading students...
                  </div>
                ) : visibleStudents.length ? (
                  visibleStudents.map((student) => (
                    <div
                      key={student.rowKey}
                      style={tableGridStyle}
                      className="grid h-[46px] items-center gap-2 border-b border-[#EAECEF] px-3 text-[12px] text-[#202124]"
                    >
                      {isColumnVisible("studentId") && (
                        <span
                          className="sticky left-0 z-10 flex h-full min-w-0 items-center truncate bg-white pl-6"
                          title={formatStudentId(student.data)}
                        >
                          {formatStudentId(student.data)}
                        </span>
                      )}
                      {isColumnVisible("name") && (
                        <span
                          style={{ left: `${nameStickyOffset}px` }}
                          className="sticky z-10 flex h-full min-w-0 items-center gap-3 bg-white shadow-[5px_0_7px_-7px_rgba(15,23,42,0.55)]"
                        >
                          <span className="h-[28px] w-[28px] shrink-0 rounded-full bg-[#EAF0FF] flex items-center justify-center text-[11px] font-semibold text-[#2459D6]">
                            {getInitials(student.name)}
                          </span>
                          <span
                            className="min-w-0 truncate font-medium"
                            title={student.name}
                          >
                            {student.name}
                          </span>
                        </span>
                      )}
                      {isColumnVisible("department") && (
                        <span className="min-w-0">
                          <span
                            className={`inline-flex max-w-full h-[25px] items-center rounded-[6px] px-2 text-[11px] font-semibold ${getDepartmentBadgeClass(
                              student.department,
                            )}`}
                            title={student.department}
                          >
                            <span className="truncate">
                              {student.department}
                            </span>
                          </span>
                        </span>
                      )}
                      {isColumnVisible("email") && (
                        <span
                          className="min-w-0 truncate"
                          title={student.email || "--"}
                        >
                          {student.email || "--"}
                        </span>
                      )}
                      {isColumnVisible("program") && (
                        <span
                          className="min-w-0 truncate"
                          title={student.program || "--"}
                        >
                          {student.program || "--"}
                        </span>
                      )}
                      {isColumnVisible("academicYear") && (
                        <span
                          className="min-w-0 truncate text-center"
                          title={student.data?.academic_year || "--"}
                        >
                          {student.data?.academic_year || "--"}
                        </span>
                      )}
                      {/* {isColumnVisible("status") && (
                        <span>
                          <span className="inline-flex h-[25px] items-center gap-1.5 rounded-full bg-[#DFF8ED] px-2.5 text-[11px] font-semibold text-[#00956B]">
                            <span className="h-[6px] w-[6px] rounded-full bg-[#00956B]" />
                            Active
                          </span>
                        </span>
                      )} */}
                      {isColumnVisible("action") && (
                        <span className="flex h-[40px] items-center justify-center">
                          <Popover
                            key={student.rowKey}
                            trigger="click"
                            placement="bottomRight"
                            destroyOnHidden
                            open={openActionRowId === student.rowKey}
                            onOpenChange={(open) => {
                              if (open) {
                                setIsDrawerOpen(false);
                                setIsDigitalInfoDrawerOpen(false);
                              }
                              setOpenActionRowId(open ? student.rowKey : null);
                            }}
                            content={
                              <div className="flex min-w-[160px] flex-col p-1">
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    openDrawer(student);
                                  }}
                                  className="flex h-[34px] w-full items-center gap-2 border-b border-[#E2E4EA] px-2 text-left text-[12px] text-[#202124] hover:bg-[#F7F8FB]"
                                  aria-label={`Open profile for ${student.name}`}
                                >
                                  <PanelRightOpen
                                    className="text-[#111827]"
                                    size={16}
                                    strokeWidth={2.2}
                                  />
                                  Profile
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    openDigitalInfoDrawer(student);
                                  }}
                                  className="flex h-[34px] w-full items-center gap-2 border-b border-[#E2E4EA] px-2 text-left text-[12px] text-[#202124] hover:bg-[#EDF4FF]"
                                  aria-label={`Open digital profile for ${student.name}`}
                                >
                                  <CreditCard
                                    className="text-[#2459D6]"
                                    size={16}
                                    strokeWidth={2.2}
                                  />
                                  Digital Profile
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    openStudentTimetable(student);
                                  }}
                                  className="flex h-[34px] w-full items-center gap-2 border-b border-[#E2E4EA] px-2 text-left text-[12px] text-[#202124] hover:bg-[#F1E6FF]"
                                  aria-label={`View timetable for ${student.name}`}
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
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    openStudentAttendance(student);
                                  }}
                                  className="flex h-[34px] w-full items-center gap-2 px-2 text-left text-[12px] text-[#202124] hover:bg-[#EDF4FF]"
                                  aria-label={`View attendance for ${student.name}`}
                                >
                                  <UserCheck
                                    className="text-[#2459D6]"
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
                              className="h-[32px] w-[38px] rounded-[6px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] hover:border-[#2459D6] hover:text-[#2459D6]"
                              aria-expanded={openActionRowId === student.rowKey}
                              aria-label={`Show actions for ${student.name}`}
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
                    No students found
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="min-h-[44px] px-2.5 py-1.5 flex flex-col gap-1.5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-2 text-[11px] text-[#697386]">
              <p>
                Showing{" "}
                <span className="text-[#202124]">
                  {rangeStart}-{rangeEnd}
                </span>{" "}
                of{" "}
                <span className="text-[#202124]">
                  {totalStudents.toLocaleString()}
                </span>{" "}
                students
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
                      {size === totalCount ? `${size} (All)` : size}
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
                className="h-[30px] w-[30px] rounded-[6px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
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
                className="h-[30px] w-[30px] rounded-[6px] border border-[#CCD3E1] bg-white flex items-center justify-center text-[#747782] disabled:opacity-50"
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
                    if (event.key === "Enter") {
                      goToPage();
                    }
                  }}
                  onBlur={() => {
                    if (!jumpPage) {
                      setJumpPage(String(currentPage));
                    }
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
            <div className="h-[72px] border-b border-[#D9DDE5] bg-[#F7F8FB] px-6 flex items-center justify-between">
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
                  onClick={() => {
                    const clearedFilters: StudentFilterState = {
                      campus: [],
                      degree: [],
                      department: [],
                      program: [],
                      academic_year: [],
                      enrolled_status: [],
                    };
                    setDraftFilters(clearedFilters);
                    setSelectedFilters(clearedFilters);
                    setCurrentPage(1);
                    setJumpPage("1");
                  }}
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
                options={filters.campus}
                selected={draftFilters.campus}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    campus: prev.campus.includes(value)
                      ? prev.campus.filter((v) => v !== value)
                      : [...prev.campus, value],
                  }))
                }
              />

              <FilterSection
                title="Section"
                options={filters.degree}
                selected={draftFilters.degree}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    degree: prev.degree.includes(value)
                      ? prev.degree.filter((v) => v !== value)
                      : [...prev.degree, value],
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
                      ? prev.department.filter((v) => v !== value)
                      : [...prev.department, value],
                  }))
                }
              />

              <FilterSection
                title="Program"
                options={filters.program}
                selected={draftFilters.program}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    program: prev.program.includes(value)
                      ? prev.program.filter((v) => v !== value)
                      : [...prev.program, value],
                  }))
                }
              />

              <FilterSection
                title="Academic Year"
                options={filters.academic_year}
                selected={draftFilters.academic_year}
                onChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    academic_year: prev.academic_year.includes(value)
                      ? []
                      : [value],
                  }))
                }
              />

              <FilterSection
                title="Enrolled Status"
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

            <div className="border-t border-[#E2E4EA] px-4 py-3 flex items-center justify-between gap-2">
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
                    campus: [...draftFilters.campus],
                    degree: [...draftFilters.degree],
                    department: [...draftFilters.department],
                    program: [...draftFilters.program],
                    academic_year: [...draftFilters.academic_year],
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

      {isDrawerVisible && selectedRow && (
        <div className="fixed inset-0 z-40 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close student details overlay"
            className={`absolute inset-0 cursor-default bg-black/25 transition-opacity duration-300 ease-out ${
              isDrawerAnimating ? "opacity-100" : "opacity-0"
            }`}
            onClick={closeDrawer}
          />

          <aside
            className={`relative z-10 flex h-full w-full max-w-full flex-col bg-white shadow-2xl transition-transform duration-300 ease-out will-change-transform sm:max-w-[20vw] sm:min-w-[400px] ${
              isDrawerAnimating ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="h-[64px] border-b border-[#D9DDE5] bg-[#F7F8FB] px-5 flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#101218]">
                Profile
              </h2>
              <button
                type="button"
                className="text-[#101218]"
                onClick={closeDrawer}
                aria-label="Close student details"
              >
                <X size={22} strokeWidth={2.2} />
              </button>
            </div>

            <div className="filter-section-scroll flex-1 overflow-y-auto p-5">
              <div className="flex items-start justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <StudentAvatar
                    student={selectedRow.data}
                    name={selectedRow.name}
                    className="h-[42px] w-[42px] shrink-0 rounded-full"
                    fallbackClassName="bg-[#EAF0FF] flex items-center justify-center text-[15px] font-semibold text-[#2459D6]"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] leading-tight font-medium text-[#202124]">
                      {selectedRow.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[12px] text-[#6B6F79]">
                      {formatStudentId(selectedRow.data) || selectedRow.id}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-0">
                {[
                  [
                    "Institution",
                    selectedRow.data?.institution_name ||
                      selectedRow.data?.institution ||
                      selectedRow.data?.campus,
                  ],
                  ["Department", selectedRow.department],
                  ["Program", selectedRow.data?.program || selectedRow.program],
                  [
                    "Section",
                    selectedRow.data?.section_name || selectedRow.data?.section,
                  ],
                  [
                    "Semester",
                    selectedRow.data?.semester_no || selectedRow.data?.semester,
                  ],
                  ["Academic year", selectedRow.data?.academic_year],
                  [
                    "Student ID",
                    formatStudentId(selectedRow.data) || selectedRow.id,
                  ],
                  ["Application no", selectedRow.data?.application_no],
                  ["Enrollment no", selectedRow.data?.enrollment_no],
                  ["Email ID", selectedRow.email],
                  ["Gender", selectedRow.data?.gender || "Male"],
                  ["Location", "Chennai"],
                  ["Credential status", "Active"],
                  // [
                  //   "mDoc credential",
                  //   Array.isArray(selectedRow.data?.mdoc_credential)
                  //     ? selectedRow.data.mdoc_credential.length > 0
                  //       ? "Available"
                  //       : "Not available"
                  //     : selectedRow.data?.mdoc_credential
                  //       ? "Available"
                  //       : "Not available",
                  // ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex min-h-[43px] items-center justify-between gap-3 border-b border-[#E2E4EA] py-1.5 text-[12px]"
                  >
                    <span className="shrink-0 text-[#62666F]">{label}</span>
                    <span
                      className={`max-w-[58%] truncate text-right font-medium ${
                        label === "Credential status"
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

            <div className="h-[68px] border-t border-[#E2E4EA] px-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeDrawer}
                className="h-[36px] min-w-[96px] rounded-[6px] border border-[#CCD3E1] bg-white text-[12px] font-semibold text-[#1F2430]"
              >
                Close
              </button>
              {/* <button
                type="button"
                className="h-[42px] min-w-[118px] rounded-[7px] border border-[#24d64d] bg-white px-4 text-[14px] font-medium text-[#24d64d]"
              >
                Regenerate
              </button> */}
            </div>
          </aside>
        </div>
      )}

      {isDigitalInfoDrawerOpen && selectedRow && (
        <div className="fixed inset-0 z-40 flex justify-end overflow-hidden">
          <button
            type="button"
            aria-label="Close student digital info overlay"
            className="absolute inset-0 cursor-default bg-black/25"
            onClick={() => {
              setOpenActionRowId(null);
              setIsDigitalInfoDrawerOpen(false);
            }}
          />
          <aside className="relative z-10 flex h-full w-full max-w-[380px] flex-col border-l border-[#D9DDE5] bg-white shadow-2xl">
            <div className="flex h-[68px] items-center justify-between border-b border-[#D9DDE5] bg-[#F7F8FB] px-6">
              <h2 className="text-[16px] font-semibold text-[#101218]">
                Digital Profile
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOpenActionRowId(null);
                  setIsDigitalInfoDrawerOpen(false);
                }}
                className="text-[#101218]"
                aria-label="Close student digital info"
              >
                <X size={22} strokeWidth={2.2} />
              </button>
            </div>
            <div className="filter-section-scroll flex-1 overflow-y-auto p-5">
              {isDigitalInfoLoading ? (
                <div className="flex h-full items-center justify-center text-[13px] text-[#697386]">
                  Loading mDoc details...
                </div>
              ) : (
                <>
                  <section className="bg-white">
                    <div className="flex items-center gap-3 pb-4">
                      <StudentAvatar
                        student={selectedRow.data}
                        name={selectedRow.name}
                        className="h-[48px] w-[48px] shrink-0 rounded-[8px]"
                        fallbackClassName="flex items-center justify-center bg-[#EAF0FF] text-[16px] font-semibold text-[#2459D6]"
                      />
                      <div className="min-w-0">
                        <h3 className="truncate text-[14px] font-semibold text-[#202124]">
                          {selectedRow.name}
                        </h3>
                        <p className="mt-0.5 truncate text-[12px] text-[#697386]">
                          {formatStudentId(selectedRow.data) || selectedRow.id}
                        </p>
                      </div>
                    </div>

                    <div className="mt-1 space-y-0">
                      {digitalInfoRows.map(([label, value]) => (
                        <div
                          key={String(label)}
                          className="flex min-h-[43px] items-center justify-between gap-3 border-b border-[#E2E4EA] py-1.5 text-[12px]"
                        >
                          <span className="shrink-0 text-[#62666F]">
                            {label}
                          </span>
                          <span className="max-w-[58%] truncate text-right font-medium text-[#111318]">
                            {value ? String(value) : "--"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="mt-4 space-y-4 rounded-[10px] border border-[#D9DDE5] bg-white p-4">
                    {renderFlippableDigitalCard(
                      "digitalId",
                      <div className="h-full overflow-hidden rounded-[10px] bg-[linear-gradient(135deg,#2459D6,#173B9C)] p-4 text-white shadow-[0_8px_20px_rgba(36,89,214,0.24)]">
                        <div className="flex items-center justify-between border-b border-white/20 pb-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <StudentAvatar
                              student={selectedRow.data}
                              name={selectedRow.name}
                              className="h-9 w-9 shrink-0 rounded-full"
                              fallbackClassName="flex items-center justify-center bg-white/20 text-[12px] font-semibold"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-semibold">
                                {selectedRow.name}
                              </p>
                              <p className="mt-0.5 text-[10px] text-white/75">
                                {formatStudentId(selectedRow.data) ||
                                  selectedRow.id}
                              </p>
                            </div>
                          </div>
                          {renderDigitalCardStatusButton(
                            "digitalId",
                            "rounded-full bg-white/15 px-2 py-1 text-[9px] font-semibold uppercase",
                          )}
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5">
                          {[
                            [
                              "Institution",
                              selectedRow.data?.institution_name ||
                                selectedRow.data?.institution ||
                                selectedRow.data?.campus,
                            ],
                            [
                              "Program",
                              selectedRow.data?.program || selectedRow.program,
                            ],
                            [
                              "Semester",
                              selectedRow.data?.current_semester ||
                                selectedRow.data?.semester,
                            ],
                            ["Academic year", selectedRow.data?.academic_year],
                          ].map(([label, value]) => (
                            <div key={String(label)} className="min-w-0">
                              <p className="text-[9px] uppercase text-white/65">
                                {label}
                              </p>
                              <p className="mt-0.5 truncate text-[10px] font-medium">
                                {value ? String(value) : "--"}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>,
                      "bg-[linear-gradient(135deg,#2459D6,#173B9C)]",
                    )}

                    {renderFlippableDigitalCard(
                      "pharmacy",
                      <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#0E86A0] p-4 text-white shadow-[0_8px_20px_rgba(15,23,42,0.18)]">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_62%_48%,rgba(255,255,255,0.22)_0_0,transparent_34%)] opacity-60" />
                        <div className="absolute left-[40%] top-[18%] h-[46%] w-[34%] -rotate-[28deg] rounded-[50%] bg-white/20" />
                        <div className="relative z-10 flex h-full flex-col justify-between">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[13px] font-bold tracking-[0.04em]">
                              PHARMACY CARD
                            </p>
                            {renderDigitalCardStatusButton(
                              "pharmacy",
                              "rounded-full bg-white/20 px-2 py-1 text-[8px] font-semibold uppercase",
                            )}
                          </div>
                          <div>
                            <p className="text-[15px] font-bold tracking-[0.04em]">
                              {selectedRow.name || "Student"}
                            </p>
                            <p className="mt-1 text-[12px] font-semibold text-white/80">
                              {formatStudentId(selectedRow.data) ||
                                selectedRow.id}
                            </p>
                          </div>
                          <div className="flex items-end justify-between gap-4">
                            <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2">
                              {[
                                [
                                  "Institution",
                                  selectedRow.data?.institution_name ||
                                    selectedRow.data?.institution ||
                                    selectedRow.data?.campus,
                                ],
                                [
                                  "Program",
                                  selectedRow.data?.program ||
                                    selectedRow.program,
                                ],
                                [
                                  "Semester",
                                  selectedRow.data?.current_semester ||
                                    selectedRow.data?.semester,
                                ],
                                [
                                  "Academic year",
                                  selectedRow.data?.academic_year,
                                ],
                              ].map(([label, value]) => (
                                <div key={String(label)} className="min-w-0">
                                  <p className="text-[8px] uppercase text-white/65">
                                    {label}
                                  </p>
                                  <p className="mt-0.5 truncate text-[9px] font-medium">
                                    {value ? String(value) : "--"}
                                  </p>
                                </div>
                              ))}
                            </div>
                            <div className="text-right">
                              <p className="text-[16px] font-bold leading-none">
                                Apollo
                              </p>
                              <p className="text-[8px] font-semibold tracking-[0.12em]">
                                HOSPITALS
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>,
                      "bg-[#0E86A0]",
                    )}

                    {renderFlippableDigitalCard(
                      "travel",
                      <div className="relative h-full w-full overflow-hidden rounded-[10px] bg-[#116FB2] p-4 text-white shadow-[0_8px_20px_rgba(15,23,42,0.18)]">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(0,126,196,0.92),rgba(10,95,160,0.72))]" />
                        <div className="absolute bottom-0 left-0 h-[72%] w-[45%] rounded-tr-[42px] bg-white/24" />
                        <div className="absolute bottom-0 left-[28%] h-[86%] w-[18%] bg-white/18" />
                        <div className="absolute bottom-0 right-[18%] h-[58%] w-[44%] rounded-t-full border-[18px] border-white/18" />
                        <div className="absolute bottom-0 right-0 h-[88%] w-[15%] bg-white/22" />
                        <div className="absolute bottom-0 left-[38%] h-[28%] w-[54%] skew-x-[-18deg] rounded-t-[28px" />
                        <div className="absolute bottom-[10%] left-[54%] h-[10px] w-[62px] rounded-full bg-[#2459D6]" />
                        <div className="absolute bottom-[10%] right-[22%] h-[26px] w-[26px] rounded-full " />
                        <div className="relative z-10 flex h-full flex-col justify-between">
                          <div className="flex items-start justify-between gap-3">
                            <p className="font-serif text-[16px] font-bold">
                              Travel Card
                            </p>
                            {renderDigitalCardStatusButton(
                              "travel",
                              "rounded-full bg-white/20 px-2 py-1 text-[8px] font-semibold uppercase",
                            )}
                          </div>
                          <div>
                            <p className="truncate text-[14px] font-semibold tracking-[0.06em]">
                              {selectedRow.name || "Student"}
                            </p>
                            <p className="mt-1 text-[12px] font-semibold text-white/80">
                              {formatStudentId(selectedRow.data) ||
                                selectedRow.id}
                            </p>
                          </div>
                          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
                            {[
                              [
                                "Institution",
                                selectedRow.data?.institution_name ||
                                  selectedRow.data?.institution ||
                                  selectedRow.data?.campus,
                              ],
                              [
                                "Program",
                                selectedRow.data?.program ||
                                  selectedRow.program,
                              ],
                              [
                                "Semester",
                                selectedRow.data?.current_semester ||
                                  selectedRow.data?.semester,
                              ],
                              [
                                "Academic year",
                                selectedRow.data?.academic_year,
                              ],
                            ].map(([label, value]) => (
                              <div key={String(label)} className="min-w-0">
                                <p className="text-[8px] uppercase text-white/65">
                                  {label}
                                </p>
                                <p className="mt-0.5 truncate text-[9px] font-medium">
                                  {value ? String(value) : "--"}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>,
                      "bg-[#116FB2]",
                    )}
                  </section>
                </>
              )}
            </div>
            <div className="flex h-[72px] items-center justify-end border-t border-[#E2E4EA] px-6">
              <button
                type="button"
                onClick={() => {
                  setOpenActionRowId(null);
                  setIsDigitalInfoDrawerOpen(false);
                }}
                className="h-[38px] min-w-[100px] rounded-[7px] border border-[#CCD3E1] bg-white text-[13px] font-semibold text-[#1F2430]"
              >
                Close
              </button>
            </div>
          </aside>
        </div>
      )}

      <Modal
        open={Boolean(pendingRevokeCard)}
        title="Confirm revoke"
        okText="Revoke"
        cancelText="Cancel"
        onOk={confirmRevokeDigitalCard}
        onCancel={() => setPendingRevokeCard(null)}
        centered
      >
        <p>Are you sure you want to revoke?</p>
      </Modal>
    </div>
  );
};

export default AdminStudentInfo;
