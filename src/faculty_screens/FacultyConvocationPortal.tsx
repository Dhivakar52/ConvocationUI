import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import type { RootState } from "../redux/store";
import {
  extractApiErrorMessage,
  fetchConvocationStaffGraduateDetail,
  fetchConvocationStaffGraduateList,
  fetchConvocationStaffSeatMap,
  mapApiRecordToFacultyStudent,
  mergeFacultyGraduateDetails,
  parsePositiveInt,
  type FacultyGraduateRecord,
} from "../convocation/api/convocationStaff";
import type { SeatAllocation } from "../staffDesk/components/seating/SeatingLayout";
import "./FacultyConvocationPortal.css";

type ConvocationView = "students" | "seating" | "instructions";

const viewCopy: Record<ConvocationView, { title: string; subtitle: string }> = {
  students: {
    title: "Convocation Student List",
    subtitle: "Review graduate details and ceremony allocations",
  },
  seating: {
    title: "Convocation Seating Layout",
    subtitle: "Locate student seats and auditorium entry routes",
  },
  instructions: {
    title: "Convocation Instructions",
    subtitle: "Faculty responsibilities and ceremony procedures",
  },
};

const isConvocationView = (value: string | undefined): value is ConvocationView =>
  value === "students" || value === "seating" || value === "instructions";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function PageHeader({ view }: { view: ConvocationView }) {
  return (
    <header className="faculty-convocation-page-header">
      <div>
        <p>FACULTY CONVOCATION PORTAL</p>
        <h1>{viewCopy[view].title}</h1>
        <span>{viewCopy[view].subtitle}</span>
      </div>
      <div className="faculty-convocation-event-chip">
        <CalendarDays size={18} />
        <div>
          <small>ANNUAL CONVOCATION 2026</small>
          <strong>07 October 2026</strong>
        </div>
      </div>
    </header>
  );
}

function StudentDrawer({
  student,
  isLoading,
  error,
  onClose,
}: {
  student: FacultyGraduateRecord;
  isLoading?: boolean;
  error?: string | null;
  onClose: () => void;
}) {
  return (
    <div className="faculty-convocation-drawer-layer">
      <button
        type="button"
        className="faculty-convocation-drawer-backdrop"
        aria-label="Close student details"
        onClick={onClose}
      />
      <aside className="faculty-convocation-drawer" role="dialog" aria-modal="true">
        <header className="faculty-convocation-drawer-topbar">
          <div>
            <span className="faculty-convocation-drawer-heading-icon"><UserRound size={20} /></span>
            <div>
              <h2>Student Record Details</h2>
              <p>Registration: <strong>{student.registerNumber}</strong></p>
            </div>
          </div>
          <button type="button" aria-label="Close" onClick={onClose}><X size={20} /></button>
        </header>

        <div className="faculty-convocation-drawer-body">
          {isLoading && (
            <div className="rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 py-2 text-xs font-medium text-[#1d4ed8]">
              Fetching latest graduate details…
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          <div className="faculty-convocation-drawer-summary">
            <span className="faculty-convocation-avatar large">{initials(student.name)}</span>
            <div>
              <div className="faculty-convocation-drawer-name">
                <h2>{student.name}</h2>
                <span>{student.degree.startsWith("M") ? "PG" : "UG"}</span>
                <b>{student.degreeMode}</b>
              </div>
              <strong>{student.degree} — {student.program}</strong>
              <small><Mail size={14} /> {student.officialEmail}</small>
            </div>
          </div>

          <section>
            <h3><UserRound size={16} /> Academic &amp; Personal Information</h3>
            <dl>
              <div><dt>Registration Number</dt><dd>{student.registerNumber}</dd></div>
              <div><dt>Program / Course</dt><dd>{student.degree} — {student.program}</dd></div>
              <div><dt>Aadhaar No.</dt><dd>{student.aadhaarNumber}</dd></div>
              <div><dt>Mobile No.</dt><dd>{student.mobileNumber}</dd></div>
              <div><dt>Official Email</dt><dd>{student.officialEmail}</dd></div>
              <div><dt>Personal Email</dt><dd>{student.personalEmail}</dd></div>
              <div><dt>Degree</dt><dd>{student.degree}</dd></div>
              <div><dt>Program</dt><dd>{student.program}</dd></div>
              <div><dt>Graduation Type</dt><dd>{student.graduationType}</dd></div>
              <div><dt>Degree Mode</dt><dd>{student.degreeMode}</dd></div>
              <div><dt>Faculty Name</dt><dd>{student.facultyName}</dd></div>
            </dl>
          </section>

          <section>
            <h3><CalendarDays size={16} /> Convocation Information</h3>
            <dl>
              <div><dt>Convocation Name</dt><dd>{student.convocationName}</dd></div>
              <div><dt>Academic Year</dt><dd>{student.academicYear}</dd></div>
              <div><dt>Convocation Date</dt><dd>{student.convocationDate}</dd></div>
              <div><dt>Convocation Reg. No.</dt><dd>{student.registrationId}</dd></div>
              <div><dt>Venue Name</dt><dd>{student.venueName}</dd></div>
              <div className="wide"><dt>Venue Address</dt><dd><MapPin size={13} /> {student.venueAddress}</dd></div>
            </dl>
          </section>

          <section>
            <h3><MapPin size={16} /> Convocation Registration &amp; Seating</h3>
            <dl>
              <div><dt>Degree Registered</dt><dd><span className="faculty-convocation-yes">Yes</span></dd></div>
              <div><dt>Convocation Registered</dt><dd><span className="faculty-convocation-yes">{student.registered ? "Yes" : "No"}</span></dd></div>
              <div><dt>Allocated Seat No.</dt><dd>Front–{student.row}–{student.seat}</dd></div>
              <div><dt>Guest Count</dt><dd>{student.guestCount}</dd></div>
              <div><dt>Registered At</dt><dd>{student.registeredAt}</dd></div>
              <div><dt>Bundle ID</dt><dd>{student.bundleId}</dd></div>
            </dl>
          </section>

          <section>
            <h3><CircleCheck size={16} /> Event Fulfilment</h3>
            <dl>
              <div><dt>Gown Paid</dt><dd>{student.gownPaid ? "Yes" : "No"}</dd></div>
              <div><dt>Gown Paid At</dt><dd>{student.gownPaidAt}</dd></div>
              <div><dt>Tag Issued</dt><dd>{student.tagIssued ? "Yes" : "No"}</dd></div>
              <div><dt>Tag Issued At</dt><dd>{student.tagIssuedAt}</dd></div>
              <div><dt>Gown Received</dt><dd>{student.gownReceived ? "Yes" : "No"}</dd></div>
              <div><dt>Gown Received At</dt><dd>{student.gownReceivedAt}</dd></div>
              <div><dt>Gown Returned</dt><dd>{student.gownReturned ? "Yes" : "No"}</dd></div>
              <div><dt>Gown Returned At</dt><dd>{student.gownReturnedAt}</dd></div>
              <div><dt>Refreshment Received</dt><dd>{student.refreshmentReceived ? "Yes" : "No"}</dd></div>
              <div><dt>Refreshment Received At</dt><dd>{student.refreshmentReceivedAt}</dd></div>
              <div><dt>Tokens</dt><dd>{student.tokens}</dd></div>
            </dl>
          </section>
        </div>

        <footer className="faculty-convocation-drawer-footer">
          <button type="button" onClick={onClose}>Close</button>
        </footer>
      </aside>
    </div>
  );
}

function StudentListView() {
  const auth = useSelector((state: RootState) => state.authSlice);
  const empId = useMemo(
    () =>
      parsePositiveInt(auth.emp_id) ??
      parsePositiveInt(auth.profileDetails?.employeeId) ??
      parsePositiveInt(auth.userDetails?.userRefId) ??
      undefined,
    [auth.emp_id, auth.profileDetails?.employeeId, auth.userDetails?.userRefId],
  );
  const [students, setStudents] = useState<FacultyGraduateRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<FacultyGraduateRecord | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const detailReqRef = useRef(0);

  const loadGraduates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchConvocationStaffGraduateList(
        {
          searchText: query.trim(),
          pageNo: 0,
          recordCount: 0,
          ...(empId ? { empID: empId } : {}),
        },
        auth.token || undefined,
      );
      setStudents(result.items.map((item, idx) => mapApiRecordToFacultyStudent(item, idx)));
    } catch (err) {
      setStudents([]);
      setError(extractApiErrorMessage(err, "Unable to load graduate list."));
    } finally {
      setIsLoading(false);
    }
  }, [auth.token, empId, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadGraduates();
    }, 250);
    return () => window.clearTimeout(timer);
  }, [loadGraduates]);

  const handleOpenStudent = useCallback(
    async (student: FacultyGraduateRecord) => {
      setSelected(student);
      setDetailError(null);
      const numericId = parsePositiveInt(student.studentId ?? student.id);
      if (!numericId) {
        setIsLoadingDetail(false);
        return;
      }
      const reqId = ++detailReqRef.current;
      setIsLoadingDetail(true);
      try {
        const record = await fetchConvocationStaffGraduateDetail(numericId, auth.token || undefined);
        if (detailReqRef.current !== reqId) return;
        if (record) {
          const detail = mapApiRecordToFacultyStudent(record);
          setSelected((current) =>
            current && current.id === student.id ? mergeFacultyGraduateDetails(current, detail) : current,
          );
        }
      } catch (err) {
        if (detailReqRef.current !== reqId) return;
        setDetailError(extractApiErrorMessage(err, "Unable to load student details."));
      } finally {
        if (detailReqRef.current === reqId) setIsLoadingDetail(false);
      }
    },
    [auth.token],
  );

  const filtered = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return students;
    return students.filter((student) =>
      [student.name, student.registerNumber, student.degree, student.program]
        .join(" ")
        .toLowerCase()
        .includes(value),
    );
  }, [students, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activePage = Math.min(page, pageCount);
  const start = (activePage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  return (
    <>
      <section className="faculty-convocation-panel">
        <div className="faculty-convocation-panel-head">
          <div>
            <p>EVENT OPERATIONS</p>
            <h2>Student List</h2>
          </div>
          <label className="faculty-convocation-search">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder="Filter students by name, reg id, department…"
            />
          </label>
        </div>
        {error && (
          <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadGraduates()}
              className="rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}
        <div className="faculty-convocation-table-wrap">
          <table>
            <thead>
              <tr>
                <th>S.NO.</th><th>STUDENT NAME</th><th>REGISTER NO.</th>
                <th>ACADEMIC YEAR</th><th>MOBILE NO.</th><th>PERSONAL EMAIL</th>
                <th>OFFICIAL EMAIL</th><th>DEGREE</th><th>PROGRAM</th>
                <th>GRADUATION TYPE</th><th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan={11} className="faculty-convocation-empty">Loading graduate list…</td></tr>
              )}
              {!isLoading && rows.map((student, index) => (
                <tr key={student.id} className={selected?.id === student.id ? "selected" : ""}>
                  <td>{start + index + 1}</td>
                  <td><div className="faculty-convocation-student-cell"><strong>{student.name}</strong></div></td>
                  <td><button type="button" className="faculty-registration-link" onClick={() => void handleOpenStudent(student)}>{student.registerNumber}</button></td>
                  <td>{student.academicYear}</td><td>{student.mobileNumber}</td>
                  <td>{student.personalEmail}</td><td>{student.officialEmail}</td><td>{student.degree}</td>
                  <td>{student.program}</td><td><span className="faculty-convocation-status">{student.graduationType}</span></td>
                  <td><button type="button" aria-label={`View ${student.name}`} className="faculty-convocation-view-button" onClick={() => void handleOpenStudent(student)}><span /><span /><span /></button></td>
                </tr>
              ))}
              {!isLoading && rows.length === 0 && <tr><td colSpan={11} className="faculty-convocation-empty">{error ? "Unable to load students." : "No students found."}</td></tr>}
            </tbody>
          </table>
        </div>
        <footer className="faculty-convocation-pagination">
          <span>Showing {filtered.length ? start + 1 : 0}–{Math.min(start + pageSize, filtered.length)} of {filtered.length} students</span>
          <div>
            <label>Rows <select value={pageSize} onChange={(event) => { setPageSize(Math.max(10, Number(event.target.value))); setPage(1); }}><option value={10}>10</option><option value={15}>15</option><option value={20}>20</option></select></label>
            <button type="button" disabled={activePage === 1} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={16} /></button>
            <b>{activePage}</b>
            <button type="button" disabled={activePage === pageCount} onClick={() => setPage((value) => value + 1)}><ChevronRight size={16} /></button>
          </div>
        </footer>
      </section>
      {selected && (
        <StudentDrawer
          student={selected}
          isLoading={isLoadingDetail}
          error={detailError}
          onClose={() => {
            detailReqRef.current += 1;
            setSelected(null);
            setIsLoadingDetail(false);
            setDetailError(null);
          }}
        />
      )}
    </>
  );
}

function SeatingView() {
  const auth = useSelector((state: RootState) => state.authSlice);
  const empId = useMemo(
    () =>
      parsePositiveInt(auth.emp_id) ??
      parsePositiveInt(auth.profileDetails?.employeeId) ??
      parsePositiveInt(auth.userDetails?.userRefId) ??
      undefined,
    [auth.emp_id, auth.profileDetails?.employeeId, auth.userDetails?.userRefId],
  );
  const [allocations, setAllocations] = useState<SeatAllocation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [gateId, setGateId] = useState<1 | 2>(1);

  const loadSeatMap = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchConvocationStaffSeatMap(
        { ...(empId ? { empID: empId } : {}) },
        auth.token || undefined,
      );
      setAllocations(result.items);
      setSelectedId((curr) =>
        curr && result.items.some((s) => s.id === curr) ? curr : (result.items[0]?.id || ""),
      );
    } catch (err) {
      setAllocations([]);
      setError(extractApiErrorMessage(err, "Unable to load seat map."));
    } finally {
      setIsLoading(false);
    }
  }, [auth.token, empId]);

  useEffect(() => {
    void loadSeatMap();
  }, [loadSeatMap]);

  const selected = allocations.find((item) => item.id === selectedId) || allocations[0] || null;
  const rows = "ABCDEFGHIJKL".split("");
  const blocks = [
    { x0: 40, start: 1, count: 8 },
    { x0: 256, start: 9, count: 10 },
    { x0: 516, start: 19, count: 8 },
  ];
  const aisles = [236, 496];
  const pitch = 22;
  const crossY = 458;
  const rowY = (index: number) => 120 + index * 28;
  const gates = {
    1: { x: 236, y: 488, label: "Gate 1" },
    2: { x: 496, y: 488, label: "Gate 2" },
  };
  const occupiedSeats = useMemo(
    () => new Set(allocations.map((a) => `${a.row}-${a.seat}`)),
    [allocations],
  );
  const selectedSeatId = selected ? `${selected.row}-${selected.seat}` : "";
  const selectedRowIndex = selected ? rows.indexOf(selected.row) : -1;
  const selectedBlockIndex = selected
    ? blocks.findIndex(
        (block) =>
          selected.seat >= block.start &&
          selected.seat < block.start + block.count,
      )
    : -1;
  const selectedBlock = selectedBlockIndex >= 0 ? blocks[selectedBlockIndex] : undefined;
  const selectedPosition =
    selected && selectedRowIndex >= 0 && selectedBlock
      ? {
          row: selected.row,
          seat: selected.seat,
          blockIndex: selectedBlockIndex,
          block: selectedBlock,
          x:
            selectedBlock.x0 +
            (selected.seat - selectedBlock.start) * pitch +
            9,
          y: rowY(selectedRowIndex),
        }
      : null;
  const aisleFor = (position: NonNullable<typeof selectedPosition>) => {
    if (position.blockIndex === 0) return aisles[0];
    if (position.blockIndex === 2) return aisles[1];
    return Math.abs(position.x - aisles[0]) <=
      Math.abs(position.x - aisles[1])
      ? aisles[0]
      : aisles[1];
  };
  const selectedGate = gates[gateId];
  const selectedAisle = selectedPosition ? aisleFor(selectedPosition) : aisles[0];
  const routePoints = selectedPosition
    ? [
        [selectedGate.x, selectedGate.y - 14],
        [selectedGate.x, crossY],
        [selectedAisle, crossY],
        [selectedAisle, selectedPosition.y],
        [selectedPosition.x, selectedPosition.y],
      ]
        .filter(
          (point, index, points) =>
            index === 0 ||
            point[0] !== points[index - 1][0] ||
            point[1] !== points[index - 1][1],
        )
        .map((point) => point.join(","))
        .join(" ")
    : "";
  const directions = selectedPosition
    ? (() => {
        const side = selectedPosition.x > selectedAisle ? "right" : "left";
        const count =
          side === "right"
            ? selectedPosition.seat -
                (selectedAisle === aisles[0]
                  ? selectedPosition.blockIndex === 1
                    ? 9
                    : 1
                  : 19) +
              1
            : selectedPosition.block.start +
              selectedPosition.block.count -
              1 -
              selectedPosition.seat +
              1;
        const result = [`Enter through ${selectedGate.label}.`];
        if (selectedGate.x !== selectedAisle) {
          result.push(
            `Walk along the cross aisle to the ${selectedAisle === aisles[0] ? "left" : "right"} aisle.`,
          );
        }
        result.push(
          `Walk up the aisle towards the stage to Row ${selectedPosition.row}.`,
          `Turn ${side} and go ${count} seat${count > 1 ? "s" : ""} in. Your seat is ${selectedPosition.row}${selectedPosition.seat}.`,
        );
        return result;
      })()
    : [selected ? `Allocated seat is ${selected.row}-${selected.seat}.` : "No seat selected."];

  if (isLoading) {
    return (
      <section className="faculty-convocation-seating">
        <div className="faculty-convocation-empty">Loading seat map…</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="faculty-convocation-seating">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadSeatMap()}
            className="rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  if (!selected) {
    return (
      <section className="faculty-convocation-seating">
        <div className="faculty-convocation-empty">No seat allocations available.</div>
      </section>
    );
  }

  return (
    <section className="faculty-convocation-seating">
      <div className="faculty-convocation-seating-grid">
        <aside>
          <p>SEAT LOCATOR</p>
          <h3>Allocated attendees <span>{allocations.length}</span></h3>
          {allocations.map((student) => (
            <button type="button" key={student.id} className={selected.id === student.id ? "active" : ""} onClick={() => setSelectedId(student.id)}>
              <span className="faculty-convocation-avatar">{initials(student.name)}</span>
              <span><strong>{student.name}</strong><small>{student.registerNumber}</small></span>
              <b>{student.row}-{student.seat}</b>
            </button>
          ))}
        </aside>
        <div className="faculty-convocation-map-card">
          <div className="faculty-convocation-map-eyebrow">DR. T. P. GANESAN AUDITORIUM</div>
          <div className="faculty-convocation-map-title"><h3>Convocation Seat Finder</h3><span>Welcome, <strong>{selected.name}</strong>. Your allocated seat is <strong>{selected.row}-{selected.seat}</strong>.</span></div>
          <div className="faculty-convocation-map-shell" aria-label="Auditorium seating map">
            <svg
              className="faculty-convocation-seat-finder-svg"
              viewBox="0 0 760 520"
              role="img"
              aria-label="Auditorium seating map"
            >
              <rect className="faculty-convocation-svg-stage" x="200" y="20" width="360" height="36" rx="8" />
              <text className="faculty-convocation-svg-stage-label" x="380" y="43" textAnchor="middle">STAGE</text>
              {rows.map((row, rowIndex) => (
                <g key={row}>
                  <text className="faculty-convocation-svg-row-label" x="14" y={rowY(rowIndex) + 4}>{row}</text>
                  {blocks.flatMap((block) =>
                    Array.from({ length: block.count }, (_, seatIndex) => {
                      const seat = block.start + seatIndex;
                      const seatId = `${row}-${seat}`;
                      const className =
                        seatId === selectedSeatId
                          ? "faculty-convocation-svg-seat mine"
                          : occupiedSeats.has(seatId)
                            ? "faculty-convocation-svg-seat taken"
                            : "faculty-convocation-svg-seat";
                      return (
                        <rect
                          key={seatId}
                          className={className}
                          x={block.x0 + seatIndex * pitch}
                          y={rowY(rowIndex) - 9}
                          width="18"
                          height="18"
                          rx="4"
                        >
                          <title>{seatId}</title>
                        </rect>
                      );
                    }),
                  )}
                </g>
              ))}
              {Object.entries(gates).map(([id, gate]) => {
                const numericId = Number(id) as 1 | 2;
                return (
                <g
                  key={id}
                  className="faculty-convocation-svg-gate-toggle"
                  role="button"
                  tabIndex={0}
                  aria-label={`Use ${gate.label}`}
                  aria-pressed={gateId === numericId}
                  onClick={() => setGateId(numericId)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setGateId(numericId);
                    }
                  }}
                >
                  <rect className={`faculty-convocation-svg-gate ${gateId === numericId ? "active" : ""}`} x={gate.x - 34} y={gate.y - 14} width="68" height="28" rx="6" />
                  <text className="faculty-convocation-svg-gate-label" x={gate.x} y={gate.y + 4} textAnchor="middle">{gate.label}</text>
                </g>
                );
              })}
              {selectedPosition && <polyline key={`${selectedSeatId}-${gateId}`} className="faculty-convocation-svg-route" points={routePoints} />}
            </svg>
          </div>
          <div className="faculty-convocation-seat-legend">
            <span><i /> Available</span><span><i className="occupied" /> Occupied</span>
            <span><i className="selected" /> Your seat</span><span><i className="route" /> Route</span>
          </div>
          <ol className="faculty-convocation-route-steps">
            {directions.map((direction, index) => <li key={direction}><b>{index + 1}.</b> {direction}</li>)}
          </ol>
        </div>
      </div>
    </section>
  );
}

const instructionGroups = [
  { number: "01", title: "Before the ceremony", description: "Complete these checks before students arrive.", items: ["Report to the assigned faculty help desk by 08:00 AM.", "Confirm the student roster and seating allocation.", "Keep the QR scanner and manual lookup process ready.", "Escalate missing allocations to the Convocation Desk Lead."] },
  { number: "02", title: "Student coordination", description: "Follow this sequence while guiding graduates.", items: ["Verify the student register number and identity.", "Confirm the assigned gate, row and seat.", "Direct students to the correct auditorium entrance.", "Keep aisles and emergency exits clear."] },
  { number: "03", title: "After the ceremony", description: "Complete handover before leaving the venue.", items: ["Guide students to gown-return and certificate counters.", "Report unresolved cases to Academic Operations.", "Reconcile attendance notes with the desk lead.", "Sign off only after the assigned block is cleared."] },
];

function InstructionsView() {
  return (
    <section className="faculty-convocation-instructions">
      <div className="faculty-convocation-event-strip">
        <CalendarDays size={22} /><div><small>CEREMONY DATE</small><strong>07 October 2026</strong></div>
        <div><small>TIME</small><strong>09:30 AM</strong></div><div><small>VENUE</small><strong>Dr. T. P. Ganesan Auditorium</strong></div>
        <div><small>REPORTING WINDOW</small><strong>08:00 AM – 08:20 AM</strong></div>
      </div>
      <div className="faculty-convocation-instruction-grid">
        {instructionGroups.map((group) => (
          <article key={group.number}>
            <div className="faculty-convocation-instruction-title"><span><ShieldCheck size={20} /></span><div><small>{group.number}</small><h2>{group.title}</h2></div></div>
            <p>{group.description}</p>
            <ol>{group.items.map((item, index) => <li key={item}><span>{index + 1}</span>{item}</li>)}</ol>
          </article>
        ))}
      </div>
      <div className="faculty-convocation-note"><CircleCheck size={22} /><div><small>FACULTY SUPPORT</small><h3>Need help during the ceremony?</h3><p>Contact the Convocation Desk Lead at Counter 04 or call the Academic Operations help desk.</p></div><span><Clock3 size={16} /> Available from 07:30 AM</span></div>
    </section>
  );
}

export default function FacultyConvocationPortal() {
  const { view } = useParams();
  if (!isConvocationView(view)) {
    return <Navigate to="/faculty/dashboard/convocation/students" replace />;
  }
  return (
    <div className="faculty-convocation-page">
      {view === "instructions" && <PageHeader view={view} />}
      {view === "students" && <StudentListView />}
      {view === "seating" && <SeatingView />}
      {view === "instructions" && <InstructionsView />}
    </div>
  );
}
