export type StudentHistoryKind = "face" | "payment";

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
  status: "Success" | "Failed" | "Pending";
  dateLabel: string;
  timeLabel: string;
  timestampMs: number;
  failureReason: string | null;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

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
): "Success" | "Failed" | "Pending" => {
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
