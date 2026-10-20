import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  Check,
  CheckCircle2,
  CircleCheck,
  Clock,
  Coins,
  CreditCard,
  Download,
  LockKeyhole,
  Percent,
  Receipt,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { Badge } from '../../components/common'
import { exportToCSV } from '../../utils'
import candidateScanImg from '../../assets/candidate-scan.png'

type PaymentRecord = {
  id: string
  txnId: string
  studentId: string
  studentName: string
  department: string
  amount: number
  currency: string
  provider: string
  providerRef: string
  status: 'Paid' | 'Pending' | 'Refunded' | 'Partially Refunded'
  paidAt: string
  avatar: string
  photoUrl?: string
}

type RefundPolicy = {
  id: string
  name: string
  percentage: number | null
  fixedAmount: number | null
  active: boolean
  description: string
}

type RefundRecord = {
  id: string
  refId: string
  studentName: string
  studentId: string
  amountPaid: number
  refundAmount: number
  policyName: string
  idempotencyKey: string
  reason: string
  createdAt: string
  status: 'COMPLETED' | 'PROCESSING'
}

const initialPayments: PaymentRecord[] = [
  { id: 'pay-1', txnId: 'TXN-2026-8841', studentId: 'RA2211003010198', studentName: 'Karthik Raman', department: 'Mechanical Engineering', amount: 2500, currency: 'INR', provider: 'SBI e-Pay', providerRef: 'SBI-9912048', status: 'Paid', paidAt: 'Today, 08:30 AM', avatar: 'KR', photoUrl: candidateScanImg },
  { id: 'pay-2', txnId: 'TXN-2026-8842', studentId: 'RA2211003010123', studentName: 'Ananya Sharma', department: 'Computer Science', amount: 2500, currency: 'INR', provider: 'Razorpay', providerRef: 'pay_Nz82L10m', status: 'Paid', paidAt: 'Yesterday, 04:15 PM', avatar: 'AS' },
  { id: 'pay-3', txnId: 'TXN-2026-8843', studentId: 'RA2211003010271', studentName: 'Priya Nair', department: 'Electronics & Communication', amount: 2500, currency: 'INR', provider: 'BillDesk', providerRef: 'BD-771920', status: 'Paid', paidAt: 'Oct 03, 11:45 AM', avatar: 'PN' },
  { id: 'pay-4', txnId: 'TXN-2026-8844', studentId: 'RA2211003010345', studentName: 'Arjun Mehta', department: 'Civil Engineering', amount: 2500, currency: 'INR', provider: 'Razorpay', providerRef: 'pay_Kk4921Za', status: 'Pending', paidAt: 'Awaiting Bank Auth', avatar: 'AM' },
  { id: 'pay-5', txnId: 'TXN-2026-8845', studentId: 'RA2211003010412', studentName: 'Diya Joseph', department: 'Biotechnology', amount: 2500, currency: 'INR', provider: 'HDFC PG', providerRef: 'HDFC-612984', status: 'Paid', paidAt: 'Oct 02, 02:10 PM', avatar: 'DJ' },
  { id: 'pay-6', txnId: 'TXN-2026-8846', studentId: 'RA2211003010526', studentName: 'Rahul Verma', department: 'Information Technology', amount: 2500, currency: 'INR', provider: 'SBI e-Pay', providerRef: 'SBI-8819441', status: 'Paid', paidAt: 'Oct 01, 09:50 AM', avatar: 'RV', photoUrl: candidateScanImg },
  { id: 'pay-7', txnId: 'TXN-2026-8847', studentId: 'RA2211003010619', studentName: 'Sanjay Krishnan', department: 'Computer Science', amount: 2500, currency: 'INR', provider: 'Razorpay', providerRef: 'pay_Mm8912Pq', status: 'Refunded', paidAt: 'Sep 29, 05:20 PM', avatar: 'SK' },
]

const initialPolicies: RefundPolicy[] = [
  { id: 'pol-1', name: 'Standard Convocation Cancellation', percentage: 80, fixedAmount: null, active: true, description: '80% refund to graduand; 20% retained as university administrative processing fee.' },
  { id: 'pol-2', name: 'Full Medical / Emergency Waiver', percentage: 100, fixedAmount: null, active: false, description: '100% full waiver upon submitting verified medical certificate to CoE office.' },
  { id: 'pol-3', name: 'Late Withdrawal Penalty Policy', percentage: 50, fixedAmount: null, active: false, description: '50% refund for cancellations received within 72 hours of the convocation event.' },
  { id: 'pol-4', name: 'Fixed Regalia Deduction', percentage: null, fixedAmount: 1800, active: false, description: 'Fixed ₹1,800 refund with flat ₹700 robe reservation retention.' },
]

const initialRefunds: RefundRecord[] = [
  { id: 'rfd-1', refId: 'REF-2026-SK01', studentName: 'Sanjay Krishnan', studentId: 'RA2211003010619', amountPaid: 2500, refundAmount: 2000, policyName: 'Standard Convocation Cancellation (80%)', idempotencyKey: 'RFD-2026-SK-8812', reason: 'Graduand opted to receive degree in absentia', createdAt: 'Sep 30, 2026', status: 'COMPLETED' },
]

export function PaymentsRefundsPage() {
  const [tab, setTab] = useState<'transactions' | 'policies' | 'refunds'>('transactions')
  const [payments, setPayments] = useState<PaymentRecord[]>(initialPayments)
  const [policies, setPolicies] = useState<RefundPolicy[]>(initialPolicies)
  const [refunds, setRefunds] = useState<RefundRecord[]>(initialRefunds)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending' | 'Refunded'>('All')
  const [isSyncing, setIsSyncing] = useState(false)
  const [refundTarget, setRefundTarget] = useState<PaymentRecord | null>(null)
  const [refundReason, setRefundReason] = useState('Graduand opted to receive degree in absentia')
  const [showNewPolicyModal, setShowNewPolicyModal] = useState(false)
  const [newPolicyName, setNewPolicyName] = useState('')
  const [newPolicyPercentage, setNewPolicyPercentage] = useState<number>(85)
  const [newPolicyDesc, setNewPolicyDesc] = useState('')
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null)

  const activePolicy = useMemo(() => policies.find(p => p.active) || policies[0], [policies])

  const calculatedRefund = useMemo(() => {
    if (!refundTarget) return { refund: 0, retained: 0 }
    if (activePolicy.percentage != null) {
      const refund = (refundTarget.amount * activePolicy.percentage) / 100
      return { refund, retained: refundTarget.amount - refund }
    }
    if (activePolicy.fixedAmount != null) {
      const refund = Math.min(refundTarget.amount, activePolicy.fixedAmount)
      return { refund, retained: refundTarget.amount - refund }
    }
    return { refund: 0, retained: refundTarget.amount }
  }, [refundTarget, activePolicy])

  const handleSyncFeed = () => {
    setIsSyncing(true)
    setTimeout(() => {
      setIsSyncing(false)
      setNotice({
        message: 'Payment gateway feed reconciled. 4,672 confirmed settlements verified with SBI e-Pay & Razorpay.',
        type: 'success',
      })
    }, 900)
  }

  const handleSelectActivePolicy = (id: string) => {
    setPolicies(prev => prev.map(p => ({ ...p, active: p.id === id })))
    const targetPolicy = policies.find(p => p.id === id)
    setNotice({
      message: `Active refund policy updated to: "${targetPolicy?.name}". Single-active policy constraint enforced.`,
      type: 'info',
    })
  }

  const handleProcessRefund = () => {
    if (!refundTarget) return
    const idempKey = `RFD-2026-${refundTarget.studentId.slice(-4)}-${Date.now().toString().slice(-4)}`
    const newRefund: RefundRecord = {
      id: `rfd-${Date.now()}`,
      refId: `REF-${Date.now().toString(36).toUpperCase()}`,
      studentName: refundTarget.studentName,
      studentId: refundTarget.studentId,
      amountPaid: refundTarget.amount,
      refundAmount: calculatedRefund.refund,
      policyName: `${activePolicy.name} (${activePolicy.percentage ? `${activePolicy.percentage}%` : `₹${activePolicy.fixedAmount}`})`,
      idempotencyKey: idempKey,
      reason: refundReason,
      createdAt: 'Just now',
      status: 'COMPLETED',
    }

    setPayments(prev => prev.map(p => p.id === refundTarget.id ? { ...p, status: 'Refunded' } : p))
    setRefunds(prev => [newRefund, ...prev])
    setNotice({
      message: `Refund of ₹${calculatedRefund.refund.toLocaleString()} processed for ${refundTarget.studentName} (Idempotency Key: ${idempKey}).`,
      type: 'success',
    })
    setRefundTarget(null)
  }

  const handleCreatePolicy = () => {
    if (!newPolicyName.trim()) return
    const newPol: RefundPolicy = {
      id: `pol-${Date.now()}`,
      name: newPolicyName,
      percentage: newPolicyPercentage,
      fixedAmount: null,
      active: false,
      description: newPolicyDesc || `${newPolicyPercentage}% refund with ${100 - newPolicyPercentage}% retention.`,
    }
    setPolicies(prev => [...prev, newPol])
    setShowNewPolicyModal(false)
    setNewPolicyName('')
    setNewPolicyDesc('')
    setNotice({
      message: `Refund policy "${newPol.name}" created successfully.`,
      type: 'success',
    })
  }

  const filteredPayments = useMemo(() => {
    return payments.filter(p => {
      const matchSearch = `${p.studentName} ${p.studentId} ${p.txnId} ${p.providerRef}`.toLowerCase().includes(search.toLowerCase())
      if (!matchSearch) return false
      if (statusFilter === 'All') return true
      return p.status === statusFilter
    })
  }, [payments, search, statusFilter])

  const handleExportCSV = () => {
    if (tab === 'refunds') {
      const headers = [
        'S.No.',
        'Refund Ref',
        'Student Name',
        'Registration Number',
        'Original Fee',
        'Refund Disbursed',
        'Applied Policy',
        'Idempotency Key',
        'Disbursed Date',
        'Status',
      ]
      const rows = refunds.map((r, idx) => [
        idx + 1,
        r.refId,
        r.studentName,
        r.studentId,
        `₹${r.amountPaid}`,
        `₹${r.refundAmount}`,
        r.policyName,
        r.idempotencyKey,
        r.createdAt,
        r.status,
      ])
      exportToCSV(`srm_refunds_ledger_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else if (tab === 'policies') {
      const headers = [
        'S.No.',
        'Policy ID',
        'Policy Name',
        'Percentage',
        'Fixed Amount',
        'Status',
        'Description',
      ]
      const rows = policies.map((pol, idx) => [
        idx + 1,
        pol.id,
        pol.name,
        pol.percentage ? `${pol.percentage}%` : 'N/A',
        pol.fixedAmount ? `₹${pol.fixedAmount}` : 'N/A',
        pol.active ? 'Active' : 'Inactive',
        pol.description,
      ])
      exportToCSV(`srm_refund_policies_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else {
      const headers = [
        'S.No.',
        'Transaction ID',
        'Student Name',
        'Registration Number',
        'Department',
        'Amount',
        'Gateway Provider',
        'Gateway Reference',
        'Payment Date',
        'Status',
      ]
      const rows = filteredPayments.map((p, idx) => [
        idx + 1,
        p.txnId,
        p.studentName,
        p.studentId,
        p.department,
        `₹${p.amount}`,
        p.provider,
        p.providerRef,
        p.paidAt,
        p.status,
      ])
      exportToCSV(`srm_payments_ledger_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    }
  }

  return (
    <div className="page payments-page">
      <section className="welcome">
        <div>
          <span className="section-kicker">CAMPUS TRUST · FINANCIAL SETTLEMENTS</span>
          <h2>Payments & Refunds</h2>
          <p>Reconcile college convocation fee collections, track payment provider webhooks, and process idempotent refunds.</p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" onClick={handleSyncFeed} disabled={isSyncing}>
            <RefreshCw className={isSyncing ? 'spin' : ''} size={16} />
            {isSyncing ? 'Reconciling Gateway Feed...' : 'Sync Gateway Feed'}
          </button>
          <button className="primary" onClick={() => setShowNewPolicyModal(true)}>
            <Coins size={16} /> New Refund Policy
          </button>
        </div>
      </section>

      {/* Top Financial KPI Metrics */}
      <section className="payment-metrics">
        <article>
          <span className="metric-icon allocated"><Coins size={22} /></span>
          <p>
            <small>Total Collections</small>
            <strong>₹1,16,80,000</strong>
            <em>4,672 Graduands Paid @ ₹2,500</em>
          </p>
        </article>
        <article>
          <span className="metric-icon available"><CreditCard size={22} /></span>
          <p>
            <small>Completion Rate</small>
            <strong>93.4%</strong>
            <em>328 Payments Pending</em>
          </p>
        </article>
        <article>
          <span className="metric-icon warning-box"><ArrowDownLeft size={22} /></span>
          <p>
            <small>Refunds Disbursed</small>
            <strong>₹97,95,000</strong>
            <em>{refunds.length} Recorded Refunds</em>
          </p>
        </article>
        <article>
          <span className="metric-icon purple-box"><Receipt size={22} /></span>
          <p>
            <small>Active Refund Policy</small>
            <strong>{activePolicy.percentage ? `${activePolicy.percentage}% Refund` : `₹${activePolicy.fixedAmount}`}</strong>
            <em className="truncate-text">{activePolicy.name}</em>
          </p>
        </article>
      </section>

      {notice && (
        <div className={`payment-notice ${notice.type}`}>
          <CircleCheck size={16} />
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)}><X size={14} /></button>
        </div>
      )}

      {/* Sub Tabs Panel */}
      <section className="panel payment-workspace">
        <div className="payment-tabbar">
          <div className="tab-group">
            <button className={tab === 'transactions' ? 'tab-btn active' : 'tab-btn'} onClick={() => setTab('transactions')}>
              <CreditCard size={15} /> All Transactions & Feed ({payments.length})
            </button>
            <button className={tab === 'policies' ? 'tab-btn active' : 'tab-btn'} onClick={() => setTab('policies')}>
              <Percent size={15} /> Refund Policies ({policies.length})
            </button>
            <button className={tab === 'refunds' ? 'tab-btn active' : 'tab-btn'} onClick={() => setTab('refunds')}>
              <RotateCcw size={15} /> Refund Ledger & Audit ({refunds.length})
            </button>
          </div>
          <button className="secondary export-btn" onClick={handleExportCSV} type="button">
            <Download size={14} /> Export CSV
          </button>
        </div>

        {/* TAB 1: TRANSACTIONS & FEED */}
        {tab === 'transactions' && (
          <div className="tab-content">
            <div className="payment-toolbar">
              <label className="payment-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by student, reg #, txn ID, or gateway ref..."
                />
              </label>
              <div className="filter-chips">
                {(['All', 'Paid', 'Pending', 'Refunded'] as const).map(st => (
                  <button
                    key={st}
                    className={statusFilter === st ? 'filter-chip active' : 'filter-chip'}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="payment-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Txn ID</th>
                    <th>Graduand</th>
                    <th>Department</th>
                    <th>Amount</th>
                    <th>Gateway Provider</th>
                    <th>Payment Date</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p, idx) => (
                    <tr key={p.id}>
                      <td className="sno-td">
                        <span className="table-sno">{idx + 1}</span>
                      </td>
                      <td>
                        <span className="mono-code">{p.txnId}</span>
                      </td>
                      <td>
                        <div className="student-cell">
                          {p.photoUrl ? (
                            <img src={p.photoUrl} alt={p.studentName} className="student-cell-thumb" />
                          ) : (
                            <span>{p.avatar}</span>
                          )}
                          <p>
                            <strong>{p.studentName}</strong>
                            <small>{p.studentId}</small>
                          </p>
                        </div>
                      </td>
                      <td>{p.department}</td>
                      <td>
                        <strong className="amount-cell">₹{p.amount.toLocaleString()}</strong>
                      </td>
                      <td>
                        <div className="provider-cell">
                          <strong>{p.provider}</strong>
                          <small>{p.providerRef}</small>
                        </div>
                      </td>
                      <td>
                        <span className="date-cell"><Clock size={12} /> {p.paidAt}</span>
                      </td>
                      <td>
                        <Badge tone={p.status === 'Paid' ? 'success' : p.status === 'Pending' ? 'warning' : 'danger'}>
                          {p.status}
                        </Badge>
                      </td>
                      <td>
                        {p.status === 'Paid' ? (
                          <button className="secondary refund-action-btn" onClick={() => setRefundTarget(p)}>
                            <RotateCcw size={13} /> Initiate Refund
                          </button>
                        ) : p.status === 'Refunded' ? (
                          <span className="refund-done-pill"><CircleCheck size={12} /> Refunded</span>
                        ) : (
                          <button className="secondary refund-action-btn" onClick={handleSyncFeed}>
                            <RefreshCw size={12} /> Check Status
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: REFUND POLICIES */}
        {tab === 'policies' && (
          <div className="tab-content policies-content">
            <div className="policies-banner">
              <div>
                <h4>Configurable Institutional Refund Policies</h4>
                <p>PostgreSQL schema enforces a unique partial index ensuring only <strong>one active refund policy</strong> applies at any given time.</p>
              </div>
              <button className="primary" onClick={() => setShowNewPolicyModal(true)}>
                <Coins size={14} /> Add New Policy
              </button>
            </div>

            <div className="policies-grid">
              {policies.map(pol => (
                <article key={pol.id} className={`policy-card ${pol.active ? 'active-policy' : ''}`}>
                  <div className="policy-head">
                    <div>
                      <span className="policy-type-badge">
                        {pol.percentage ? `${pol.percentage}% Percentage Rate` : `₹${pol.fixedAmount} Fixed Cap`}
                      </span>
                      <h3>{pol.name}</h3>
                    </div>
                    {pol.active ? (
                      <span className="badge success"><CheckCircle2 size={12} /> ACTIVE</span>
                    ) : (
                      <button className="secondary set-active-btn" onClick={() => handleSelectActivePolicy(pol.id)}>
                        Set as Active
                      </button>
                    )}
                  </div>
                  <p className="policy-desc">{pol.description}</p>
                  <div className="policy-metrics-row">
                    <div>
                      <small>Graduand Refund</small>
                      <strong>{pol.percentage ? `${pol.percentage}% (₹${((2500 * pol.percentage) / 100).toFixed(0)})` : `₹${pol.fixedAmount}`}</strong>
                    </div>
                    <div>
                      <small>Admin Fee Retained</small>
                      <strong>{pol.percentage ? `${100 - pol.percentage}% (₹${(2500 - (2500 * pol.percentage) / 100).toFixed(0)})` : `₹${2500 - (pol.fixedAmount || 0)}`}</strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: REFUND LEDGER & AUDIT */}
        {tab === 'refunds' && (
          <div className="tab-content">
            <div className="refunds-head-bar">
              <div>
                <h4>Processed Refunds Audit Trail</h4>
                <p>Every refund contains an immutable idempotency key and signed provider transaction reference.</p>
              </div>
              <span className="ledger-count">{refunds.length} Disbursed Refunds</span>
            </div>

            <div className="payment-table-scroll">
              <table>
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Refund Ref</th>
                    <th>Graduand</th>
                    <th>Original Fee</th>
                    <th>Refund Disbursed</th>
                    <th>Applied Policy</th>
                    <th>Idempotency Key</th>
                    <th>Disbursed Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {refunds.map((r, idx) => (
                    <tr key={r.id}>
                      <td className="sno-td">
                        <span className="table-sno">{idx + 1}</span>
                      </td>
                      <td><span className="mono-code">{r.refId}</span></td>
                      <td>
                        <div className="student-cell">
                          <span>{r.studentName.slice(0, 2).toUpperCase()}</span>
                          <p>
                            <strong>{r.studentName}</strong>
                            <small>{r.studentId}</small>
                          </p>
                        </div>
                      </td>
                      <td>₹{r.amountPaid.toLocaleString()}</td>
                      <td><strong className="refund-amount-green">₹{r.refundAmount.toLocaleString()}</strong></td>
                      <td><span className="policy-tag">{r.policyName}</span></td>
                      <td><span className="idemp-key">{r.idempotencyKey}</span></td>
                      <td><span className="date-cell"><Clock size={12} /> {r.createdAt}</span></td>
                      <td><Badge tone="success"><CircleCheck size={11} /> {r.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* INITIATE REFUND MODAL */}
      {refundTarget && (
        <div className="modal-backdrop">
          <section className="modal refund-modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <span className="modal-icon warning"><RotateCcw size={20} /></span>
                <div>
                  <h2>Initiate Student Fee Refund</h2>
                  <p>Execute idempotent refund transaction via payment provider gateway.</p>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setRefundTarget(null)}><X size={18} /></button>
            </div>

            <div className="refund-modal-body">
              <div className="target-student-card">
                <div className="student-cell">
                  {refundTarget.photoUrl ? (
                    <img src={refundTarget.photoUrl} alt={refundTarget.studentName} className="student-cell-thumb" />
                  ) : (
                    <span>{refundTarget.avatar}</span>
                  )}
                  <div>
                    <strong>{refundTarget.studentName}</strong>
                    <small>{refundTarget.studentId} · {refundTarget.department}</small>
                  </div>
                </div>
                <Badge tone="success"><CheckCircle2 size={12} /> Paid ₹{refundTarget.amount.toLocaleString()}</Badge>
              </div>

              <div className="calculation-breakdown">
                <h4>Refund Calculation Snapshot</h4>
                <div className="calc-row">
                  <span>Original Convocation Fee Paid:</span>
                  <b>₹{refundTarget.amount.toLocaleString()}</b>
                </div>
                <div className="calc-row">
                  <span>Applied Policy ({activePolicy.name}):</span>
                  <b>{activePolicy.percentage ? `${activePolicy.percentage}%` : `Fixed ₹${activePolicy.fixedAmount}`}</b>
                </div>
                <div className="calc-row highlight">
                  <span>Disbursable Refund Amount:</span>
                  <strong className="text-green">₹{calculatedRefund.refund.toLocaleString()}</strong>
                </div>
                <div className="calc-row fee-row">
                  <span>University Administrative Fee Retained:</span>
                  <span>₹{calculatedRefund.retained.toLocaleString()}</span>
                </div>
              </div>

              <div className="form-field">
                <label>Cancellation Reason</label>
                <select value={refundReason} onChange={e => setRefundReason(e.target.value)}>
                  <option>Graduand opted to receive degree in absentia</option>
                  <option>Medical or compassionate grounds waiver</option>
                  <option>Academic schedule conflict / Postponement</option>
                  <option>Duplicate fee reconciliation</option>
                </select>
              </div>

              <div className="idempotency-note">
                <LockKeyhole size={14} />
                <span>
                  <strong>Idempotency Protected:</strong> An exclusive row lock will be acquired on registration{' '}
                  <code>{refundTarget.studentId}</code> to prevent duplicate refunds.
                </span>
              </div>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setRefundTarget(null)}>Cancel</button>
              <button className="primary danger-bg" onClick={handleProcessRefund}>
                <Check size={16} /> Confirm & Disburse ₹{calculatedRefund.refund.toLocaleString()}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* NEW POLICY MODAL */}
      {showNewPolicyModal && (
        <div className="modal-backdrop">
          <section className="modal policy-modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <span className="modal-icon"><Coins size={20} /></span>
                <div>
                  <h2>Create Refund Policy</h2>
                  <p>Configure percentage or fixed withdrawal parameters.</p>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setShowNewPolicyModal(false)}><X size={18} /></button>
            </div>

            <div className="refund-modal-body">
              <div className="form-field">
                <label>Policy Name</label>
                <input
                  value={newPolicyName}
                  onChange={e => setNewPolicyName(e.target.value)}
                  placeholder="e.g., Early Bird Withdrawal Policy"
                />
              </div>
              <div className="form-field">
                <label>Refund Percentage Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newPolicyPercentage}
                  onChange={e => setNewPolicyPercentage(Number(e.target.value))}
                />
              </div>
              <div className="form-field">
                <label>Policy Description</label>
                <textarea
                  rows={3}
                  value={newPolicyDesc}
                  onChange={e => setNewPolicyDesc(e.target.value)}
                  placeholder="Explain terms, fee retention, and deadlines..."
                />
              </div>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setShowNewPolicyModal(false)}>Cancel</button>
              <button className="primary" onClick={handleCreatePolicy} disabled={!newPolicyName.trim()}>
                <Check size={16} /> Create Policy
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default PaymentsRefundsPage
