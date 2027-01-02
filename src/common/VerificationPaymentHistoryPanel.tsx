import { useMemo } from "react";
import { Empty } from "antd";
import {
  AlertCircle,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  Loader2,
  RefreshCw,
  ScanFace,
  XCircle,
} from "lucide-react";
import {
  EMPTY_PAYMENT_HISTORY_SUMMARY,
  type NormalizedFaceAttempt,
  type NormalizedPaymentAttempt,
  type NormalizedPaymentStatus,
  type PaymentHistorySummary,
  type StudentHistoryKind,
} from "./studentHistoryUtils";

export interface VerificationPaymentHistoryPanelProps {
  kind: StudentHistoryKind;
  studentId: string;
  registrationNo?: string;
  faceAttempts: NormalizedFaceAttempt[];
  paymentAttempts: NormalizedPaymentAttempt[];
  paymentSummary?: PaymentHistorySummary;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const renderStatusPill = (status: NormalizedPaymentStatus) => {
  if (status === "Success") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2 py-0.5 text-[10px] font-semibold text-[#15803d]">
        <CheckCircle2 className="h-3 w-3" />
        Success
      </span>
    );
  }
  if (status === "Pending") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-[#fde68a] bg-[#fffbeb] px-2 py-0.5 text-[10px] font-semibold text-[#b45309]">
        <Clock className="h-3 w-3" />
        Pending
      </span>
    );
  }
  if (status === "Cancelled") {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
        <Ban className="h-3 w-3" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded border border-[#fecaca] bg-[#fef2f2] px-2 py-0.5 text-[10px] font-semibold text-[#dc2626]">
      <XCircle className="h-3 w-3" />
      Failed
    </span>
  );
};

export function VerificationPaymentHistoryPanel({
  kind,
  studentId,
  registrationNo,
  faceAttempts,
  paymentAttempts,
  paymentSummary = EMPTY_PAYMENT_HISTORY_SUMMARY,
  isLoading = false,
  error = null,
  onRetry,
}: VerificationPaymentHistoryPanelProps) {
  const isFace = kind === "face";

  const sortedFaceAttempts = useMemo(
    () =>
      [...faceAttempts].sort(
        (a, b) =>
          b.timestampMs - a.timestampMs || b.attemptNumber - a.attemptNumber,
      ),
    [faceAttempts],
  );

  const sortedPaymentAttempts = useMemo(
    () =>
      [...paymentAttempts].sort(
        (a, b) =>
          b.timestampMs - a.timestampMs || b.attemptNumber - a.attemptNumber,
      ),
    [paymentAttempts],
  );

  const summary = useMemo(() => {
    if (isFace) {
      const total = sortedFaceAttempts.length;
      const success = sortedFaceAttempts.filter((a) => a.status === "Success").length;
      const failed = sortedFaceAttempts.filter((a) => a.status === "Failed").length;
      return { total, success, failed };
    }
    const total = sortedPaymentAttempts.length;
    const success = sortedPaymentAttempts.filter((a) => a.status === "Success").length;
    const failed = sortedPaymentAttempts.filter((a) => a.status === "Failed").length;
    return { total, success, failed };
  }, [isFace, sortedFaceAttempts, sortedPaymentAttempts]);

  const itemsCount = isFace
    ? sortedFaceAttempts.length
    : sortedPaymentAttempts.length;

  return (
    <div className="rounded-xl border border-[#bfdbfe]/90 bg-[#f8fafc] p-3.5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#eff6ff] text-[#1d4ed8]">
            {isFace ? (
              <ScanFace className="h-3.5 w-3.5" />
            ) : (
              <CreditCard className="h-3.5 w-3.5" />
            )}
          </div>
          <div className="min-w-0">
            <h5 className="m-0 text-[11px] font-bold uppercase tracking-[0.05em] text-[#1e3a8a]">
              {isFace ? "Face Verification History" : "Payment History"}
            </h5>
            <p className="m-0 text-[10px] text-slate-500 truncate">
              Student ID: {studentId || "—"}
              {registrationNo ? ` · ${registrationNo}` : ""}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 border border-slate-200">
          <History className="h-3 w-3 text-[#1d4ed8]" />
          Latest first
        </span>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 py-6 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-[#1d4ed8]" />
          <span className="text-[11px] font-medium">
            {isFace
              ? "Loading face verification history..."
              : "Loading payment history..."}
          </span>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50/90 p-3 text-xs">
          <div className="flex items-start gap-2 text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="m-0 font-semibold">Unable to load history</p>
              <p className="m-0 mt-1 text-[11px] text-rose-600 break-words">
                {error}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded border border-rose-300 bg-white px-2.5 py-1 text-[10.5px] font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary Statistics + Timeline */}
      {!isLoading && !error && (
        <>
          {isFace ? (
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-2">
                <span className="block text-[10px] font-medium text-slate-500">
                  Total Attempts
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-[#0f172a] tabular-nums">
                  {summary.total}
                </strong>
              </div>
              <div className="rounded-lg border border-[#bbf7d0] bg-[#f0fdf4]/70 px-2.5 py-2">
                <span className="block text-[10px] font-medium text-[#15803d]">
                  Successful Attempts
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-[#15803d] tabular-nums">
                  {summary.success}
                </strong>
              </div>
              <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2]/70 px-2.5 py-2">
                <span className="block text-[10px] font-medium text-[#dc2626]">
                  Failed Attempts
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-[#dc2626] tabular-nums">
                  {summary.failed}
                </strong>
              </div>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-2">
                <span className="block text-[10px] font-medium text-slate-500">
                  Total Payment Attempts
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-[#0f172a] tabular-nums">
                  {paymentSummary.total_payment_attempts}
                </strong>
              </div>
              <div className="rounded-lg border border-[#bbf7d0] bg-[#f0fdf4]/70 px-2.5 py-2">
                <span className="block text-[10px] font-medium text-[#15803d]">
                  Successful Payments
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-[#15803d] tabular-nums">
                  {paymentSummary.successful_payments}
                </strong>
              </div>
              <div className="rounded-lg border border-[#fecaca] bg-[#fef2f2]/70 px-2.5 py-2">
                <span className="block text-[10px] font-medium text-[#dc2626]">
                  Failed Payments
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-[#dc2626] tabular-nums">
                  {paymentSummary.failed_payments}
                </strong>
              </div>
              <div className="rounded-lg border border-slate-200/90 bg-slate-100/70 px-2.5 py-2">
                <span className="block text-[10px] font-medium text-slate-600">
                  Cancelled Payments
                </span>
                <strong className="mt-0.5 block text-[13px] font-bold text-slate-700 tabular-nums">
                  {paymentSummary.cancelled_payments}
                </strong>
              </div>
            </div>
          )}

          {itemsCount === 0 ? (
            <div className="mt-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center">
              {isFace ? (
                <span className="text-[11px] font-medium text-slate-500">
                  No face verification attempts recorded.
                </span>
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No payment history available"
                />
              )}
            </div>
          ) : (
            <ol className="relative m-0 mt-3.5 list-none space-y-2.5 pl-4 before:absolute before:top-2 before:bottom-2 before:left-[6px] before:w-[2px] before:bg-slate-200">
              {isFace
                ? sortedFaceAttempts.map((attempt) => {
                    const isSuccess = attempt.status === "Success";
                    return (
                      <li key={attempt.id} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-4 top-3 h-3 w-3 rounded-full border-2 border-white shadow-2xs ${
                            isSuccess ? "bg-[#16a34a]" : "bg-[#dc2626]"
                          }`}
                        />
                        <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-2xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-[#0f172a]">
                                Attempt {attempt.attemptNumber}
                              </span>
                              {renderStatusPill(attempt.status)}
                            </div>
                            <div className="flex items-center gap-2.5 text-[10.5px] font-medium text-slate-500 tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-slate-400" />
                                {attempt.dateLabel}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3 text-slate-400" />
                                {attempt.timeLabel}
                              </span>
                            </div>
                          </div>
                          {attempt.failureReason && (
                            <p className="m-0 mt-2 rounded-lg border border-rose-100 bg-rose-50/80 px-2.5 py-1.5 text-[10.5px] font-medium text-rose-700">
                              Failure Reason: {attempt.failureReason}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })
                : sortedPaymentAttempts.map((attempt) => {
                    const dotColor =
                      attempt.status === "Success"
                        ? "bg-[#16a34a]"
                        : attempt.status === "Pending"
                          ? "bg-[#d97706]"
                          : attempt.status === "Cancelled"
                            ? "bg-slate-400"
                            : "bg-[#dc2626]";
                    return (
                      <li key={attempt.id} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-4 top-3 h-3 w-3 rounded-full border-2 border-white shadow-2xs ${dotColor}`}
                        />
                        <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-2xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-[#0f172a]">
                                Attempt {attempt.attemptNumber}
                              </span>
                              {renderStatusPill(attempt.status)}
                              <span className="text-[12px] font-bold text-[#0f172a] tabular-nums">
                                {attempt.amountLabel}
                              </span>
                            </div>
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                              {attempt.transactionId}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[10.5px] font-medium text-slate-500 tabular-nums">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3 text-slate-400" />
                              {attempt.dateLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-slate-400" />
                              {attempt.timeLabel}
                            </span>
                          </div>
                          {attempt.failureReason && (
                            <p className="m-0 mt-2 rounded-lg border border-rose-100 bg-rose-50/80 px-2.5 py-1.5 text-[10.5px] font-medium text-rose-700">
                              Failure Reason: {attempt.failureReason}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
            </ol>
          )}
        </>
      )}
    </div>
  );
}

export default VerificationPaymentHistoryPanel;
