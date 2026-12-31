import type {
  StudentDetailRecord,
  StudentGuestRecord,
} from "./StudentRegistrationDetailPanel";

/**
 * Client-side mock convocation pass download helpers.
 * No Guest Pass or Self Pass API endpoints exist in `servicesApi.ts`.
 * Replace these helpers with real API calls when backend pass endpoints become available.
 */

const sanitizeFilenamePart = (value: string): string =>
  value
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "") || "Pass";

const triggerBlobDownload = (blob: Blob, filename: string) => {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
};

interface PassCardRenderOptions {
  badgeLabel: string;
  title: string;
  subtitle: string;
  accentColor: string;
  headerStart: string;
  headerEnd: string;
  rows: Array<{ label: string; value: string }>;
  footerNote: string;
}

const renderMockPassPngBlob = (options: PassCardRenderOptions): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const width = 820;
    const height = 520;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      reject(new Error("Canvas rendering is unavailable for pass generation."));
      return;
    }

    // Background card
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(20, 20, width - 40, height - 40, 18);
    ctx.fill();
    ctx.stroke();

    // Header gradient banner
    const grad = ctx.createLinearGradient(20, 20, width - 20, 160);
    grad.addColorStop(0, options.headerStart);
    grad.addColorStop(1, options.headerEnd);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(20, 20, width - 40, 132, [18, 18, 0, 0]);
    ctx.fill();

    // Pass type pill
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.beginPath();
    ctx.roundRect(48, 42, 180, 28, 6);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = 'bold 12px "Geist", sans-serif';
    ctx.fillText(options.badgeLabel.toUpperCase(), 62, 60);

    // Title & subtitle
    ctx.font = 'bold 26px "Geist", sans-serif';
    ctx.fillText(options.title, 48, 102, width - 110);

    ctx.fillStyle = "rgba(226, 232, 240, 0.95)";
    ctx.font = '500 14px "Geist", sans-serif';
    ctx.fillText(options.subtitle, 48, 128, width - 110);

    // Two-column detail grid
    const startX = 48;
    const startY = 186;
    const colWidth = 345;
    const rowHeight = 68;

    options.rows.slice(0, 6).forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = startX + col * (colWidth + 30);
      const y = startY + row * rowHeight;

      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, colWidth, 56, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = '600 11px "Geist", sans-serif';
      ctx.fillText(item.label.toUpperCase(), x + 14, y + 21);

      ctx.fillStyle = "#0f172a";
      ctx.font = 'bold 15px "Geist", sans-serif';
      ctx.fillText(item.value || "—", x + 14, y + 43, colWidth - 28);
    });

    // Footer bar
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.roundRect(20, height - 86, width - 40, 66, [0, 0, 18, 18]);
    ctx.fill();

    ctx.fillStyle = options.accentColor;
    ctx.font = '600 13px "Geist", sans-serif';
    ctx.fillText(options.footerNote, 48, height - 48, width - 96);

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Failed to create pass file."));
        return;
      }
      resolve(blob);
    }, "image/png");
  });

export async function downloadMockGuestPass(
  student: StudentDetailRecord,
  guest: StudentGuestRecord,
  guestIndex: number,
): Promise<string> {
  const regNo = sanitizeFilenamePart(
    student.registration_no || student.student_id,
  );
  const guestPart = sanitizeFilenamePart(
    guest.guest_name || `Guest_${guestIndex + 1}`,
  );
  const filename = `Guest_Pass_${regNo}_${guestPart}.png`;
  const seatNo = student.allocation?.seat_no?.trim() || "A-12-08";

  const blob = await renderMockPassPngBlob({
    badgeLabel: `Guest Pass #${guestIndex + 1}`,
    title: guest.guest_name || `Guest ${guestIndex + 1}`,
    subtitle: `Accompanying ${student.student_name} (${student.registration_no || student.student_id})`,
    accentColor: "#1d4ed8",
    headerStart: "#1e3a8a",
    headerEnd: "#2563eb",
    rows: [
      { label: "Guest Name", value: guest.guest_name || "—" },
      { label: "Relationship", value: guest.relationship || "—" },
      { label: "Phone Number", value: guest.phone_number || "—" },
      { label: "Aadhaar Number", value: guest.aadhaar_number || "—" },
      {
        label: "Graduate",
        value: `${student.student_name} (${student.degree || "—"})`,
      },
      { label: "Allocated Seat", value: seatNo },
    ],
    footerNote:
      "2026 Annual Convocation · Dr. T. P. Ganesan Auditorium · Valid for Guest Entry Only",
  });

  triggerBlobDownload(blob, filename);
  return filename;
}

export async function downloadMockSelfPass(
  student: StudentDetailRecord,
): Promise<string> {
  const regNo = sanitizeFilenamePart(
    student.registration_no || student.student_id,
  );
  const studentPart = sanitizeFilenamePart(
    student.student_name || student.student_id,
  );
  const filename = `Self_Pass_${regNo}_${studentPart}.png`;
  const seatNo = student.allocation?.seat_no?.trim() || "A-12-08";

  const blob = await renderMockPassPngBlob({
    badgeLabel: "Graduate Self Pass",
    title: student.student_name || "Graduate Attendee",
    subtitle: `${student.degree || ""}${student.programme_name ? ` · ${student.programme_name}` : ""}`,
    accentColor: "#0c275a",
    headerStart: "#0c275a",
    headerEnd: "#123986",
    rows: [
      { label: "Student Name", value: student.student_name || "—" },
      {
        label: "Register Number",
        value: student.registration_no || student.student_id || "—",
      },
      { label: "Student ID", value: student.student_id || "—" },
      { label: "Study Mode", value: student.study_mode || "—" },
      { label: "Allocated Seat", value: seatNo },
      { label: "Official Email", value: student.official_email || "—" },
    ],
    footerNote:
      "2026 Annual Convocation · Dr. T. P. Ganesan Auditorium · Valid for Graduate Self Entry",
  });

  triggerBlobDownload(blob, filename);
  return filename;
}
