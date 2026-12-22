import React from "react";
import { Progress } from "antd";
import { CheckCircle2, CreditCard, Info } from "lucide-react";
import {
  calculatePercentage,
  formatCount,
  type MetricTileData,
  type PaymentStatusData,
  type RegistrationStatusData,
  type SectionMetadata,
} from "../../../constants/facultyDashboardData";

interface RegistrationPaymentProps {
  section: SectionMetadata;
  registration: RegistrationStatusData;
  payment: PaymentStatusData;
}

const VerticalMetricList: React.FC<{ metrics: MetricTileData[] }> = ({
  metrics,
}) => (
  <div className="flex-1 divide-y divide-slate-100 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3.5">
    {metrics.map((item) => (
      <div
        key={item.id}
        className="flex items-center justify-between gap-3 py-2.5"
      >
        <span className="text-[12px] font-medium text-slate-600">
          {item.label}
        </span>
        <span className="font-dm-sans text-[18px] font-bold text-[#0A192E] tabular-nums">
          {formatCount(item.value)}
        </span>
      </div>
    ))}
  </div>
);

const RegistrationPayment: React.FC<RegistrationPaymentProps> = ({
  section,
  registration,
  payment,
}) => {
  const registrationPct = calculatePercentage(
    registration.registeredCount,
    registration.targetCount,
  );
  const paymentPct = calculatePercentage(
    payment.successfulCount,
    payment.registeredCount,
  );

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-dm-sans text-[15.5px] font-bold text-[#0A192E]">
            {section.title}
          </h2>
          <p className="text-[12px] text-slate-500">{section.subtitle}</p>
        </div>

        {section.badgeText && (
          <span className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-white px-3 py-1 text-[12px] font-semibold text-slate-700">
            {section.badgeText}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Card A: Registration status */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_6px_rgba(10,25,46,0.04)]">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E1EFFF] text-dark-blue">
                <CheckCircle2 size={16} />
              </span>
              <h3 className="font-dm-sans text-[14.5px] font-bold text-[#0A192E]">
                {registration.title}
              </h3>
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              {registration.tag}
            </span>
          </div>

          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-light-blue px-4 py-3 text-center">
              <Progress
                type="circle"
                percent={registrationPct}
                size={96}
                strokeWidth={9}
                strokeColor={registration.progressColor}
                railColor="#DCE7F7"
                format={() => (
                  <span className="font-dm-sans text-[16px] font-bold text-[#0A192E]">
                    {registrationPct.toFixed(1)}%
                  </span>
                )}
              />
              <span className="mt-2 max-w-[116px] text-[11px] font-semibold leading-tight text-dark-blue">
                {registration.completionLabel}
              </span>
            </div>

            <VerticalMetricList metrics={registration.metrics} />
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] text-slate-600">
            <Info size={14} className="mt-0.5 shrink-0 text-dark-blue" />
            <span>{registration.note}</span>
          </div>
        </article>

        {/* Card B: Payment status */}
        <article className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_6px_rgba(10,25,46,0.04)]">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                <CreditCard size={16} />
              </span>
              <h3 className="font-dm-sans text-[14.5px] font-bold text-[#0A192E]">
                {payment.title}
              </h3>
            </div>
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
              {payment.tag}
            </span>
          </div>

          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center justify-center rounded-xl bg-[#F0FDFA] px-4 py-3 text-center">
              <Progress
                type="circle"
                percent={paymentPct}
                size={96}
                strokeWidth={9}
                strokeColor={payment.progressColor}
                railColor="#CCFBF1"
                format={() => (
                  <span className="font-dm-sans text-[16px] font-bold text-[#0A192E]">
                    {paymentPct.toFixed(1)}%
                  </span>
                )}
              />
              <span className="mt-2 max-w-[116px] text-[11px] font-semibold leading-tight text-[#0F766E]">
                {payment.completionLabel} ({payment.completionSuffix})
              </span>
            </div>

            <VerticalMetricList metrics={payment.metrics} />
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[11.5px] text-slate-600">
            <Info size={14} className="mt-0.5 shrink-0 text-[#0F766E]" />
            <span>{payment.note}</span>
          </div>
        </article>
      </div>
    </section>
  );
};

export default RegistrationPayment;
