import {
  Armchair,
  Award,
  // Building2,
  ChevronRight,
  ClipboardCheck,
  CalendarCheck2,
  PackageCheck,
  Coffee,
  Headphones,
  // LayoutDashboard, // Commented out as Dashboard is currently hidden
  LogOut,
  Shirt,
  Users,
  // WalletCards,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { Page } from '../../types'
import { CampusTrustLogo } from '../common'

interface NavItem {
  label: Page
  icon: LucideIcon
  badgeCount?: number
}

interface NavGroup {
  section?: string
  items: NavItem[]
}

// Navigation structure with Student List, Seat List, Registration Desk, Gown Receive and return, Refreshments, and Certificate Bundle
const navigationGroups: NavGroup[] = [
  {
    items: [
      { label: 'Student List', icon: Users },
      { label: 'Seat List', icon: Armchair },
      { label: 'Registration Desk', icon: ClipboardCheck },
      { label: 'Attendance', icon: CalendarCheck2 },
      { label: 'Gown Receive and return', icon: Shirt },
      { label: 'Refreshments', icon: Coffee },
      { label: 'Certificate Bundle', icon: Award },
      { label: 'Assign Bundle ID', icon: PackageCheck },
      { label: 'Queries and Supports', icon: Headphones },
    ],
  },
]

interface SidebarProps {
  page: Page
  open: boolean
  setPage: (p: Page) => void
  close: () => void
}

export function Sidebar({ page, open, setPage, close }: SidebarProps) {
  return (
    <>
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <CampusTrustLogo />
          <div className="brand-copy">
            <strong>
              Campus<span>Trust</span>
            </strong>
            <small>CONVOCATION</small>
          </div>
          <button className="close-nav" onClick={close} aria-label="Close navigation">
            <X />
          </button>
        </div>

        <nav>
          {navigationGroups.map((group, groupIdx) => (
            <div className="nav-group" key={groupIdx}>
              {group.section && <p>{group.section}</p>}
              {group.items.map(({ label, icon: Icon, badgeCount }) => (
                <button
                  key={label}
                  className={page === label ? 'active' : ''}
                  onClick={() => {
                    setPage(label)
                    close()
                  }}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                  {badgeCount !== undefined && <em>{badgeCount}</em>}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-card">
            <span>MK</span>
            <div>
              <strong>Manoj Kumar</strong>
              <small>Super Admin</small>
            </div>
            <ChevronRight />
          </div>
          <button>
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>
      {open && <button className="nav-overlay" onClick={close} aria-label="Close overlay" />}
    </>
  )
}

export default Sidebar
