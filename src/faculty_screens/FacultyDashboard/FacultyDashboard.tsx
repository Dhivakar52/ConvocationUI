import React from "react";
import { facultyDashboardData } from "../../constants/facultyDashboardData";
import DashboardHeader from "./components/DashboardHeader";
import DashboardStatCard from "./components/DashboardStatCard";
import OverviewProgressCard from "./components/OverviewProgressCard";
import MonitoringTable from "./components/MonitoringTable";

const SectionHeading: React.FC<{
  title: string;
  subtitle: string;
  tag?: string;
}> = ({ title, subtitle, tag }) => (
  <div className="flex flex-wrap items-end justify-between gap-2">
    <div>
      <h2 className="font-dm-sans text-[15px] font-bold text-[#0A192E]">
        {title}
      </h2>
      <p className="text-xs text-[#888888]">{subtitle}</p>
    </div>
    {tag && (
      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#535353]">
        {tag}
      </span>
    )}
  </div>
);

const FacultyDashboard: React.FC = () => {
  const {
    statistics,
    registration,
    payment,
    graduationKit,
    seating,
    attendance,
    registrationMonitoring,
    kitMonitoring,
  } = facultyDashboardData;

  return (
    <div className="w-full max-w-full overflow-x-hidden px-2 py-3 pb-8 sm:px-4 sm:py-4">
      <div className=" flex w-full  flex-col gap-6">
        <DashboardHeader />

        {/* Section 1: Top KPI Statistics */}
        <section aria-label="Event Population Overview" className="space-y-3">
          <SectionHeading
            title="Event Population"
            subtitle="Convocation cohort, faculty, and guest participation counts"
            tag="Summary Metrics"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((item) => (
              <DashboardStatCard key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* Section 2: Registration and Payment Overview */}
        <section
          aria-label="Registration and Payment Overview"
          className="space-y-3"
        >
          <SectionHeading
            title="Student Registration & Payment"
            subtitle="Registration progress and payment completion across eligible students"
            tag="Cohort Progress"
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <OverviewProgressCard data={registration} />
            <OverviewProgressCard data={payment} />
          </div>
        </section>

        {/* Section 3: Operational Overview */}
        <section aria-label="Operational Overview" className="space-y-3">
          <SectionHeading
            title="Operational Overview"
            subtitle="Live operational readiness for graduation kits, seating, and venue check-in"
            tag="On-Ground Readiness"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <OverviewProgressCard data={graduationKit} />
            <OverviewProgressCard data={seating} />
            <OverviewProgressCard data={attendance} />
          </div>
        </section>

        {/* Section 4: Monitoring Tables */}
        <section aria-label="Detailed Monitoring Tables" className="space-y-3">
          <SectionHeading
            title="Monitoring Breakdown"
            subtitle="Category-wise registration completion and graduation kit distribution"
            tag="Category Monitoring"
          />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <MonitoringTable
              title="Student Registration Monitoring"
              subtitle="Completed and pending student registrations by degree category"
              badgeText="Registration Breakdown"
              iconKey="clipboardCheck"
              tone="primary"
              categoryHeader="Registration Category"
              completedHeader="Completed"
              percentageHeader="Completion %"
              rows={registrationMonitoring}
            />
            <MonitoringTable
              title="Graduation Kit Distribution Monitoring"
              subtitle="Issued and pending graduation kits by kit category"
              badgeText="Kit Breakdown"
              iconKey="package"
              tone="success"
              categoryHeader="Kit Category"
              completedHeader="Distributed"
              percentageHeader="Distribution %"
              rows={kitMonitoring}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default FacultyDashboard;
