import { Menu } from 'lucide-react'
import type { Page } from '../../types'

interface HeaderProps {
  page: Page
  onMenu: () => void
  children?: React.ReactNode
}

export function Header({ page, onMenu, children }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn mobile-menu" onClick={onMenu} aria-label="Open navigation menu">
          <Menu size={20} />
        </button>
        <div className="topbar-title-group">
          <p className="eyebrow">CampusTrust · Directorate of Online Education</p>
          <h1>{page}</h1>
        </div>
      </div>
      <div className="topbar-filters-area">
        {children}
      </div>
    </header>
  )
}

export default Header
