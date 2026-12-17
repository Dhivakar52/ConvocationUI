import { useState } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GraduationCap,
  Mail,
  QrCode,
  Share2,
  Ticket,
  UserCheck,
  X,
} from 'lucide-react'
import QRCode from 'react-qr-code'

interface LinkItem {
  id: string
  tag: string
  title: string
  description: string
  linkLabel: string
  url: string
  badgeText: string
  icon: 'ticket' | 'student' | 'staff'
}

export function RegistrationLinkPage() {
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'

  const [activeTab, setActiveTab] = useState<'all' | 'guest' | 'student' | 'staff'>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [shareModalItem, setShareModalItem] = useState<LinkItem | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Current links dataset
  const [guestCouponCode, setGuestCouponCode] = useState('CONV-2026-10245-GUEST-01')

  const linksData: LinkItem[] = [
    {
      id: 'guest',
      tag: 'GUEST COUPON',
      title: 'Share the one-time guest pass link',
      description: 'This coupon can be redeemed once and generates only one guest pass.',
      linkLabel: 'Coupon link',
      url: `${baseUrl}/convocation/?guestCoupon=${guestCouponCode}`,
      badgeText: guestCouponCode,
      icon: 'ticket',
    },
    {
      id: 'student',
      tag: 'STUDENT REGISTRATION',
      title: 'Share the student convocation registration link',
      description: 'Students can use this link to register for the ceremony, gown issuance, and guest allocations.',
      linkLabel: 'Registration link',
      url: `${baseUrl}/convocation/register?type=student&batch=2026`,
      badgeText: 'CONV-2026-STUDENT-REG',
      icon: 'student',
    },
    {
      id: 'staff',
      tag: 'STAFF REGISTRATION',
      title: 'Share the staff & faculty registration link',
      description: 'Staff and faculty members can register for duty allocations, ceremonial robes, and guest duties.',
      linkLabel: 'Registration link',
      url: `${baseUrl}/convocation/register?type=staff&batch=2026`,
      badgeText: 'CONV-2026-STAFF-REG',
      icon: 'staff',
    },
  ]

  const displayLinks =
    activeTab === 'all'
      ? linksData
      : linksData.filter((item) => item.id === activeTab)

  const handleCopy = (linkItem: LinkItem) => {
    navigator.clipboard.writeText(linkItem.url)
    setCopiedId(linkItem.id)
    setToastMessage(`Link copied to clipboard: ${linkItem.tag}`)
    setTimeout(() => {
      setCopiedId(null)
      setToastMessage(null)
    }, 2500)
  }

  const handleShare = async (linkItem: LinkItem) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: linkItem.title,
          text: linkItem.description,
          url: linkItem.url,
        })
        return
      } catch {
        // Fallback to modal if cancelled or unsupported
      }
    }
    setShareModalItem(linkItem)
  }

  const handleGenerateNewCoupon = () => {
    const randomSuffix = Math.floor(10 + Math.random() * 90)
    const newCode = `CONV-2026-10245-GUEST-${randomSuffix}`
    setGuestCouponCode(newCode)
    setToastMessage(`New coupon generated: ${newCode}`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const renderIcon = (type: LinkItem['icon']) => {
    switch (type) {
      case 'student':
        return <GraduationCap size={22} className="text-[#2563EB]" />
      case 'staff':
        return <UserCheck size={22} className="text-[#2563EB]" />
      case 'ticket':
      default:
        return <Ticket size={22} className="text-[#2563EB]" />
    }
  }

  return (
    <div className="w-full min-h-full bg-[#f6f7fc] p-4 sm:p-6 md:p-8 font-dm-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-lg bg-[#10B981] px-4 py-3 text-[13px] font-medium text-white shadow-lg transition-all">
          <CheckCircle2 size={16} />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 hover:opacity-80"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="w-full max-w-[1200px] mx-auto">
        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-[#2459D6] uppercase">
              CONVOCATION 2026
            </span>
            <h1 className="text-[24px] font-bold text-[#0F172A] tracking-tight">
              Registration Links
            </h1>
            <p className="text-[13px] text-[#64748B] mt-0.5">
              Share one-time guest coupons, student registration links, and staff duty registration links.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 rounded-[8px] border border-[#CCD3E1] bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`rounded-[6px] px-3 py-1.5 text-[12px] font-semibold transition ${
                activeTab === 'all'
                  ? 'bg-[#2459D6] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              All Links
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('guest')}
              className={`rounded-[6px] px-3 py-1.5 text-[12px] font-semibold transition ${
                activeTab === 'guest'
                  ? 'bg-[#2459D6] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Guest Coupon
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('student')}
              className={`rounded-[6px] px-3 py-1.5 text-[12px] font-semibold transition ${
                activeTab === 'student'
                  ? 'bg-[#2459D6] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('staff')}
              className={`rounded-[6px] px-3 py-1.5 text-[12px] font-semibold transition ${
                activeTab === 'staff'
                  ? 'bg-[#2459D6] text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              Staff
            </button>
          </div>
        </div>

        {/* Links Cards List */}
        <div className="space-y-6">
          {displayLinks.map((item) => {
            const isCopied = copiedId === item.id
            const isGuestCoupon = item.id === 'guest'

            return (
              <div
                key={item.id}
                className="rounded-[16px] border border-[#CCD3E1]/70 bg-white p-6 sm:p-7 shadow-xs transition hover:border-[#CCD3E1]"
              >
                {/* Top Section */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {/* Icon container */}
                    <div className="w-11 h-11 rounded-[12px] bg-[#EBF5FF] flex items-center justify-center shrink-0">
                      {renderIcon(item.icon)}
                    </div>

                    {/* Texts */}
                    <div>
                      <span className="block text-[11px] font-bold tracking-wider text-[#2563EB] uppercase mb-1">
                        {item.tag}
                      </span>
                      <h2 className="text-[18px] sm:text-[19px] font-bold text-[#0F172A] tracking-tight">
                        {item.title}
                      </h2>
                      <p className="text-[13px] text-[#64748B] mt-1">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  {isGuestCoupon && (
                    <button
                      type="button"
                      onClick={handleGenerateNewCoupon}
                      className="hidden sm:inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#2563EB] hover:underline shrink-0"
                    >
                      + Generate New Code
                    </button>
                  )}
                </div>

                {/* Middle Link Box */}
                <div className="mt-5 rounded-[10px] border border-[#E2E8F0] bg-white p-3.5 px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-2xs">
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] font-medium text-[#64748B] mb-0.5">
                      {item.linkLabel}
                    </span>
                    <p className="text-[13px] sm:text-[13.5px] font-semibold text-[#0F172A] break-all select-all">
                      {item.url}
                    </p>
                  </div>
                  <span className="rounded-[6px] bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#2563EB] shrink-0 self-start sm:self-center">
                    {item.badgeText}
                  </span>
                </div>

                {/* Bottom Actions Row */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {/* Copy Link Button */}
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="h-[38px] rounded-[6px] border border-[#CCD3E1] bg-white px-4 text-[13px] font-semibold text-[#334155] hover:bg-[#F8FAFC] transition flex items-center gap-2 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check size={15} className="text-[#10B981]" />
                          <span className="text-[#10B981]">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={15} />
                          <span>Copy link</span>
                        </>
                      )}
                    </button>

                    {/* Share Link Button */}
                    <button
                      type="button"
                      onClick={() => handleShare(item)}
                      className="h-[38px] rounded-[6px] bg-[#2459D6] hover:bg-[#1D4ED8] px-5 text-[13px] font-semibold text-white transition flex items-center gap-2 cursor-pointer shadow-2xs"
                    >
                      <ArrowRight size={15} strokeWidth={2.4} />
                      <span>Share link</span>
                    </button>
                  </div>

                  {/* Open in new tab preview */}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#64748B] hover:text-[#2563EB] transition"
                  >
                    <span>Test link</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Share Modal */}
      {shareModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-2xs">
          <div className="w-full max-w-[460px] rounded-[16px] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#F1F3F7] pb-3">
              <div className="flex items-center gap-2">
                <Share2 size={18} className="text-[#2563EB]" />
                <h3 className="text-[16px] font-bold text-[#0F172A]">
                  Share {shareModalItem.tag}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShareModalItem(null)}
                className="text-[#94A3B8] hover:text-[#111827]"
              >
                <X size={18} />
              </button>
            </div>

            {/* QR Code */}
            <div className="my-5 flex flex-col items-center justify-center">
              <div className="rounded-[12px] border border-[#E2E8F0] bg-white p-4 shadow-xs">
                <QRCode value={shareModalItem.url} size={150} />
              </div>
              <span className="mt-2 text-[11px] font-medium text-[#64748B]">
                Scan QR code to access directly
              </span>
            </div>

            {/* Share options */}
            <div className="space-y-2 mb-4">
              <a
                href={`mailto:?subject=${encodeURIComponent(shareModalItem.title)}&body=${encodeURIComponent(
                  `Here is the link: ${shareModalItem.url}`
                )}`}
                className="flex items-center gap-3 rounded-[8px] border border-[#E2E8F0] p-2.5 px-3 text-[13px] font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                <div className="grid h-8 w-8 place-items-center rounded-full bg-[#EBF5FF] text-[#2563EB]">
                  <Mail size={15} />
                </div>
                <span>Share via Email</span>
              </a>

              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                  `${shareModalItem.title}: ${shareModalItem.url}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-[8px] border border-[#E2E8F0] p-2.5 px-3 text-[13px] font-semibold text-[#334155] hover:bg-[#F8FAFC]"
              >
                <div className="grid h-8 w-8 place-items-center rounded-full bg-[#DCFCE7] text-[#16A34A]">
                  <QrCode size={15} />
                </div>
                <span>Share via WhatsApp</span>
              </a>
            </div>

            {/* Direct copy */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  handleCopy(shareModalItem)
                  setShareModalItem(null)
                }}
                className="flex-1 rounded-[6px] bg-[#2459D6] py-2.5 text-[13px] font-semibold text-white hover:bg-[#1D4ED8]"
              >
                Copy Link & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default RegistrationLinkPage
