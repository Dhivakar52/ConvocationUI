/**
 * Dashboard Page
 * Note: Currently commented out and hidden from active navigation per user request.
 * Kept intact and modularized for future reactivation.
 */

import {
  AlertTriangle,
  ArrowUpRight,
  CircleCheck,
  ClipboardCheck,
  ChevronRight,
  Download,
  FileUp,
  MoreHorizontal,
  RefreshCcw,
  ShieldCheck,
  TicketCheck,
  UserCheck,
  Users,
  WalletCards,
} from 'lucide-react'
import { Badge, MiniTrend } from '../../components/common'
import { departments } from '../../data/mockData'
import { exportToCSV } from '../../utils'

interface DashboardPageProps {
  goStudents?: () => void
}

export function DashboardPage({ goStudents }: DashboardPageProps) {
  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Department Code',
      'Department Name',
      'Total Students',
      'Allocation Rate (%)',
    ]
    const rows = departments.map((d, idx) => [
      idx + 1,
      d.short,
      d.label,
      d.students,
      `${d.value}%`,
    ])
    exportToCSV(`srm_convocation_summary_report_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
  }

  const kpis = [
    {
      label: 'Total Students',
      value: '5,000',
      meta: '+184 this week',
      icon: Users,
      color: 'purple',
      trend: '+3.8%',
    },
    {
      label: 'Payments Completed',
      value: '4,672',
      meta: '328 payments pending',
      icon: WalletCards,
      color: 'blue',
      trend: '93.4%',
    },
    {
      label: 'Registration Complete',
      value: '4,215',
      meta: '84.3% completion rate',
      icon: ClipboardCheck,
      color: 'green',
      trend: '+6.2%',
    },
    {
      label: 'Students Entered',
      value: '1,847',
      meta: '3,153 yet to enter',
      icon: UserCheck,
      color: 'orange',
      trend: '36.9%',
    },
  ]

  return (
    <div className="page">
      <section className="welcome">
        <div>
          <h2>
            Good morning, Manoj <span>👋</span>
          </h2>
          <p>Here’s what’s happening with your convocation today.</p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" type="button" onClick={handleExportCSV}>
            <Download size={15} />
            Export report
          </button>
          <button className="primary" onClick={goStudents} type="button">
            <FileUp size={15} />
            Import students
          </button>
        </div>
      </section>

      <section className="kpi-grid">
        {kpis.map(({ label, value, meta, icon: Icon, color, trend }) => (
          <article className="kpi-card" key={label}>
            <div className={`kpi-icon ${color}`}>
              <Icon />
            </div>
            <div className="kpi-head">
              <span>{label}</span>
              <MoreHorizontal />
            </div>
            <div className="kpi-value">
              <strong>{value}</strong>
              <MiniTrend
                color={
                  color === 'green'
                    ? '#22a882'
                    : color === 'orange'
                    ? '#e39b2f'
                    : color === 'blue'
                    ? '#3182e8'
                    : '#166fe5'
                }
              />
            </div>
            <footer>
              <span className="positive">
                <ArrowUpRight />
                {trend}
              </span>
              <small>{meta}</small>
            </footer>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel activity-panel">
          <div className="panel-head">
            <div>
              <h3>Registration Activity</h3>
              <p>Student onboarding over the last 7 days</p>
            </div>
            <select>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="chart-wrap">
            <div className="y-axis">
              <span>800</span>
              <span>600</span>
              <span>400</span>
              <span>200</span>
              <span>0</span>
            </div>
            <div className="chart">
              <div className="grid-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
              <svg viewBox="0 0 700 230" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#166fe5" stopOpacity=".22" />
                    <stop offset="1" stopColor="#166fe5" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 194 C45 184,58 165,106 171 S170 136,210 144 S267 119,315 126 S381 76,420 88 S485 54,525 66 S590 28,630 42 S675 12,700 20 L700 230 L0 230Z"
                  fill="url(#area)"
                />
                <path
                  d="M0 194 C45 184,58 165,106 171 S170 136,210 144 S267 119,315 126 S381 76,420 88 S485 54,525 66 S590 28,630 42 S675 12,700 20"
                  fill="none"
                  stroke="#166fe5"
                  strokeWidth="3"
                />
              </svg>
              <div className="x-axis">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
          </div>
          <div className="chart-legend">
            <span>
              <i className="dot purple-dot" />
              Completed <b>4,215</b>
            </span>
            <span>
              <i className="dot gray-dot" />
              Pending <b>785</b>
            </span>
          </div>
        </article>

        <article className="panel verification-panel">
          <div className="panel-head">
            <div>
              <h3>Verification Overview</h3>
              <p>Identity verification status</p>
            </div>
            <button className="text-button">
              View details <ChevronRight />
            </button>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <div>
                <strong>4,108</strong>
                <span>Verified</span>
              </div>
            </div>
            <div className="donut-legend">
              <div>
                <i className="face" />
                <span>
                  Face verified<small>3,842 students</small>
                </span>
                <b>76.8%</b>
              </div>
              <div>
                <i className="qr" />
                <span>
                  QR verified<small>266 students</small>
                </span>
                <b>5.3%</b>
              </div>
              <div>
                <i className="pending" />
                <span>
                  Pending / Failed<small>892 students</small>
                </span>
                <b>17.9%</b>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard-grid lower">
        <article className="panel department-panel">
          <div className="panel-head">
            <div>
              <h3>Department-wise Allocation</h3>
              <p>Seat allocation progress by department</p>
            </div>
            <button className="text-button">
              View all <ChevronRight />
            </button>
          </div>
          <div className="department-list">
            {departments.map((d) => (
              <div className="department" key={d.short}>
                <span
                  className="dept-avatar"
                  style={{ background: `${d.color}15`, color: d.color }}
                >
                  {d.short}
                </span>
                <div className="dept-main">
                  <div>
                    <strong>{d.label}</strong>
                    <small>{d.students.toLocaleString()} students</small>
                  </div>
                  <div className="progress">
                    <i style={{ width: `${d.value}%`, background: d.color }} />
                  </div>
                </div>
                <b>{d.value}%</b>
              </div>
            ))}
          </div>
        </article>

        <article className="panel quick-panel">
          <div className="panel-head">
            <div>
              <h3>Operations Status</h3>
              <p>Today’s live checkpoints</p>
            </div>
            <span className="live">
              <i /> LIVE
            </span>
          </div>
          <div className="operations">
            <div>
              <span className="op-icon green">
                <TicketCheck />
              </span>
              <p>
                <strong>3,986</strong>
                <span>Seats allocated</span>
              </p>
              <Badge tone="success">79.7%</Badge>
            </div>
            <div>
              <span className="op-icon purple">
                <ShieldCheck />
              </span>
              <p>
                <strong>3,244</strong>
                <span>Tags issued</span>
              </p>
              <Badge tone="info">64.9%</Badge>
            </div>
            <div>
              <span className="op-icon orange">
                <UserCheck />
              </span>
              <p>
                <strong>1,847</strong>
                <span>Students entered</span>
              </p>
              <Badge tone="warning">36.9%</Badge>
            </div>
            <div>
              <span className="op-icon red">
                <AlertTriangle />
              </span>
              <p>
                <strong>24</strong>
                <span>Need manual review</span>
              </p>
              <button className="review-btn">Review</button>
            </div>
          </div>
          <div className="system-status">
            <CircleCheck />
            <span>
              <strong>All systems operational</strong>
              <small>Last synced 2 minutes ago</small>
            </span>
            <button>
              <RefreshCcw />
            </button>
          </div>
        </article>
      </section>
    </div>
  )
}

export default DashboardPage
