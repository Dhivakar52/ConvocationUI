export interface HardcodedFacultySeat {
  id: string
  employeeId: string
  name: string
  designation: string
  department: string
  program: string
  email: string
  mobile: string
  assignedRows: string[]
  row: string
  seat: number
  role: string
}

export interface HardcodedStudentSeat {
  id: string
  registerNumber: string
  name: string
  degree: string
  program: string
  department: string
  row: string
  seat: number
  gate: string
  academicYear: string
  graduationType: 'Distance Education' | 'Online Education'
  attendanceMode: 'In-Person' | 'Online'
  duration: '2 Years' | '3 Years'
  level: 'UG' | 'PG'
  officialEmail: string
  mobile: string
  assignedFaculty: string
}

export const CONVO_FACULTY_SEATS: HardcodedFacultySeat[] = [
  {
    id: 'fac-mca', employeeId: 'FACMCA01', name: 'Dr. Kavitha Raman', designation: 'Associate Professor',
    department: 'MCA', program: 'Master of Computer Applications', email: 'kavitha.raman@srmist.edu.in',
    mobile: '+91 94440 12001', assignedRows: ['A', 'B'], row: 'A', seat: 48,
    role: 'Degree Distribution Faculty',
  },
  {
    id: 'fac-mcom', employeeId: 'FACMCOM01', name: 'Dr. Arvind Narayanan', designation: 'Associate Professor',
    department: 'M.Com', program: 'Master of Commerce', email: 'arvind.narayanan@srmist.edu.in',
    mobile: '+91 94440 12002', assignedRows: ['C', 'D'], row: 'C', seat: 48,
    role: 'Degree Distribution Faculty',
  },
  {
    id: 'fac-bca', employeeId: 'FACBCA01', name: 'Dr. Nandhini Iyer', designation: 'Assistant Professor',
    department: 'BCA', program: 'Bachelor of Computer Applications', email: 'nandhini.iyer@srmist.edu.in',
    mobile: '+91 94440 12003', assignedRows: ['E', 'F'], row: 'E', seat: 48,
    role: 'Degree Distribution Faculty',
  },
  {
    id: 'staff-meena', employeeId: 'EMP-FAC-401', name: 'Dr. Meena Krishnan', designation: 'Faculty Coordinator',
    department: 'School of Management', program: 'Convocation Operations', email: 'meena.krishnan@srmist.edu.in',
    mobile: '+91 94440 12004', assignedRows: ['A', 'B'], row: 'A', seat: 49,
    role: 'Faculty Seating Coordinator',
  },
]

const BASE_GROUPS = [
  {
    faculty: 'Dr. Kavitha Raman', degree: 'MCA', program: 'Master of Computer Applications',
    department: 'MCA', rows: ['A', 'B'], gate: 'Gate 01', level: 'PG' as const, duration: '2 Years' as const,
    names: ['Aadhithya Raj', 'Aishwarya Nair', 'Akash Kumar', 'Anjali Menon', 'Arjun Reddy', 'Bhavya Iyer', 'Deepak Suresh', 'Divya Krishnan', 'Gokul Raj', 'Harini Prasad', 'Karthik Subramanian', 'Keerthana Ravi', 'Manoj Varma'],
  },
  {
    faculty: 'Dr. Arvind Narayanan', degree: 'M.Com', program: 'Master of Commerce',
    department: 'M.Com', rows: ['C', 'D'], gate: 'Gate 02', level: 'PG' as const, duration: '2 Years' as const,
    names: ['Meera Nair', 'Nithin Joseph', 'Pooja Sharma', 'Pranav Bhat', 'Radhika Rao', 'Rahul Suresh', 'Reshma Pillai', 'Rohit Kulkarni', 'Sanjana Bose', 'Shreya Gupta', 'Siddharth Jain', 'Sneha Kapoor', 'Surya Narayanan'],
  },
  {
    faculty: 'Dr. Nandhini Iyer', degree: 'BCA', program: 'Bachelor of Computer Applications',
    department: 'BCA', rows: ['E', 'F'], gate: 'Gate 03', level: 'UG' as const, duration: '3 Years' as const,
    names: ['Tanya Singh', 'Varun Kumar', 'Vidya Lakshmi', 'Vijay Anand', 'Vishal Patel', 'Yamini Reddy', 'Zoya Khan', 'Abhinav Menon', 'Ananya Iyer', 'Ashwin Raj', 'Deepa Nair', 'Farhan Ali', 'Gayathri Srinivasan'],
  },
  {
    faculty: 'Dr. Meena Krishnan', degree: 'MBA', program: 'Master of Business Administration',
    department: 'MBA', rows: ['G', 'H'], gate: 'Gate 01', level: 'PG' as const, duration: '2 Years' as const,
    names: ['Adhikesav Menon', 'Arun Jith P J', 'Boomieswar K A', 'Jeenath J', 'Chitra S', 'Aanish Shah', 'Raj Singh Chowhan R', 'Ariprasath D', 'R Abhinaya', 'Aarun Jack J', 'Naveen Kumar', 'Pavithra Devi', 'Sanjay Krishnan'],
  },
  {
    faculty: 'Prof. S. Meenakshi', degree: 'BBA', program: 'Bachelor of Business Administration',
    department: 'BBA', rows: ['I', 'J'], gate: 'Gate 02', level: 'UG' as const, duration: '3 Years' as const,
    names: ['Aarav Shah', 'Ananya Gupta', 'Dev Patel', 'Ishita Das', 'Kabir Singh', 'Maya Joshi', 'Neha Roy', 'Riya Jain', 'Rohan Paul', 'Sara Ali', 'Sneha Patel', 'Tara Menon', 'Vikram Rao'],
  },
  {
    faculty: 'Dr. Anand Kumar', degree: 'MCA', program: 'Master of Computer Applications',
    department: 'MCA', rows: ['K', 'L'], gate: 'Gate 01', level: 'PG' as const, duration: '2 Years' as const,
    names: ['Akhil Raj', 'Amritha Suresh', 'Bharath Kumar', 'Charan Dev', 'Dhanya Menon', 'Elango Prasad', 'Fathima Noor', 'Girish Babu', 'Hema Latha', 'Irfan Ali'],
  },
  {
    faculty: 'Dr. Meenakshi Sundaram', degree: 'M.Com', program: 'Master of Commerce',
    department: 'M.Com', rows: ['M', 'N'], gate: 'Gate 02', level: 'PG' as const, duration: '2 Years' as const,
    names: ['Janani Krishnan', 'Kamal Raj', 'Lakshmi Priya', 'Madhavan Nair', 'Nandita Rao', 'Om Prakash', 'Preethi Jain', 'Qadir Hussain', 'Ramya Iyer', 'Sarath Babu'],
  },
  {
    faculty: 'Prof. Rekha Nair', degree: 'BCA', program: 'Bachelor of Computer Applications',
    department: 'BCA', rows: ['O', 'P'], gate: 'Gate 01', level: 'UG' as const, duration: '3 Years' as const,
    names: ['Tejas Menon', 'Uma Devi', 'Vasanth Kumar', 'Wasim Akram', 'Yash Nair', 'Zeenath Ali', 'Ajay Prakash', 'Bindu Joseph', 'Chetan Rao', 'Deepika S'],
  },
  {
    faculty: 'Dr. Joseph Thomas', degree: 'MBA', program: 'Master of Business Administration',
    department: 'MBA', rows: ['Q', 'R'], gate: 'Gate 02', level: 'PG' as const, duration: '2 Years' as const,
    names: ['Ebin Thomas', 'Fiona Mathew', 'Ganesh Ram', 'Hasini Priya', 'Imran Khan', 'Jaya Lakshmi', 'Kiran Das', 'Lalitha M', 'Mohammed Rafi', 'Naveena R'],
  },
  {
    faculty: 'Prof. Kavitha Devi', degree: 'BBA', program: 'Bachelor of Business Administration',
    department: 'BBA', rows: ['S', 'T'], gate: 'Gate 01', level: 'UG' as const, duration: '3 Years' as const,
    names: ['Oviya S', 'Pradeep Kumar', 'Queenie Raj', 'Ramesh Nair', 'Swetha P', 'Tharun Dev', 'Usha Rani', 'Vinoth Kumar', 'Wafa Noor', 'Xavier Raj'],
  },
] as const

const SEATING_ROWS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'AA', 'BB', 'CC', 'DD']
const STUDENT_FIRST_NAMES = ['Aadhithya', 'Aishwarya', 'Akash', 'Anjali', 'Arjun', 'Bhavya', 'Deepak', 'Divya', 'Gokul', 'Harini', 'Karthik', 'Keerthana', 'Manoj', 'Meera', 'Nithin', 'Pooja', 'Pranav', 'Radhika', 'Rahul', 'Reshma', 'Rohit', 'Sanjana', 'Shreya', 'Siddharth', 'Sneha', 'Surya', 'Tanya', 'Varun', 'Vidya', 'Vijay']
const STUDENT_LAST_NAMES = ['Raj', 'Nair', 'Kumar', 'Menon', 'Reddy', 'Iyer', 'Suresh', 'Krishnan', 'Prasad', 'Varma']
const COORDINATOR_NAMES = ['Dr. Rajesh Kumar', 'Priya Mathew', 'Suresh Babu', 'Lakshmi Narayanan', 'Dr. Farhath Sherin', 'Anand Kumar', 'Meenakshi Sundaram', 'Rekha Nair', 'Joseph Thomas', 'Kavitha Devi', 'Arun Prakash', 'Beena Joseph', 'Chandran Nair', 'Deepa Menon', 'Ezhil Raj', 'Fathima Rahman', 'Ganesh Kumar', 'Hema Iyer', 'Irfan Ali', 'Janani Suresh', 'Kamal Babu', 'Lalitha Devi', 'Madhan Rao', 'Nandini Krishnan', 'Om Prakash', 'Preethi Nair', 'Qadir Hussain', 'Ramya Menon', 'Sarath Kumar', 'Tharun Raj']
const COORDINATOR_ROLES = ['Graduation Kit Distribution Lead', 'Commerce Seating Coordinator', 'Computer Applications Coordinator', 'Management Seating Coordinator', 'Student Movement Coordinator', 'West Aisle Marshal', 'East Aisle Marshal', 'Registration Support Coordinator', 'Auditorium Floor Coordinator', 'Balcony Access Coordinator']

const GROUPS = Array.from({ length: 30 }, (_, groupIndex) => {
  const base = BASE_GROUPS[groupIndex % BASE_GROUPS.length]
  const names = Array.from({ length: 10 }, (_, studentIndex) => {
    const globalIndex = groupIndex * 10 + studentIndex
    return `${STUDENT_FIRST_NAMES[globalIndex % STUDENT_FIRST_NAMES.length]} ${STUDENT_LAST_NAMES[Math.floor(globalIndex / STUDENT_FIRST_NAMES.length)]}`
  })
  return { ...base, rows: [SEATING_ROWS[groupIndex]], names }
})

const COORDINATORS = COORDINATOR_NAMES.map((name, index) => [
  name,
  `EMP${9041 + index}`,
  COORDINATOR_ROLES[index % COORDINATOR_ROLES.length],
] as const)

export const CONVO_COORDINATOR_SEATS: HardcodedFacultySeat[] = GROUPS.map((group, index) => ({
  id: `staff-cohort-${index + 1}`,
  employeeId: COORDINATORS[index][1],
  name: COORDINATORS[index][0],
  designation: 'Staff Coordinator',
  department: group.department,
  program: group.program,
  email: `${COORDINATORS[index][0].toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')}@srmist.edu.in`,
  mobile: `+91 94440 ${String(13001 + index).slice(-5)}`,
  assignedRows: [...group.rows],
  row: group.rows[0],
  seat: 11,
  role: COORDINATORS[index][2],
}))

export const CONVO_STUDENT_SEATS: HardcodedStudentSeat[] = GROUPS.flatMap((group, groupIndex) =>
  group.names.slice(0, 10).map((name, studentIndex) => {
    const globalIndex = groupIndex * 10 + studentIndex
    const row = globalIndex === 0 ? 'A' : group.rows[0]
    const seat = globalIndex === 0 ? 12 : studentIndex + 1
    const studentName = globalIndex === 0 ? 'Aarav Menon' : name
    const emailName = studentName.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')
    const regNumber = `EA2211003010${801 + globalIndex}`
    return {
      id: `cohort-${groupIndex + 1}-student-${studentIndex + 1}`,
      registerNumber: regNumber,
      name: studentName,
      degree: globalIndex === 0 ? 'MBA' : group.degree,
      program: globalIndex === 0 ? 'Master of Business Administration' : group.program,
      department: globalIndex === 0 ? 'MBA' : group.department,
      row,
      seat,
      gate: group.gate,
      academicYear: '2025–2026',
      graduationType: globalIndex % 2 === 0 ? 'Distance Education' : 'Online Education',
      attendanceMode: globalIndex % 4 === 0 ? 'Online' : 'In-Person',
      duration: globalIndex === 0 ? '2 Years' : group.duration,
      level: globalIndex === 0 ? 'PG' : group.level,
      officialEmail: `${emailName}@srmist.edu.in`,
      mobile: `+91 94${String(44012010 + globalIndex).slice(-8)}`,
      assignedFaculty: COORDINATORS[groupIndex][0],
    }
  }),
)

