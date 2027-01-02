import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { message } from "antd";
import type { RootState } from "../../redux/store";
import { REGISTRATION_DASHBOARD_LOOKUP_IDS } from "../../constants/loginConstants";
import {
  getConvocationAdminRegDashboardV1,
  getConvocationDegreeProgram,
  getConvocationLookup,
  type ConvocationAdminRegDashboardV1Params,
} from "../../services/servicesApi";
import type { TableSortState } from "../../common/Datatable";
import type { ModuleFilterField } from "../../common/StandardModuleTable";
import {
  EMPTY_REGISTRATION_KPI,
  parseDashboardKpi,
  parseDegreeDropdownOptions,
  parseLookupDropdownOptions,
  parseStudentGrid,
  parseTotalCount,
  resolveApiSortParams,
  withAllOption,
  type RegistrationDashboardKpi,
  type RegistrationStudentRow,
  type SelectOptionItem,
} from "../utils/regDashboardV1";

interface LookupOptionsState {
  studyMode: SelectOptionItem[];
  photoAvailable: SelectOptionItem[];
  loginStatus: SelectOptionItem[];
  faceVerifiedStatus: SelectOptionItem[];
  paymentStatus: SelectOptionItem[];
  guestStatus: SelectOptionItem[];
  noOfQueries: SelectOptionItem[];
}

const EMPTY_LOOKUPS: LookupOptionsState = {
  studyMode: [],
  photoAvailable: [],
  loginStatus: [],
  faceVerifiedStatus: [],
  paymentStatus: [],
  guestStatus: [],
  noOfQueries: [],
};

interface TableQueryState {
  pageNo: number;
  pageSize: number;
  searchText: string;
  filters: Record<string, string>;
  sortState: TableSortState | null;
}

export interface UseRegistrationDashboardV1Options {
  enabled?: boolean;
  initialPageSize?: number;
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

export function useRegistrationDashboardV1({
  enabled = true,
  initialPageSize = 10,
}: UseRegistrationDashboardV1Options = {}) {
  const authState = useSelector((state: RootState) => state.authSlice);
  const { token, userid, emp_id, userDetails } = authState;
  const effectiveUserId =
    userid || userDetails?.userId || userDetails?.userRefId || emp_id || "";

  const [kpi, setKpi] = useState<RegistrationDashboardKpi>(
    EMPTY_REGISTRATION_KPI,
  );
  const [students, setStudents] = useState<RegistrationStudentRow[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [isLoading, setIsLoading] = useState(enabled);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [degreeOptions, setDegreeOptions] = useState<SelectOptionItem[]>([]);
  const [lookupOptions, setLookupOptions] =
    useState<LookupOptionsState>(EMPTY_LOOKUPS);
  const [isLoadingFilters, setIsLoadingFilters] = useState(false);

  const [queryState, setQueryState] = useState<TableQueryState>({
    pageNo: 1,
    pageSize: initialPageSize,
    searchText: "",
    filters: {},
    sortState: null,
  });

  const loadedFiltersTokenRef = useRef<string | null>(null);
  const dashboardRequestIdRef = useRef(0);

  useEffect(() => {
    if (!enabled) return;
    const tokenKey = token || "";
    if (loadedFiltersTokenRef.current === tokenKey) return;

    let cancelled = false;

    const loadFilterOptions = async () => {
      setIsLoadingFilters(true);
      try {
        const results = await Promise.allSettled([
          getConvocationDegreeProgram({ isdegree: true }, token || undefined),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.STUDY_MODE,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.PHOTO_AVAILABLE,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.LOGIN_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.FACE_VERIFIED_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.PAYMENT_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.GUEST_STATUS,
            token || undefined,
          ),
          getConvocationLookup(
            REGISTRATION_DASHBOARD_LOOKUP_IDS.NO_OF_QUERIES,
            token || undefined,
          ),
        ]);

        if (cancelled) return;

        const [
          degreeRes,
          studyModeRes,
          photoRes,
          loginRes,
          faceRes,
          paymentRes,
          guestRes,
          queriesRes,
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
          photoAvailable:
            photoRes.status === "fulfilled"
              ? parseLookupDropdownOptions(photoRes.value)
              : [],
          loginStatus:
            loginRes.status === "fulfilled"
              ? parseLookupDropdownOptions(loginRes.value)
              : [],
          faceVerifiedStatus:
            faceRes.status === "fulfilled"
              ? parseLookupDropdownOptions(faceRes.value)
              : [],
          paymentStatus:
            paymentRes.status === "fulfilled"
              ? parseLookupDropdownOptions(paymentRes.value)
              : [],
          guestStatus:
            guestRes.status === "fulfilled"
              ? parseLookupDropdownOptions(guestRes.value)
              : [],
          noOfQueries:
            queriesRes.status === "fulfilled"
              ? parseLookupDropdownOptions(queriesRes.value)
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
            : "Failed to load filter dropdown options.",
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
  }, [enabled, token]);

  const buildApiParams = useCallback(
    (
      override?: Partial<
        Pick<ConvocationAdminRegDashboardV1Params, "p_page_no" | "p_record_count">
      >,
    ): ConvocationAdminRegDashboardV1Params => {
      const sortParams = resolveApiSortParams(queryState.sortState);
      return {
        p_user_id: effectiveUserId,
        p_page_no: override?.p_page_no ?? queryState.pageNo,
        p_record_count: override?.p_record_count ?? queryState.pageSize,
        p_search_text: queryState.searchText,
        p_deg_id: parsePositiveId(queryState.filters.p_deg_id),
        p_prog_id: parsePositiveId(queryState.filters.p_prog_id),
        p_study_mode_id: parsePositiveId(queryState.filters.p_study_mode_id),
        p_photo_status_id: parsePositiveId(queryState.filters.p_photo_status_id),
        p_login_status_id: parsePositiveId(queryState.filters.p_login_status_id),
        p_face_verified_status_id: parsePositiveId(
          queryState.filters.p_face_verified_status_id,
        ),
        p_payment_status_id: parsePositiveId(
          queryState.filters.p_payment_status_id,
        ),
        p_guest_status_id: parsePositiveId(queryState.filters.p_guest_status_id),
        p_no_of_queries_id: parsePositiveId(
          queryState.filters.p_no_of_queries_id,
        ),
        ...sortParams,
      };
    },
    [effectiveUserId, queryState],
  );

  const fetchDashboard = useCallback(async () => {
    if (!enabled) return;
    if (!effectiveUserId) {
      setKpi(EMPTY_REGISTRATION_KPI);
      setStudents([]);
      setTotalRecords(0);
      setIsLoading(false);
      return;
    }

    const requestId = ++dashboardRequestIdRef.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await getConvocationAdminRegDashboardV1(
        buildApiParams(),
        token || undefined,
      );
      if (dashboardRequestIdRef.current !== requestId) return;

      const parsedGrid = parseStudentGrid(response);
      setKpi(parseDashboardKpi(response));
      setStudents(parsedGrid);
      setTotalRecords(parseTotalCount(response, parsedGrid.length));
      setHasLoadedOnce(true);
    } catch (err) {
      if (dashboardRequestIdRef.current !== requestId) return;
      const errMsg =
        err instanceof Error
          ? err.message
          : "Failed to load registration dashboard data.";
      setError(errMsg);
      setStudents([]);
      setTotalRecords(0);
      message.error(errMsg);
    } finally {
      if (dashboardRequestIdRef.current === requestId) {
        setIsLoading(false);
      }
    }
  }, [enabled, effectiveUserId, buildApiParams, token]);

  useEffect(() => {
    if (!enabled) return;
    void fetchDashboard();
    return () => {
      dashboardRequestIdRef.current += 1;
    };
  }, [enabled, fetchDashboard]);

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
    RegistrationStudentRow[]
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
    return parseStudentGrid(response);
  }, [effectiveUserId, totalRecords, students.length, buildApiParams, token]);

  const filterFields = useMemo<ModuleFilterField[]>(
    () => [
      {
        label: "Degree",
        key: "p_deg_id",
        type: "select",
        options: withAllOption(degreeOptions),
        loading: isLoadingFilters,
        placeholder: isLoadingFilters
          ? "Loading degrees..."
          : "Select Degree...",
      },
      {
        label: "Study Mode",
        key: "p_study_mode_id",
        type: "select",
        options: withAllOption(lookupOptions.studyMode),
        loading: isLoadingFilters,
        placeholder: isLoadingFilters
          ? "Loading study modes..."
          : "Select Study Mode...",
      },
      {
        label: "Photo Available",
        key: "p_photo_status_id",
        type: "select",
        options: withAllOption(lookupOptions.photoAvailable),
        loading: isLoadingFilters,
        placeholder: "Select Photo Available...",
      },
      {
        label: "Login Status",
        key: "p_login_status_id",
        type: "select",
        options: withAllOption(lookupOptions.loginStatus),
        loading: isLoadingFilters,
        placeholder: "Select Login Status...",
      },
      {
        label: "Face Verified Status",
        key: "p_face_verified_status_id",
        type: "select",
        options: withAllOption(lookupOptions.faceVerifiedStatus),
        loading: isLoadingFilters,
        placeholder: "Select Face Verified Status...",
      },
      {
        label: "Payment Status",
        key: "p_payment_status_id",
        type: "select",
        options: withAllOption(lookupOptions.paymentStatus),
        loading: isLoadingFilters,
        placeholder: "Select Payment Status...",
      },
      {
        label: "Guest Status",
        key: "p_guest_status_id",
        type: "select",
        options: withAllOption(lookupOptions.guestStatus),
        loading: isLoadingFilters,
        placeholder: "Select Guest Status...",
      },
      {
        label: "No of Queries",
        key: "p_no_of_queries_id",
        type: "select",
        options: withAllOption(lookupOptions.noOfQueries),
        loading: isLoadingFilters,
        placeholder: "Select No of Queries...",
      },
    ],
    [degreeOptions, lookupOptions, isLoadingFilters],
  );

  return {
    token,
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
    appliedFilters: queryState.filters,
    filterFields,
    handleSearchChange,
    handlePageChange,
    handlePageSizeChange,
    handleFiltersChange,
    handleSortChange,
    fetchAllMatchingForExport,
    refetch: fetchDashboard,
  };
}
