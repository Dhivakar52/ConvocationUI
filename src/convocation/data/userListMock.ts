export type UserListType = 'Student' | 'Faculty' | 'Admin'

export interface UserListRecord {
  id: string
  name: string
  netId: string
  email: string
  phone: string
  userType: UserListType
}

export const USER_LIST_TYPES: UserListType[] = ['Student', 'Faculty', 'Admin']

export const INITIAL_USER_LIST: UserListRecord[] = [
  {
    id: 'usr-1001',
    name: 'Charitha Aluru',
    netId: 'ca101',
    email: 'charitha.aluru@srmist.edu.in',
    phone: '9347949160',
    userType: 'Student',
  },
  {
    id: 'usr-1002',
    name: 'Dr. R. Subramanian',
    netId: 'subramanian.r',
    email: 'subramanian.r@srmist.edu.in',
    phone: '9840112233',
    userType: 'Faculty',
  },
  {
    id: 'usr-1003',
    name: 'Karthik Rajasekaran',
    netId: 'admin.karthik',
    email: 'karthik.admin@srmist.edu.in',
    phone: '9840556677',
    userType: 'Admin',
  },
  {
    id: 'usr-1004',
    name: 'Divya Bharathi K',
    netId: 'db102',
    email: 'divya.bharathi@srmist.edu.in',
    phone: '9840123402',
    userType: 'Student',
  },
  {
    id: 'usr-1005',
    name: 'Dr. M. Kavitha',
    netId: 'kavitha.m',
    email: 'kavitha.m@srmist.edu.in',
    phone: '9840223344',
    userType: 'Faculty',
  },
  {
    id: 'usr-1006',
    name: 'Pranav Subramanian R',
    netId: 'ps103',
    email: 'pranav.subramanian@srmist.edu.in',
    phone: '9840123403',
    userType: 'Student',
  },
  {
    id: 'usr-1007',
    name: 'Anitha Selvan',
    netId: 'anitha.selvan',
    email: 'anitha.selvan@srmist.edu.in',
    phone: '9840334455',
    userType: 'Faculty',
  },
  {
    id: 'usr-1008',
    name: 'Suresh Narayanan',
    netId: 'admin.suresh',
    email: 'suresh.n@srmist.edu.in',
    phone: '9840778899',
    userType: 'Admin',
  },
  {
    id: 'usr-1009',
    name: 'Sneha Krishnamurthy',
    netId: 'sk104',
    email: 'sneha.k@srmist.edu.in',
    phone: '9840123404',
    userType: 'Student',
  },
  {
    id: 'usr-1010',
    name: 'Prof. Deepa Nair',
    netId: 'deepa.nair',
    email: 'deepa.nair@srmist.edu.in',
    phone: '9840445566',
    userType: 'Faculty',
  },
]
