import { useState } from 'react'
import { Search } from 'lucide-react'
import './App.css'
import { Header, Sidebar } from './components/layout'
import {
  CertificateBundlePage,
  GownReceiveReturnPage,
  RefreshmentsPage,
  RegistrationDeskPage,
  SeatListPage,
  StudentsPage,
  VerificationPage,
  QueriesSupportPage,
  RegistrationLinkPage,
  AttendancePage,
  BundleAssignmentPage,
} from './pages'
import type { Page } from './types'
import { useConvocationFilterOptions } from './components/common'

export function App() {
  // Starting page defaults to 'Student List'
  const [page, setPage] = useState<Page>('Student List')
  const [menuOpen, setMenuOpen] = useState(false)

  // Header Filters state for Student List, Seat List, Registration Desk, Gown Receive and return, Refreshments, and Certificate Bundle
  const [query, setQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState('All')
  const [courseFilter, setCourseFilter] = useState('All')
  const [durationFilter, setDurationFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const {
    degrees,
    programs,
    loading: filterOptionsLoading,
    degreeError,
    programError,
  } = useConvocationFilterOptions()
  const selectedDegreeOption = degrees.find((degree) => degree.name === levelFilter)
  const selectedDegreeId =
    selectedDegreeOption && selectedDegreeOption.id > 0 ? selectedDegreeOption.id : null

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        open={menuOpen}
        setPage={setPage}
        close={() => setMenuOpen(false)}
      />
      <main>
        <Header page={page} onMenu={() => setMenuOpen(true)}>
          {(page === 'Student List' ||
            page === 'Students' ||
            page === 'Seat List' ||
            page === 'Registration Desk' ||
            page === 'Gown Receive and return' ||
            page === 'Refreshments' ||
            page === 'Certificate Bundle') && (
            <div className="header-filters-container">
              <div className="header-filter-search">
                <Search size={15} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    page === 'Seat List'
                      ? 'Search Reg. No, Name, Seat...'
                      : page === 'Registration Desk' ||
                        page === 'Gown Receive and return' ||
                        page === 'Refreshments' ||
                        page === 'Certificate Bundle'
                      ? 'Search Reg. No, Name, Program...'
                      : 'Search Reg. No, Name, Email...'
                  }
                />
              </div>

              <select
                className="header-filter-select"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                title={degreeError ?? (filterOptionsLoading ? 'Loading degrees' : 'Filter by Degree')}
              >
                <option value="All">Degree: All</option>
                {degrees.map((degree) => (
                  <option value={degree.name} key={degree.id}>
                    {degree.name}
                  </option>
                ))}
              </select>

              <select
                className="header-filter-select"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                title={programError ?? (filterOptionsLoading ? 'Loading programs' : 'Filter by Program')}
              >
                <option value="All">Program: All</option>
                {programs.map((program) => (
                  <option value={program.name} key={program.id}>
                    {program.name}
                  </option>
                ))}
              </select>

              <select
                className="header-filter-select"
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
                title="Filter by Duration"
              >
                <option value="All">Duration: All</option>
                <option value="3 Years">3 Years</option>
                <option value="2 Years">2 Years</option>
              </select>

              <select
                className="header-filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                title="Filter by Status"
              >
                <option value="All">Status: All</option>
                <option value="In-Person">In-Person</option>
                <option value="Online">Online</option>
                <option value="DegreeRegistered">Degree Reg. (Yes)</option>
                <option value="DegreePending">Degree Reg. (No)</option>
                <option value="GownPaid">Gown Paid (Yes)</option>
                <option value="GownPending">Gown Paid (No)</option>
                <option value="GownReceived">Gown Received (Yes)</option>
                <option value="GownNotReceived">Gown Received (No)</option>
                <option value="GownReturned">Gown Returned (Yes)</option>
                <option value="GownNotReturned">Gown Returned (No)</option>
                <option value="RefreshmentReceived">Refreshments (Yes)</option>
                <option value="RefreshmentPending">Refreshments (No)</option>
              </select>
            </div>
          )}
        </Header>

        {/* Dashboard is temporarily commented out and hidden per request */}
        {/* {page === ('Dashboard' as Page) && (
          <DashboardPage goStudents={() => setPage('Student List')} />
        )} */}

        {(page === 'Student List' || page === 'Students') && (
          <StudentsPage
            query={query}
            levelFilter={levelFilter}
            degreeFilterId={selectedDegreeId}
            courseFilter={courseFilter}
            durationFilter={durationFilter}
            statusFilter={statusFilter}
            onNavigateToVerification={() => setPage('Verification')}
          />
        )}
        {page === 'Seat List' && (
          <SeatListPage
            query={query}
            levelFilter={levelFilter}
            courseFilter={courseFilter}
            durationFilter={durationFilter}
            statusFilter={statusFilter}
          />
        )}
        {page === 'Registration Desk' && (
          <RegistrationDeskPage
            query={query}
            levelFilter={levelFilter}
            degreeFilterId={selectedDegreeId}
            courseFilter={courseFilter}
            durationFilter={durationFilter}
            statusFilter={statusFilter}
            onNavigateToVerification={() => setPage('Verification')}
          />
        )}
        {page === 'Attendance' && <AttendancePage />}
        {page === 'Assign Bundle ID' && <BundleAssignmentPage />}
        {page === 'Gown Receive and return' && (
          <GownReceiveReturnPage
            query={query}
            levelFilter={levelFilter}
            degreeFilterId={selectedDegreeId}
            courseFilter={courseFilter}
            durationFilter={durationFilter}
            statusFilter={statusFilter}
            onNavigateToVerification={() => setPage('Verification')}
          />
        )}
        {page === 'Refreshments' && (
          <RefreshmentsPage
            query={query}
            levelFilter={levelFilter}
            degreeFilterId={selectedDegreeId}
            courseFilter={courseFilter}
            durationFilter={durationFilter}
            statusFilter={statusFilter}
            onNavigateToVerification={() => setPage('Verification')}
          />
        )}
        {page === 'Certificate Bundle' && (
          <CertificateBundlePage
            query={query}
            levelFilter={levelFilter}
            degreeFilterId={selectedDegreeId}
            courseFilter={courseFilter}
            durationFilter={durationFilter}
            statusFilter={statusFilter}
            onNavigateToVerification={() => setPage('Verification')}
          />
        )}
        {page === 'Queries and Supports' && <QueriesSupportPage />}
        {page === 'Registration Link' && <RegistrationLinkPage />}
        {page === 'Verification' && <VerificationPage />}
      </main>
    </div>
  )
}

export default App
