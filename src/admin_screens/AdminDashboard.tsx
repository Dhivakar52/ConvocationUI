import EnrollmentLineChart from "../components/view/EnrollmentLineChart";
import {
  Activity,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  IdCard,
  UsersRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const stats = [
  {
    label: "Total Student Enrolled",
    value: "11,980",
    color: "#10720E",
    border: "border-t-[#10720E]",
    iconBg: "bg-[#E9FBEA]",
    iconBorder: "border-[#C6F2C8]",
    icon: <UsersRound size={26} strokeWidth={1.8} />,
  },
  {
    label: "Issued Credentials",
    value: "11,980",
    color: "#0B4EA2",
    border: "border-t-[#0B4EA2]",
    iconBg: "bg-[#ECF2FF]",
    iconBorder: "border-[#D3E0FA]",
    icon: <BadgeCheck size={27} strokeWidth={1.8} />,
  },
  {
    label: "Active Tokens",
    value: "11,200",
    color: "#D97100",
    border: "border-t-[#D97100]",
    iconBg: "bg-[#FFF4E5]",
    iconBorder: "border-[#F6DFC2]",
    icon: <Activity size={28} strokeWidth={2} />,
  },
  {
    label: "Revoked Credentials",
    value: "125",
    color: "#EA2B1F",
    border: "border-t-[#EA2B1F]",
    iconBg: "bg-[#FFF0F0]",
    iconBorder: "border-[#F7D5D5]",
    icon: <IdCard size={27} strokeWidth={1.8} />,
  },
];

const AdminDashboard = () => {
  const navigate = useNavigate();

  const quickActions = [
    {
      title: "Issue Credential",
      subtitle: "Issue a new student credential",
      icon: <IdCard size={22} strokeWidth={2} />,
      iconClass: "bg-[#EAF1FF] text-[#1C5BC8]",
      onClick: () => navigate("/admin/dashboard/credentials"),
    },
    {
      title: "View Convocations Logs",
      subtitle: "Check today's verification logs",
      icon: <ClipboardList size={22} strokeWidth={2} />,
      iconClass: "bg-[#FFF2D2] text-[#EF9700]",
      onClick: () => navigate("/admin/dashboard/convocation-log"),
    },
  ];

  return (
    <div className="mx-auto h-full w-[96%] bg-silver-bg py-3">
      <section className="grid grid-cols-4 gap-3">
        {stats.map((stat) => (
          <section
            key={stat.label}
            className={`min-h-[98px] bg-white rounded-[10px] border border-[#DFE4EE] border-t-2 ${stat.border} flex items-center gap-3 px-4 py-3`}
          >
            <span
              className={`h-[46px] w-[46px] shrink-0 rounded-[4px] border ${stat.iconBorder} ${stat.iconBg} flex items-center justify-center [&>svg]:h-[21px] [&>svg]:w-[21px]`}
              style={{ color: stat.color }}
            >
              {stat.icon}
            </span>
            <span className="min-w-0">
              <h1
                className="text-[17px] font-semibold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </h1>
              <p className="truncate whitespace-nowrap text-[13px] text-[#697386]">
                {stat.label}
              </p>
            </span>
          </section>
        ))}
      </section>

      <section className="mt-3 grid grid-cols-[minmax(0,1.9fr)_minmax(330px,1fr)] gap-3">
        <section className="min-h-[500px] bg-white rounded-[10px] border border-[#DFE4EE] px-5 py-4 flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <span>
              <h1 className="text-[17px] font-semibold text-black">
                Student Enrollment Trends
              </h1>
              <p className="text-[13px] text-[#697386]">
                Cumulative enrolments by month
              </p>
            </span>
            <div className="relative">
              <select
                className="h-[38px] min-w-[105px] focus:outline-none px-3 rounded-[7px] border border-[#CFD6E6] flex items-center justify-between gap-4 text-[14px] text-[#111827] bg-white appearance-none cursor-pointer pr-9"
                value="2026"
                onChange={(e) => console.log(e.target.value)}
              >
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
                <option value="2028">2028</option>
              </select>
              <ChevronDown
                size={17}
                strokeWidth={2}
                className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#111827]"
              />
            </div>
          </div>
          <div className="mt-4 flex-1 min-h-0">
            <EnrollmentLineChart />
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <section className="min-h-[230px] bg-white rounded-[10px] border border-[#DFE4EE] px-5 py-4">
            <h1 className="text-[17px] font-semibold text-black">
              Credential Health
            </h1>
            <p className="text-[13px] text-[#697386]">Issued vs. revoked</p>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="h-[112px] w-[112px] rounded-full bg-[conic-gradient(#EA3D22_0_1.05%,#10720E_1.05%_100%)] flex items-center justify-center">
                <div className="h-[84px] w-[84px] rounded-full bg-white" />
              </div>
              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                  <span className="h-[14px] w-[14px] rounded-[3px] bg-[#10720E]" />
                  <p className="text-[13px] text-[#697386]">Issued</p>
                  <h2 className="text-[17px] font-semibold text-black">
                    11,980
                  </h2>
                </div>
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                  <span className="h-[14px] w-[14px] rounded-[3px] bg-[#E64067]" />
                  <p className="text-[13px] text-[#697386]">Revoked</p>
                  <h2 className="text-[17px] font-semibold text-black">125</h2>
                </div>
              </div>
            </div>
          </section>

          <section className="min-h-[230px] bg-white rounded-[10px] border border-[#DFE4EE] px-5 py-4">
            <h1 className="text-[17px] font-semibold text-black">
              Quick Actions
            </h1>
            <div className="mt-4 space-y-2">
              {quickActions.map((action) => (
                <button
                  key={action.title}
                  type="button"
                  onClick={action.onClick}
                  className="w-full min-h-[60px] rounded-[6px] border border-[#DFE4EE] bg-white px-3 flex items-center gap-3 text-left"
                >
                  <span
                    className={`h-[34px] w-[34px] rounded-[5px] flex items-center justify-center [&>svg]:h-[18px] [&>svg]:w-[18px] ${action.iconClass}`}
                  >
                    {action.icon}
                  </span>
                  <span className="flex-1 min-w-0">
                    <h2 className="text-[13px] font-semibold text-black">
                      {action.title}
                    </h2>
                    <p className="text-[12px] text-[#697386] truncate">
                      {action.subtitle}
                    </p>
                  </span>
                  <ChevronRight className="shrink-0 text-black" size={18} />
                </button>
              ))}
            </div>
          </section>
        </section>
      </section>
    </div>
  );
};

export default AdminDashboard;
