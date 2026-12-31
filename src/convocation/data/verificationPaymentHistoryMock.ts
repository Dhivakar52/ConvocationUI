import {
  formatPaymentAmount,
  normalizeFaceAttemptStatus,
  normalizePaymentAttemptStatus,
  parseAttemptDateTime,
  type NormalizedFaceAttempt,
  type NormalizedPaymentAttempt,
} from "../../common/studentHistoryUtils";

export interface StudentHistoryIdentity {
  student_id: string;
  registration_no?: string;
  photo_verification_status?: string;
  payment_status?: string;
}

const isPositiveStatus = (value?: string): boolean => {
  const s = String(value ?? "").trim().toLowerCase();
  return (
    s === "yes" ||
    s === "completed" ||
    s === "paid" ||
    s === "verified" ||
    s.includes("completed")
  );
};

const getStudentSeedSuffix = (student: StudentHistoryIdentity): string => {
  const regDigits = String(student.registration_no ?? "").replace(/\D/g, "");
  const idDigits = String(student.student_id ?? "").replace(/\D/g, "");
  const source = regDigits || idDigits || "1001";
  return source.slice(-4).padStart(4, "0");
};

const getAttemptDateString = (student: StudentHistoryIdentity): string => {
  const suffixNum = Number(getStudentSeedSuffix(student)) || 0;
  const day = 12 + (suffixNum % 6);
  return `2026-06-${String(day).padStart(2, "0")}`;
};

export function getStudentFaceVerificationHistory(
  student: StudentHistoryIdentity,
): NormalizedFaceAttempt[] {
  const suffix = getStudentSeedSuffix(student);
  const baseDate = getAttemptDateString(student);
  const isVerified = isPositiveStatus(student.photo_verification_status);

  const rawAttempts = [
    {
      attempt_id: `FACE-${suffix}-1`,
      attempt_number: 1,
      status: "Failed",
      attempted_at: `${baseDate}T10:15:12`,
      failure_reason: "Poor ambient lighting detected on face contour.",
    },
    {
      attempt_id: `FACE-${suffix}-2`,
      attempt_number: 2,
      status: "Failed",
      attempted_at: `${baseDate}T10:18:45`,
      failure_reason: "Face alignment angle exceeded match threshold.",
    },
    ...(isVerified
      ? [
          {
            attempt_id: `FACE-${suffix}-3`,
            attempt_number: 3,
            status: "Success",
            attempted_at: `${baseDate}T10:22:08`,
            failure_reason: null,
          },
        ]
      : [
          {
            attempt_id: `FACE-${suffix}-3`,
            attempt_number: 3,
            status: "Failed",
            attempted_at: `${baseDate}T10:22:08`,
            failure_reason: "Liveness verification check timed out.",
          },
        ]),
  ];

  return rawAttempts.map((item) => {
    const { dateLabel, timeLabel, timestampMs } = parseAttemptDateTime(
      undefined,
      undefined,
      item.attempted_at,
    );
    return {
      id: item.attempt_id,
      attemptNumber: item.attempt_number,
      status: normalizeFaceAttemptStatus(item.status),
      dateLabel,
      timeLabel,
      timestampMs,
      failureReason: item.failure_reason,
    };
  });
}

export function getStudentPaymentHistory(
  student: StudentHistoryIdentity,
): NormalizedPaymentAttempt[] {
  const suffix = getStudentSeedSuffix(student);
  const baseDate = getAttemptDateString(student);
  const isPaid = isPositiveStatus(student.payment_status);

  const rawAttempts = [
    {
      payment_id: `PAY-${suffix}-1`,
      attempt_number: 1,
      transaction_id: `TXN${suffix}01105`,
      amount: 1500,
      currency: "INR",
      status: "Failed",
      attempted_at: `${baseDate}T11:05:19`,
      failure_reason: "UPI authorization timed out before confirmation.",
    },
    {
      payment_id: `PAY-${suffix}-2`,
      attempt_number: 2,
      transaction_id: `TXN${suffix}01110`,
      amount: 1500,
      currency: "INR",
      status: "Failed",
      attempted_at: `${baseDate}T11:10:42`,
      failure_reason: "Issuing bank declined the online transaction.",
    },
    isPaid
      ? {
          payment_id: `PAY-${suffix}-3`,
          attempt_number: 3,
          transaction_id: `TXN${suffix}01115`,
          amount: 1500,
          currency: "INR",
          status: "Success",
          attempted_at: `${baseDate}T11:15:06`,
          failure_reason: null,
        }
      : {
          payment_id: `PAY-${suffix}-3`,
          attempt_number: 3,
          transaction_id: `TXN${suffix}01115`,
          amount: 1500,
          currency: "INR",
          status: "Pending",
          attempted_at: `${baseDate}T11:15:06`,
          failure_reason: "Awaiting payment gateway settlement confirmation.",
        },
  ];

  return rawAttempts.map((item) => {
    const { dateLabel, timeLabel, timestampMs } = parseAttemptDateTime(
      undefined,
      undefined,
      item.attempted_at,
    );
    return {
      id: item.payment_id,
      attemptNumber: item.attempt_number,
      transactionId: item.transaction_id,
      amountLabel: formatPaymentAmount(item.amount, item.currency),
      status: normalizePaymentAttemptStatus(item.status),
      dateLabel,
      timeLabel,
      timestampMs,
      failureReason: item.failure_reason,
    };
  });
}
