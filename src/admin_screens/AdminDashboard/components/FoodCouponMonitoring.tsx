import React, { useMemo } from "react";
import { Progress } from "antd";
import { Coffee, Utensils } from "lucide-react";
import DataTable, { type ColumnDef } from "../../../common/Datatable";
import {
  calculatePercentage,
  formatCount,
  type FoodCouponCategoryRow,
  type FoodCouponMealData,
  type FoodIconKey,
  type SectionMetadata,
} from "../../../constants/facultyDashboardData";

interface FoodCouponMonitoringProps {
  section: SectionMetadata;
  meals: FoodCouponMealData[];
}

const FOOD_ICON_MAP: Record<
  FoodIconKey,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  coffee: Coffee,
  utensils: Utensils,
};

const MEAL_THEME: Record<
  FoodIconKey,
  {
    iconBox: string;
    accentText: string;
    railColor: string;
    softBg: string;
    chip: string;
  }
> = {
  coffee: {
    iconBox: "bg-[#FFF2D2] text-[#B45309]",
    accentText: "text-[#B45309]",
    railColor: "#FDE68A",
    softBg: "bg-[#FFFBEB]",
    chip: "border-amber-200/70 bg-[#FFFBEB] text-[#B45309]",
  },
  utensils: {
    iconBox: "bg-[#CCFBF1] text-[#0F766E]",
    accentText: "text-[#0F766E]",
    railColor: "#CCFBF1",
    softBg: "bg-[#F0FDFA]",
    chip: "border-teal-200/70 bg-[#F0FDFA] text-[#0F766E]",
  },
};

const FoodCouponMonitoring: React.FC<FoodCouponMonitoringProps> = ({
  section,
  meals,
}) => {
  const columns = useMemo<ColumnDef<FoodCouponCategoryRow>[]>(
    () => [
      {
        id: "category",
        header: "Category",
        accessorKey: "category",
        align: "left",
        enableSorting: false,
      },
      {
        id: "eligible",
        header: "Eligible",
        accessorKey: "eligible",
        align: "right",
        enableSorting: false,
        className: "tabular-nums",
        render: (value) => formatCount(Number(value ?? 0)),
      },
      {
        id: "redeemed",
        header: "Redeemed",
        accessorKey: "redeemed",
        align: "right",
        enableSorting: false,
        className: "tabular-nums",
        render: (value) => formatCount(Number(value ?? 0)),
      },
      {
        id: "pending",
        header: "Pending",
        accessorKey: "pending",
        align: "right",
        enableSorting: false,
        className: "tabular-nums",
        render: (value) => formatCount(Number(value ?? 0)),
      },
    ],
    [],
  );

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-sans text-[15.5px] font-bold text-[#0A192E]">
            {section.title}
          </h2>
          <p className="text-[12px] text-slate-500">{section.subtitle}</p>
        </div>

        {section.badgeText && (
          <span className="inline-flex w-fit items-center rounded-[4px] border border-slate-200 bg-white px-3 py-1 text-[12px] font-semibold text-slate-700">
            {section.badgeText}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {meals.map((meal) => {
          const MealIcon = FOOD_ICON_MAP[meal.icon];
          const theme = MEAL_THEME[meal.icon];
          const progressPct = calculatePercentage(meal.redeemed, meal.eligible);

          return (
            <article
              key={meal.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_2px_6px_rgba(10,25,46,0.04)]"
            >
              {/* Header row: icon + title + badge */}
              <div className="flex items-center justify-between gap-2 px-5 pt-5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${theme.iconBox}`}
                  >
                    <MealIcon size={17} />
                  </span>
                  <div>
                    <h3 className="font-sans text-[15px] font-bold leading-tight text-[#0A192E]">
                      {meal.title}
                    </h3>
                    <p className="text-[11.5px] text-slate-500">
                      {formatCount(meal.eligible)} eligible
                    </p>
                  </div>
                </div>

                <span
                  className={`rounded-[4px] border px-2.5 py-0.5 text-[11px] font-semibold ${theme.chip}`}
                >
                  {meal.badge}
                </span>
              </div>

              {/* Progress spotlight */}
              <div className="px-5 pt-4">
                <div className="flex items-end justify-between gap-3">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-sans text-[30px] font-bold leading-none text-[#0A192E] tabular-nums">
                      {formatCount(meal.redeemed)}
                    </span>
                    <span className="text-[12px] font-medium text-slate-500">
                      redeemed
                    </span>
                  </div>

                  <span
                    className={`font-sans text-[20px] font-bold leading-none tabular-nums ${theme.accentText}`}
                  >
                    {progressPct.toFixed(1)}%
                  </span>
                </div>

                <div className="mt-3">
                  <Progress
                    percent={progressPct}
                    showInfo={false}
                    strokeColor={meal.progressColor}
                    railColor={theme.railColor}
                    size={{ height: 10 }}
                  />
                </div>

                {/* Inline stat chips */}
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#F8FAFC] px-2.5 py-1 text-[11.5px] font-medium text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                    {formatCount(meal.redeemed)} redeemed
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#F8FAFC] px-2.5 py-1 text-[11.5px] font-medium text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B45309]" />
                    {formatCount(meal.pending)} pending
                  </span>
                </div>
              </div>

              {/* Table */}
              <div className="mt-4 px-4 pb-4 sm:px-5 sm:pb-5">
                <DataTable<FoodCouponCategoryRow>
                  columns={columns}
                  data={meal.rows}
                  rowKey="category"
                  stickyColumns={false}
                  scroll={{ x: "max-content" }}
                  containerClassName="overflow-hidden rounded-lg border border-slate-200/80"
                  rowClassName={(row) =>
                    row.isTotal
                      ? "[&>td]:!bg-light-blue [&>td]:!font-bold [&>td]:!text-[#0A192E] [&>td]:!border-t-2 [&>td]:!border-dark-blue/20"
                      : ""
                  }
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default FoodCouponMonitoring;