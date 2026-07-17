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
    <div className="w-[94%] h-full mx-auto bg-silver-bg py-4">
      <section className="grid grid-cols-4 gap-5">
        {stats.map((stat) => (
          <section
            key={stat.label}
            className={`min-h-[128px] bg-white rounded-[14px] border border-[#DFE4EE] border-t-2 ${stat.border} flex items-center gap-5 px-6 py-5`}
          >
            <span
              className={`h-[61px] w-[61px] shrink-0 rounded-[4px] border ${stat.iconBorder} ${stat.iconBg} flex items-center justify-center`}
              style={{ color: stat.color }}
            >
              {stat.icon}
            </span>
            <span className="min-w-0">
              <h1
                className="text-[20px] font-semibold"
                style={{ color: stat.color }}
              >
                {stat.value}
              </h1>
              <p className="text-[16px] text-[#697386] whitespace-nowrap">
                {stat.label}
              </p>
            </span>
          </section>
        ))}
      </section>

      <section className="mt-6 grid grid-cols-[minmax(0,1.9fr)_minmax(360px,1fr)] gap-5">
        <section className="min-h-[572px] bg-white rounded-[12px] border border-[#DFE4EE] px-10 py-9 flex flex-col">
          <div className="flex items-start justify-between gap-4">
            <span>
              <h1 className="text-[20px] font-semibold text-black">
                Student Enrollment Trends
              </h1>
              <p className="text-[16px] text-[#697386]">
                Cumulative enrolments by month
              </p>
            </span>
            <div className="relative">
              <select
                className="h-[52px] min-w-[136px] focus:outline-none px-4 rounded-[8px] border border-[#CFD6E6] flex items-center justify-between gap-6 text-[20px] text-[#111827] bg-white appearance-none cursor-pointer pr-12"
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
                size={22}
                strokeWidth={2}
                className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#111827]"
              />
            </div>
          </div>
          <div className="mt-8 flex-1 min-h-0">
            <EnrollmentLineChart />
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <section className="min-h-[277px] bg-white rounded-[12px] border border-[#DFE4EE] px-8 py-6">
            <h1 className="text-[20px] font-semibold text-black">
              Credential Health
            </h1>
            <p className="text-[16px] text-[#697386]">Issued vs. revoked</p>
            <div className="mt-7 flex items-center justify-between gap-8">
              <div className="h-[140px] w-[140px] rounded-full bg-[conic-gradient(#EA3D22_0_1.05%,#10720E_1.05%_100%)] flex items-center justify-center">
                <div className="h-[104px] w-[104px] rounded-full bg-white" />
              </div>
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                  <span className="h-[14px] w-[14px] rounded-[3px] bg-[#10720E]" />
                  <p className="text-[16px] text-[#697386]">Issued</p>
                  <h2 className="text-[20px] font-semibold text-black">
                    11,980
                  </h2>
                </div>
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                  <span className="h-[14px] w-[14px] rounded-[3px] bg-[#E64067]" />
                  <p className="text-[16px] text-[#697386]">Revoked</p>
                  <h2 className="text-[20px] font-semibold text-black">125</h2>
                </div>
              </div>
            </div>
          </section>

          <section className="min-h-[276px] bg-white rounded-[12px] border border-[#DFE4EE] px-8 py-6">
            <h1 className="text-[20px] font-semibold text-black">
              Quick Actions
            </h1>
            <div className="mt-7 space-y-3">
              {quickActions.map((action) => (
                <button
                  key={action.title}
                  type="button"
                  onClick={action.onClick}
                  className="w-full min-h-[75px] rounded-[6px] border border-[#DFE4EE] bg-white px-5 flex items-center gap-5 text-left"
                >
                  <span
                    className={`h-[40px] w-[40px] rounded-[5px] flex items-center justify-center ${action.iconClass}`}
                  >
                    {action.icon}
                  </span>
                  <span className="flex-1 min-w-0">
                    <h2 className="text-[16px] font-semibold text-black">
                      {action.title}
                    </h2>
                    <p className="text-[16px] text-[#697386] truncate">
                      {action.subtitle}
                    </p>
                  </span>
                  <ChevronRight className="shrink-0 text-black" size={24} />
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
