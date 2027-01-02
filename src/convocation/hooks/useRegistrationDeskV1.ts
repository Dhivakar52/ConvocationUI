import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { message } from "antd";
import type { RootState } from "../../redux/store";
import { REGISTRATION_DESK_LOOKUP_IDS } from "../../constants/loginConstants";
import {
  getConvocationAdminRegDashboardV1,
  getConvocationDegreeProgram,
  getConvocationLookup,
  type ConvocationAdminRegDashboardV1Params,
} from "../../services/servicesApi";
import type { TableSortState } from "../../common/Datatable";
import type { ModuleFilterField } from "../../common/StandardModuleTable";
import {
  parseDegreeDropdownOptions,
  parseLookupDropdownOptions,
  type SelectOptionItem,
} from "../utils/regDashboardV1";
import {
  buildDeskDropdownOptions,
  EMPTY_REGISTRATION_DESK_KPI,
  parseRegistrationDeskGrid,
  parseRegistrationDeskKpi,
  parseRegistrationDeskTotalCount,
  resolveRegistrationDeskSortParams,
  type RegistrationDeskKpi,
  type RegistrationDeskStudentRow,
} from "../utils/regDeskV1";

interface DeskLookupOptionsState {
  studyMode: SelectOptionItem[];
  breakfast: SelectOptionItem[];
  lunch: SelectOptionItem[];
  hallEntry: SelectOptionItem[];
  kitIssue: SelectOptionItem[];
}

const EMPTY_DESK_LOOKUPS: DeskLookupOptionsState = {
  studyMode: [],
  breakfast: [],
  lunch: [],
  hallEntry: [],
  kitIssue: [],
};

interface DeskQueryState {
  pageNo: number;
  pageSize: number;
  searchText: string;
  filters: Record<string, string>;
  sortState: TableSortState | null;
}

const parsePositiveId = (val: string | undefined): number | undefined => {
  if (!val || val.trim() === "") return undefined;
  const num = Number(val);
  return Number.isInteger(num) && num > 0 ? num : undefined;
};

const areFilterMapsEqual = (
  a: Record<string, string>,
  b: Record<string, string>,
): boolean => {
  const keysA = Object.keys(a).filter((k) => a[k] && a[k].trim() !== "");
  const keysB = Object.keys(b).filter((k) => b[k] && b[k].trim() !== "");
  if (keysA.length !== keysB.length) return false;
  return keysA.every((k) => a[k] === b[k]);
};

export function useRegistrationDeskV1() {
  const authState = useSelector((state: RootState) => state.authSlice);
  const { token, userid, emp_id, userDetails } = authState;
  const effectiveUserId =
    userid || userDetails?.userId || userDetails?.userRefId || emp_id || "";

  const [kpi, setKpi] = useState<RegistrationDeskKpi>(
    EMPTY_REGISTRATION_DESK_KPI,
  );
  const [students, setStudents] = useState<RegistrationDeskStudentRow[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [degreeOptions, setDegreeOptions] = useState<SelectOptionItem[]>([]);
  const [lookupOptions, setLookupOptions] =
    useState<DeskLookupOptionsState>(EMPTY_DESK_LOOKUPS);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);

  const [queryState, setQueryState] = useState<DeskQueryState>({
    pageNo: 1,
    pageSize: 10,
    searchText: "",
    filters: {},
    sortState: null,
  });

  const loadedFiltersTokenRef = useRef<string | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const tokenKey = token || "";
    if (loadedFiltersTokenRef.current === tokenKey) return;

    let cancelled = false;

    const loadFilterOptions = async () => {
      setIsLoadingFilters(true);
      try {
        const results = await Promise.allSettled([
          getConvocationDegreeProgram({ isdegree: true }, token || undefined),
          getConvocationLookup(
            REGISTRATION_DESK_LOOKUP_IDS.STUDY_MODE,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DESK_LOOKUP_IDS.BREAKFAST_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DESK_LOOKUP_IDS.LUNCH_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DESK_LOOKUP_IDS.HALL_ENTRY_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DESK_LOOKUP_IDS.KIT_ISSUE_STATUS,
            token || undefined,
          ),
        ]);

        if (cancelled) return;

        const [
          degreeRes,
          studyModeRes,
          breakfastRes,
          lunchRes,
          hallEntryRes,
          kitIssueRes,
        ] = results;

        setDegreeOptions(
          degreeRes.status === "fulfilled"
            ? parseDegreeDropdownOptions(degreeRes.value)
            : [],
        );

        setLookupOptions({
          studyMode:
            studyModeRes.status === "fulfilled"
              ? parseLookupDropdownOptions(studyModeRes.value)
              : [],
          breakfast:
            breakfastRes.status === "fulfilled"
              ? parseLookupDropdownOptions(breakfastRes.value)
              : [],
          lunch:
            lunchRes.status === "fulfilled"
              ? parseLookupDropdownOptions(lunchRes.value)
              : [],
          hallEntry:
            hallEntryRes.status === "fulfilled"
              ? parseLookupDropdownOptions(hallEntryRes.value)
              : [],
          kitIssue:
            kitIssueRes.status === "fulfilled"
              ? parseLookupDropdownOptions(kitIssueRes.value)
              : [],
        });

        if (results.every((r) => r.status === "fulfilled")) {
          loadedFiltersTokenRef.current = tokenKey;
        }
      } catch (err) {
        if (cancelled) return;
        message.error(
          err instanceof Error
            ? err.message
            : "Failed to load Registration Desk filter options.",
        );
      } finally {
        if (!cancelled) {
          setIsLoadingFilters(false);
        }
      }
    };

    void loadFilterOptions();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const buildApiParams = useCallback(
    (
      override?: Partial<
        Pick<
          ConvocationAdminRegDashboardV1Params,
          "p_page_no" | "p_record_count"
        >
      >,
    ): ConvocationAdminRegDashboardV1Params => {
      const sortParams = resolveRegistrationDeskSortParams(queryState.sortState);
      return {
        p_user_id: effectiveUserId,
        p_page_no: override?.p_page_no ?? queryState.pageNo,
        p_record_count: override?.p_record_count ?? queryState.pageSize,
        p_search_text: queryState.searchText,
        p_deg_id: parsePositiveId(queryState.filters.p_deg_id),
        p_study_mode_id: parsePositiveId(queryState.filters.p_study_mode_id),
        p_breakfast_status_id: parsePositiveId(
          queryState.filters.p_breakfast_status_id,
        ),
        p_lunch_status_id: parsePositiveId(
          queryState.filters.p_lunch_status_id,
        ),
        p_hall_entry_status_id: parsePositiveId(
          queryState.filters.p_hall_entry_status_id,
        ),
        p_kit_issue_status_id: parsePositiveId(
          queryState.filters.p_kit_issue_status_id,
        ),
        ...sortParams,
      };
    },
    [effectiveUserId, queryState],
  );

  const fetchDeskData = useCallback(async () => {
    if (!effectiveUserId) {
      setKpi(EMPTY_REGISTRATION_DESK_KPI);
      setStudents([]);
      setTotalRecords(0);
      setIsLoading(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await getConvocationAdminRegDashboardV1(
        buildApiParams(),
        token || undefined,
      );
      if (requestIdRef.current !== requestId) return;

      const parsedRows = parseRegistrationDeskGrid(response);
      setKpi(parseRegistrationDeskKpi(response));
      setStudents(parsedRows);
      setTotalRecords(
        parseRegistrationDeskTotalCount(response, parsedRows.length),
      );
      setHasLoadedOnce(true);
    } catch (err) {
      if (requestIdRef.current !== requestId) return;
      const errMsg =
        err instanceof Error
          ? err.message
          : "Failed to load Registration Desk data.";
      setError(errMsg);
      setStudents([]);
      setTotalRecords(0);
      message.error(errMsg);
    } finally {
      if (requestIdRef.current === requestId) {
        setIsLoading(false);
      }
    }
  }, [effectiveUserId, buildApiParams, token]);

  useEffect(() => {
    void fetchDeskData();
    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchDeskData]);

  const handleSearchChange = useCallback((value: string) => {
    setQueryState((prev) => {
      if (prev.searchText === value && prev.pageNo === 1) return prev;
      return {
        ...prev,
        searchText: value,
        pageNo: 1,
      };
    });
  }, []);

  const handlePageChange = useCallback((nextPage: number) => {
    const safePage = Math.max(1, nextPage);
    setQueryState((prev) => {
      if (prev.pageNo === safePage) return prev;
      return {
        ...prev,
        pageNo: safePage,
      };
    });
  }, []);

  const handlePageSizeChange = useCallback((nextSize: number) => {
    const safeSize = Math.max(1, nextSize);
    setQueryState((prev) => {
      if (prev.pageSize === safeSize && prev.pageNo === 1) return prev;
      return {
        ...prev,
        pageSize: safeSize,
        pageNo: 1,
      };
    });
  }, []);

  const handleFiltersChange = useCallback(
    (nextFilters: Record<string, string>) => {
      setQueryState((prev) => {
        if (areFilterMapsEqual(prev.filters, nextFilters) && prev.pageNo === 1) {
          return prev;
        }
        return {
          ...prev,
          filters: nextFilters,
          pageNo: 1,
        };
      });
    },
    [],
  );

  const handleSortChange = useCallback((nextSort: TableSortState | null) => {
    setQueryState((prev) => ({
      ...prev,
      sortState: nextSort,
      pageNo: 1,
    }));
  }, []);

  const fetchAllMatchingForExport = useCallback(async (): Promise<
    RegistrationDeskStudentRow[]
  > => {
    if (!effectiveUserId) return [];
    const exportCount = Math.max(totalRecords, students.length, 100000);
    const response = await getConvocationAdminRegDashboardV1(
      buildApiParams({
        p_page_no: 1,
        p_record_count: exportCount,
      }),
      token || undefined,
    );
    return parseRegistrationDeskGrid(response);
  }, [effectiveUserId, totalRecords, students.length, buildApiParams, token]);

  const filterFields = useMemo<ModuleFilterField[]>(
    () => [
      {
        label: "Study Mode",
        key: "p_study_mode_id",
        type: "select",
        options: buildDeskDropdownOptions(lookupOptions.studyMode),
        loading: isLoadingFilters,
        placeholder: isLoadingFilters
          ? "Loading study modes..."
          : "Select Study Mode...",
      },
      {
        label: "Degree",
        key: "p_deg_id",
        type: "select",
        options: buildDeskDropdownOptions(degreeOptions),
        loading: isLoadingFilters,
        placeholder: isLoadingFilters
          ? "Loading degrees..."
          : "Select Degree...",
      },
      {
        label: "Breakfast",
        key: "p_breakfast_status_id",
        type: "select",
        options: buildDeskDropdownOptions(lookupOptions.breakfast),
        loading: isLoadingFilters,
        placeholder: "Select Breakfast...",
      },
      {
        label: "Lunch",
        key: "p_lunch_status_id",
        type: "select",
        options: buildDeskDropdownOptions(lookupOptions.lunch),
        loading: isLoadingFilters,
        placeholder: "Select Lunch...",
      },
      {
        label: "Auditorium Entry",
        key: "p_hall_entry_status_id",
        type: "select",
        options: buildDeskDropdownOptions(lookupOptions.hallEntry),
        loading: isLoadingFilters,
        placeholder: "Select Auditorium Entry...",
      },
      {
        label: "Academic Gown",
        key: "p_kit_issue_status_id",
        type: "select",
        options: buildDeskDropdownOptions(lookupOptions.kitIssue),
        loading: isLoadingFilters,
        placeholder: "Select Academic Gown...",
      },
    ],
    [degreeOptions, lookupOptions, isLoadingFilters],
  );

  return {
    kpi,
    students,
    totalRecords,
    isLoading,
    hasLoadedOnce,
    error,
    searchText: queryState.searchText,
    pageNo: queryState.pageNo,
    pageSize: queryState.pageSize,
    sortState: queryState.sortState,
    filterFields,
    handleSearchChange,
    handlePageChange,
    handlePageSizeChange,
    handleFiltersChange,
    handleSortChange,
    fetchAllMatchingForExport,
    refetch: fetchDeskData,
  };
}
