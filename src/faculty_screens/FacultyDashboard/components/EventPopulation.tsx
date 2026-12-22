import React from "react";
import { Briefcase, GraduationCap, UserCheck, Users } from "lucide-react";
import {
  formatCount,
  type EventPopulationCardData,
  type PopulationIconKey,
  type SectionMetadata,
} from "../../../constants/facultyDashboardData";

interface EventPopulationProps {
  section: SectionMetadata;
  cards: EventPopulationCardData[];
}

const ICON_MAP: Record<
  PopulationIconKey,
  React.ComponentType<{ size?: number; className?: string }>
> = {
  "graduation-cap": GraduationCap,
  users: Users,
  "user-check": UserCheck,
  briefcase: Briefcase,
};

const ACCENT_META: Record<
  PopulationIconKey,
  { border: string; iconBox: string }
> = {
  "graduation-cap": {
    border: "border-t-[3px] border-t-dark-blue",
    iconBox: "bg-[#E1EFFF] text-dark-blue",
  },
  users: {
    border: "border-t-[3px] border-t-[#0D9488]",
    iconBox: "bg-[#CCFBF1] text-[#0F766E]",
  },
  "user-check": {
    border: "border-t-[3px] border-t-[#C68B3F]",
    iconBox: "bg-[#FFF2D2] text-[#B45309]",
  },
  briefcase: {
    border: "border-t-[3px] border-t-[#0A192E]",
    iconBox: "bg-slate-100 text-[#0A192E]",
  },
};

const EventPopulation: React.FC<EventPopulationProps> = ({
  section,
  cards,
}) => {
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
          <span className="inline-flex w-fit items-center rounded-lg border border-dark-blue/20 bg-light-blue px-3 py-1 text-[12px] font-semibold text-dark-blue">
            {section.badgeText}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const IconComponent = ICON_MAP[card.icon];
          const accent = ACCENT_META[card.icon];

          return (
            <article
              key={card.id}
              className={`flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_6px_rgba(10,25,46,0.04)] transition-shadow hover:shadow-md ${accent.border}`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent.iconBox}`}
                >
                  <IconComponent size={20} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-slate-500">
                    {card.title}
                  </p>
                  <p className="mt-0.5 font-dm-sans text-[27px] font-bold leading-none tracking-tight text-[#0A192E] tabular-nums">
                    {formatCount(card.value)}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 border-t border-slate-100 pt-2.5">
                <p className="text-[11.5px] leading-snug text-slate-500">
                  {card.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};

export default EventPopulation;
