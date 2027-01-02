export type StudentHistoryKind = "face" | "payment";

export type NormalizedPaymentStatus =
  | "Success"
  | "Failed"
  | "Pending"
  | "Cancelled";

export interface NormalizedFaceAttempt {
  id: string;
  attemptNumber: number;
  status: "Success" | "Failed";
  dateLabel: string;
  timeLabel: string;
  timestampMs: number;
  failureReason: string | null;
}

export interface NormalizedPaymentAttempt {
  id: string;
  attemptNumber: number;
  transactionId: string;
  amountLabel: string;
  status: NormalizedPaymentStatus;
  dateLabel: string;
  timeLabel: string;
  timestampMs: number;
  failureReason: string | null;
}

export interface PaymentHistorySummary {
  total_payment_attempts: number;
  successful_payments: number;
  failed_payments: number;
  cancelled_payments: number;
}

export const EMPTY_PAYMENT_HISTORY_SUMMARY: PaymentHistorySummary = {
  total_payment_attempts: 0,
  successful_payments: 0,
  failed_payments: 0,
  cancelled_payments: 0,
};

const pad2 = (n: number): string => String(n).padStart(2, "0");

const readNonEmptyString = (
  record: Record<string, unknown>,
  keys: string[],
): string => {
  for (const key of keys) {
    const val = record[key];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return "";
};

const readSafeCount = (
  record: Record<string, unknown>,
  key: string,
): number => {
  const raw = record[key];
  if (raw === undefined || raw === null || raw === "") return 0;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : 0;
};

export const parseAttemptDateTime = (
  dateInput?: unknown,
  timeInput?: unknown,
  combinedInput?: unknown,
): { dateLabel: string; timeLabel: string; timestampMs: number } => {
  const combinedRaw = String(combinedInput ?? "").trim();
  const dateRaw = String(dateInput ?? "").trim();
  const timeRaw = String(timeInput ?? "").trim();

  const candidate =
    combinedRaw || [dateRaw, timeRaw].filter(Boolean).join(" ").trim();
  if (candidate) {
    const parsed = new Date(candidate);
    if (!Number.isNaN(parsed.getTime())) {
      const day = pad2(parsed.getDate());
      const month = parsed.toLocaleString("en-US", { month: "short" });
      const year = parsed.getFullYear();
      const hours24 = parsed.getHours();
      const period = hours24 >= 12 ? "PM" : "AM";
      const hours12 = hours24 % 12 || 12;
      const mins = pad2(parsed.getMinutes());
      const secs = pad2(parsed.getSeconds());

      return {
        dateLabel: `${day} ${month} ${year}`,
        timeLabel: `${pad2(hours12)}:${mins}:${secs} ${period}`,
        timestampMs: parsed.getTime(),
      };
    }
  }

  return {
    dateLabel: dateRaw || "—",
    timeLabel: timeRaw || "—",
    timestampMs: 0,
  };
};

export const normalizeFaceAttemptStatus = (
  raw: unknown,
): "Success" | "Failed" => {
  const s = String(raw ?? "").trim().toLowerCase();
  if (
    s === "success" ||
    s === "verified" ||
    s === "completed" ||
    s === "passed" ||
    s === "true" ||
    s === "yes" ||
    s === "1"
  ) {
    return "Success";
  }
  return "Failed";
};

export const normalizePaymentAttemptStatus = (
  raw: unknown,
): NormalizedPaymentStatus => {
  const s = String(raw ?? "").trim().toLowerCase();
  if (
    s === "success" ||
    s === "paid" ||
    s === "completed" ||
    s === "captured" ||
    s === "true" ||
    s === "1"
  ) {
    return "Success";
  }
  if (s.includes("cancel") || s === "aborted" || s === "user cancelled") {
    return "Cancelled";
  }
  if (
    s === "pending" ||
    s === "initiated" ||
    s === "processing" ||
    s === "in progress"
  ) {
    return "Pending";
  }
  return "Failed";
};

export const formatPaymentAmount = (
  amount: unknown,
  currency?: unknown,
): string => {
  if (amount === undefined || amount === null || String(amount).trim() === "") {
    return "—";
  }
  const num = Number(amount);
  const curr = String(currency ?? "INR").trim().toUpperCase();
  if (Number.isFinite(num)) {
    if (curr === "INR" || curr === "RS" || curr === "₹") {
      return `₹${num.toLocaleString("en-IN")}`;
    }
    return `${curr} ${num.toLocaleString()}`;
  }
  return String(amount);
};

export const parsePaymentHistoryResponse = (
  raw: unknown,
): {
  dashboard: PaymentHistorySummary;
  attempts: NormalizedPaymentAttempt[];
} => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      dashboard: EMPTY_PAYMENT_HISTORY_SUMMARY,
      attempts: [],
    };
  }

  const root = raw as Record<string, unknown>;
  const dashRaw =
    root.dashboard &&
    typeof root.dashboard === "object" &&
    !Array.isArray(root.dashboard)
      ? (root.dashboard as Record<string, unknown>)
      : root;

  const dashboard: PaymentHistorySummary = {
    total_payment_attempts: readSafeCount(dashRaw, "total_payment_attempts"),
    successful_payments: readSafeCount(dashRaw, "successful_payments"),
    failed_payments: readSafeCount(dashRaw, "failed_payments"),
    cancelled_payments: readSafeCount(dashRaw, "cancelled_payments"),
  };

  const historyList = Array.isArray(root.payment_history)
    ? root.payment_history
    : [];

  const attempts: NormalizedPaymentAttempt[] = historyList
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object" && !Array.isArray(item)),
    )
    .map((item, idx) => {
      const rawAttemptNum = Number(
        item.attempt_no ?? item.attempt_number ?? item.attempt,
      );
      const attemptNumber =
        Number.isFinite(rawAttemptNum) && rawAttemptNum > 0
          ? rawAttemptNum
          : idx + 1;

      const transactionId =
        readNonEmptyString(item, [
          "transaction_id",
          "transactionId",
          "razorpay_payment_id",
          "payment_id",
          "order_id",
          "razorpay_order_id",
          "trans_id",
          "id",
        ]) || "—";

      const amountLabel = formatPaymentAmount(
        item.amount ??
          item.payment_amount ??
          item.paid_amount ??
          item.total_amount ??
          item.fee_amount,
        item.currency,
      );

      const status = normalizePaymentAttemptStatus(
        item.payment_status ??
          item.status ??
          item.transaction_status ??
          item.order_status,
      );

      const { dateLabel, timeLabel, timestampMs } = parseAttemptDateTime(
        item.payment_date ??
          item.transaction_date ??
          item.attempt_date ??
          item.created_date,
        item.payment_time ??
          item.transaction_time ??
          item.attempt_time ??
          item.created_time,
        item.paid_at ??
          item.created_at ??
          item.updated_at ??
          item.transaction_datetime,
      );

      const failureReason =
        readNonEmptyString(item, [
          "failure_reason",
          "error_description",
          "error_reason",
          "fail_reason",
          "remarks",
          "reason",
        ]) || null;

      return {
        id:
          readNonEmptyString(item, ["payment_id", "transaction_id", "id"]) ||
          `payment-${idx + 1}`,
        attemptNumber,
        transactionId,
        amountLabel,
        status,
        dateLabel,
        timeLabel,
        timestampMs,
        failureReason,
      };
    });

  return { dashboard, attempts };
};
