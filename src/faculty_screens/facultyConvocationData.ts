export type FacultyConvocationStudent = {
  id: string;
  name: string;
  registerNumber: string;
  academicYear: string;
  mobileNumber: string;
  personalEmail: string;
  officialEmail: string;
  degree: string;
  program: string;
  graduationType: string;
  degreeMode: string;
  aadhaarNumber: string;
  facultyName: string;
  registrationId: string;
  convocationName: string;
  convocationDate: string;
  venueName: string;
  venueAddress: string;
  registered: boolean;
  registeredAt: string;
  guestCount: number;
  bundleId: string;
  gownPaid: boolean;
  gownPaidAt: string;
  tagIssued: boolean;
  tagIssuedAt: string;
  gownReceived: boolean;
  gownReceivedAt: string;
  gownReturned: boolean;
  gownReturnedAt: string;
  refreshmentReceived: boolean;
  refreshmentReceivedAt: string;
  tokens: number;
  row: string;
  seat: number;
  gate: string;
};

const PRIMARY_CONVOCATION_STUDENTS: FacultyConvocationStudent[] = [
  {
    id: "student-1",
    name: "Arun Menon",
    registerNumber: "RA2011003010245",
    academicYear: "2025–2026",
    mobileNumber: "+91 98765 43210",
    personalEmail: "arun.menon@gmail.com",
    officialEmail: "arun.menon@srmist.edu.in",
    degree: "MBA",
    program: "Master of Business Administration",
    graduationType: "Distance Education",
    degreeMode: "Distance Education",
    aadhaarNumber: "XXXX XXXX 4242",
    facultyName: "Dr. Meena Krishnan",
    registrationId: "CONV-2026-10245",
    convocationName: "Annual Convocation 2026",
    convocationDate: "07 October 2026",
    venueName: "Dr. T. P. Ganesan Auditorium",
    venueAddress: "SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203",
    registered: true,
    registeredAt: "18 September 2026, 10:30 AM",
    guestCount: 1,
    bundleId: "BND-2026-10245",
    gownPaid: true,
    gownPaidAt: "18 September 2026, 10:34 AM",
    tagIssued: true,
    tagIssuedAt: "07 October 2026, 08:18 AM",
    gownReceived: true,
    gownReceivedAt: "07 October 2026, 08:25 AM",
    gownReturned: false,
    gownReturnedAt: "—",
    refreshmentReceived: true,
    refreshmentReceivedAt: "07 October 2026, 11:45 AM",
    tokens: 2,
    row: "A",
    seat: 25,
    gate: "Gate 02",
  },
  {
    id: "student-2",
    name: "Priya Sharma",
    registerNumber: "RA2011003010112",
    academicYear: "2025–2026",
    mobileNumber: "+91 98401 22334",
    personalEmail: "priyasharma@gmail.com",
    officialEmail: "priya.sharma@srmist.edu.in",
    degree: "MCA",
    program: "Master of Computer Applications",
    graduationType: "Online Education",
    degreeMode: "Online Education", aadhaarNumber: "XXXX XXXX 6118", facultyName: "Dr. S. Prakash",
    registrationId: "CONV-2026-10112", convocationName: "Annual Convocation 2026", convocationDate: "07 October 2026",
    venueName: "Dr. T. P. Ganesan Auditorium", venueAddress: "SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203",
    registered: true, registeredAt: "18 September 2026, 10:32 AM", guestCount: 1, bundleId: "BND-2026-10112",
    gownPaid: true, gownPaidAt: "18 September 2026, 10:36 AM", tagIssued: true, tagIssuedAt: "07 October 2026, 08:22 AM",
    gownReceived: true, gownReceivedAt: "07 October 2026, 08:31 AM", gownReturned: true, gownReturnedAt: "07 October 2026, 03:15 PM",
    refreshmentReceived: true, refreshmentReceivedAt: "07 October 2026, 11:52 AM", tokens: 2,
    row: "B",
    seat: 14,
    gate: "Gate 02",
  },
  {
    id: "student-3",
    name: "Rohan Verma",
    registerNumber: "RA2011003010489",
    academicYear: "2025–2026",
    mobileNumber: "+91 98842 77109",
    personalEmail: "rohanv@gmail.com",
    officialEmail: "rohan.verma@srmist.edu.in",
    degree: "M.Com",
    program: "Master of Commerce",
    graduationType: "Distance Education",
    degreeMode: "Distance Education", aadhaarNumber: "XXXX XXXX 9087", facultyName: "Dr. Vivek Nair",
    registrationId: "CONV-2026-10489", convocationName: "Annual Convocation 2026", convocationDate: "07 October 2026",
    venueName: "Dr. T. P. Ganesan Auditorium", venueAddress: "SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203",
    registered: true, registeredAt: "18 September 2026, 11:05 AM", guestCount: 1, bundleId: "BND-2026-10489",
    gownPaid: true, gownPaidAt: "18 September 2026, 11:10 AM", tagIssued: false, tagIssuedAt: "—",
    gownReceived: false, gownReceivedAt: "—", gownReturned: false, gownReturnedAt: "—",
    refreshmentReceived: false, refreshmentReceivedAt: "—", tokens: 0,
    row: "C",
    seat: 8,
    gate: "Gate 01",
  },
  {
    id: "student-4",
    name: "Ananya Iyer",
    registerNumber: "RA2011003010733",
    academicYear: "2025–2026",
    mobileNumber: "+91 97910 88221",
    personalEmail: "ananya.iyer@gmail.com",
    officialEmail: "ananya.iyer@srmist.edu.in",
    degree: "BCA",
    program: "Bachelor of Computer Applications",
    graduationType: "Online Education",
    degreeMode: "Online Education", aadhaarNumber: "XXXX XXXX 1733", facultyName: "Dr. Lakshmi Rao",
    registrationId: "CONV-2026-10733", convocationName: "Annual Convocation 2026", convocationDate: "07 October 2026",
    venueName: "Dr. T. P. Ganesan Auditorium", venueAddress: "SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203",
    registered: true, registeredAt: "18 September 2026, 11:22 AM", guestCount: 1, bundleId: "BND-2026-10733",
    gownPaid: true, gownPaidAt: "18 September 2026, 11:26 AM", tagIssued: true, tagIssuedAt: "07 October 2026, 08:28 AM",
    gownReceived: false, gownReceivedAt: "—", gownReturned: false, gownReturnedAt: "—",
    refreshmentReceived: true, refreshmentReceivedAt: "07 October 2026, 12:05 PM", tokens: 1,
    row: "D",
    seat: 22,
    gate: "Gate 02",
  },
  {
    id: "student-5",
    name: "Karthik Raman",
    registerNumber: "RA2011003010901",
    academicYear: "2025–2026",
    mobileNumber: "+91 99620 11448",
    personalEmail: "karthik.raman@gmail.com",
    officialEmail: "karthik.raman@srmist.edu.in",
    degree: "BBA",
    program: "Bachelor of Business Administration",
    graduationType: "Distance Education",
    degreeMode: "Distance Education", aadhaarNumber: "XXXX XXXX 3901", facultyName: "Dr. Meena Krishnan",
    registrationId: "CONV-2026-10901", convocationName: "Annual Convocation 2026", convocationDate: "07 October 2026",
    venueName: "Dr. T. P. Ganesan Auditorium", venueAddress: "SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203",
    registered: true, registeredAt: "18 September 2026, 09:48 AM", guestCount: 1, bundleId: "BND-2026-10901",
    gownPaid: true, gownPaidAt: "18 September 2026, 09:51 AM", tagIssued: true, tagIssuedAt: "07 October 2026, 08:12 AM",
    gownReceived: true, gownReceivedAt: "07 October 2026, 08:19 AM", gownReturned: false, gownReturnedAt: "—",
    refreshmentReceived: true, refreshmentReceivedAt: "07 October 2026, 11:38 AM", tokens: 2,
    row: "E",
    seat: 5,
    gate: "Gate 03",
  },
];

type AdditionalStudentSeed = {
  name: string;
  registerNumber: string;
  degree: string;
  program: string;
  graduationType: "Distance Education" | "Online Education";
  row: string;
  seat: number;
  gate: "Gate 01" | "Gate 02";
};

const ADDITIONAL_STUDENT_SEEDS: AdditionalStudentSeed[] = [
  { name: "Meera Iyer", registerNumber: "RA2011003011024", degree: "MBA", program: "Master of Business Administration", graduationType: "Online Education", row: "F", seat: 12, gate: "Gate 01" },
  { name: "Sanjay Krishnan", registerNumber: "RA2011003011187", degree: "MCA", program: "Master of Computer Applications", graduationType: "Distance Education", row: "G", seat: 19, gate: "Gate 02" },
  { name: "Diya Joseph", registerNumber: "RA2011003011249", degree: "M.Com", program: "Master of Commerce", graduationType: "Online Education", row: "H", seat: 7, gate: "Gate 01" },
  { name: "Rahul Verma", registerNumber: "RA2011003011376", degree: "BCA", program: "Bachelor of Computer Applications", graduationType: "Distance Education", row: "I", seat: 16, gate: "Gate 02" },
  { name: "Nisha Patel", registerNumber: "RA2011003011428", degree: "BBA", program: "Bachelor of Business Administration", graduationType: "Online Education", row: "J", seat: 23, gate: "Gate 02" },
  { name: "Aditya Rao", registerNumber: "RA2011003011563", degree: "MBA", program: "Master of Business Administration", graduationType: "Distance Education", row: "K", seat: 4, gate: "Gate 01" },
  { name: "Kavya Nair", registerNumber: "RA2011003011692", degree: "MCA", program: "Master of Computer Applications", graduationType: "Online Education", row: "L", seat: 14, gate: "Gate 02" },
  { name: "Vikram Reddy", registerNumber: "RA2011003011745", degree: "M.Com", program: "Master of Commerce", graduationType: "Distance Education", row: "A", seat: 21, gate: "Gate 02" },
  { name: "Sneha Kumar", registerNumber: "RA2011003011881", degree: "BCA", program: "Bachelor of Computer Applications", graduationType: "Online Education", row: "C", seat: 10, gate: "Gate 01" },
  { name: "Harish Babu", registerNumber: "RA2011003011954", degree: "BBA", program: "Bachelor of Business Administration", graduationType: "Distance Education", row: "E", seat: 25, gate: "Gate 02" },
];

const createAdditionalStudent = (
  seed: AdditionalStudentSeed,
  index: number,
): FacultyConvocationStudent => {
  const sequence = index + 6;
  const emailName = seed.name.toLowerCase().replace(/\s+/g, ".");
  const numberSuffix = seed.registerNumber.slice(-4);

  return {
    id: `student-${sequence}`,
    name: seed.name,
    registerNumber: seed.registerNumber,
    academicYear: "2025–2026",
    mobileNumber: `+91 98${String(41000000 + sequence * 13729).slice(-8)}`,
    personalEmail: `${emailName}@gmail.com`,
    officialEmail: `${emailName}@srmist.edu.in`,
    degree: seed.degree,
    program: seed.program,
    graduationType: seed.graduationType,
    degreeMode: seed.graduationType,
    aadhaarNumber: `XXXX XXXX ${numberSuffix}`,
    facultyName: sequence % 2 === 0 ? "Dr. Meena Krishnan" : "Dr. S. Prakash",
    registrationId: `CONV-2026-${numberSuffix}`,
    convocationName: "Annual Convocation 2026",
    convocationDate: "07 October 2026",
    venueName: "Dr. T. P. Ganesan Auditorium",
    venueAddress: "SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203",
    registered: true,
    registeredAt: "18 September 2026, 10:30 AM",
    guestCount: sequence % 2,
    bundleId: `BND-2026-${numberSuffix}`,
    gownPaid: true,
    gownPaidAt: "18 September 2026, 10:34 AM",
    tagIssued: sequence % 4 !== 0,
    tagIssuedAt: sequence % 4 !== 0 ? "07 October 2026, 08:20 AM" : "—",
    gownReceived: sequence % 3 !== 0,
    gownReceivedAt: sequence % 3 !== 0 ? "07 October 2026, 08:28 AM" : "—",
    gownReturned: false,
    gownReturnedAt: "—",
    refreshmentReceived: sequence % 5 !== 0,
    refreshmentReceivedAt: sequence % 5 !== 0 ? "07 October 2026, 11:45 AM" : "—",
    tokens: sequence % 3,
    row: seed.row,
    seat: seed.seat,
    gate: seed.gate,
  };
};

export const FACULTY_CONVOCATION_STUDENTS: FacultyConvocationStudent[] = [
  ...PRIMARY_CONVOCATION_STUDENTS,
  ...ADDITIONAL_STUDENT_SEEDS.map(createAdditionalStudent),
];
