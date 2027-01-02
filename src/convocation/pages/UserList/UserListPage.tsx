import { useCallback, useMemo, useState } from 'react'
import { Modal, Select, message } from 'antd'
import { Menu, Plus, Users } from 'lucide-react'
import {
  INITIAL_USER_LIST,
  USER_LIST_TYPES,
  type UserListRecord,
  type UserListType,
} from '../../data/userListMock'
import {
  StandardModuleTable,
  type ModuleFilterField,
} from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
import CustomPanel from '../../../common/CustomPanel'

interface UserFormState {
  name: string
  netId: string
  email: string
  phone: string
  userType: UserListType | ''
}

type UserFormErrors = Partial<Record<keyof UserFormState, string>>

const EMPTY_FORM: UserFormState = {
  name: '',
  netId: '',
  email: '',
  phone: '',
  userType: '',
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const USER_SEARCH_KEYS: (keyof UserListRecord)[] = [
  'name',
  'netId',
  'email',
  'phone',
  'userType',
]

const renderUserTypeBadge = (userType: UserListType) => {
  switch (userType) {
    case 'Admin':
      return (
        <span className="inline-flex items-center rounded-[4px] border border-[#bbf7d0] bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] whitespace-nowrap">
          Admin
        </span>
      )
    case 'Faculty':
      return (
        <span className="inline-flex items-center rounded-[4px] border border-[#ddd6fe] bg-[#f5f3ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#6d28d9] whitespace-nowrap">
          Faculty
        </span>
      )
    case 'Student':
    default:
      return (
        <span className="inline-flex items-center rounded-[4px] border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11px] font-semibold text-[#1d4ed8] whitespace-nowrap">
          Student
        </span>
      )
  }
}

export function UserListPage() {
  const [users, setUsers] = useState<UserListRecord[]>(() => [
    ...INITIAL_USER_LIST,
  ])
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserListRecord | null>(null)
  const [formState, setFormState] = useState<UserFormState>(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState<UserFormErrors>({})
  const [deletingUser, setDeletingUser] = useState<UserListRecord | null>(null)

  const handleOpenAddDrawer = useCallback(() => {
    setEditingUser(null)
    setFormState(EMPTY_FORM)
    setFormErrors({})
    setIsDrawerOpen(true)
  }, [])

  const handleOpenEditDrawer = useCallback((user: UserListRecord) => {
    setEditingUser(user)
    setFormState({
      name: user.name,
      netId: user.netId,
      email: user.email,
      phone: user.phone,
      userType: user.userType,
    })
    setFormErrors({})
    setIsDrawerOpen(true)
  }, [])

  const handleCloseDrawer = useCallback(() => {
    setIsDrawerOpen(false)
    setEditingUser(null)
    setFormState(EMPTY_FORM)
    setFormErrors({})
  }, [])

  const updateField = <K extends keyof UserFormState>(
    key: K,
    value: UserFormState[K],
  ) => {
    setFormState((prev) => ({ ...prev, [key]: value }))
    setFormErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  const validateForm = useCallback((): boolean => {
    const errors: UserFormErrors = {}
    const trimmedName = formState.name.trim()
    const trimmedNetId = formState.netId.trim()
    const trimmedEmail = formState.email.trim()
    const trimmedPhone = formState.phone.trim()
    const digitsOnlyPhone = trimmedPhone.replace(/\D/g, '')

    if (!trimmedName) {
      errors.name = 'Name is required.'
    }

    if (!trimmedNetId) {
      errors.netId = 'Net ID is required.'
    } else {
      const duplicateNetId = users.some(
        (u) =>
          u.id !== editingUser?.id &&
          u.netId.trim().toLowerCase() === trimmedNetId.toLowerCase(),
      )
      if (duplicateNetId) {
        errors.netId = 'This Net ID is already assigned to another user.'
      }
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required.'
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.'
    }

    if (!trimmedPhone) {
      errors.phone = 'Phone Number is required.'
    } else if (
      !/^[+\d][\d\s-]{8,16}$/.test(trimmedPhone) ||
      digitsOnlyPhone.length < 10 ||
      digitsOnlyPhone.length > 13
    ) {
      errors.phone = 'Please enter a valid 10-digit phone number.'
    }

    if (!formState.userType) {
      errors.userType = 'UserType is required.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }, [formState, users, editingUser])

  const handleSaveUser = useCallback(() => {
    if (!validateForm()) return

    const normalizedUser: Omit<UserListRecord, 'id'> = {
      name: formState.name.trim(),
      netId: formState.netId.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
      userType: formState.userType as UserListType,
    }

    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id ? { ...u, ...normalizedUser } : u,
        ),
      )
      message.success(`${normalizedUser.name} updated successfully.`)
    } else {
      const newUser: UserListRecord = {
        id: `usr-${Date.now()}`,
        ...normalizedUser,
      }
      setUsers((prev) => [newUser, ...prev])
      message.success(`${normalizedUser.name} added to User List.`)
    }

    handleCloseDrawer()
  }, [validateForm, formState, editingUser, handleCloseDrawer])

  const handleConfirmDelete = useCallback(() => {
    if (!deletingUser) return
    setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id))
    message.success(`${deletingUser.name} removed from User List.`)
    setDeletingUser(null)
  }, [deletingUser])

  const userFilterFields = useMemo<ModuleFilterField[]>(
    () => [
      {
        label: 'UserType',
        key: 'userType',
        type: 'select',
        options: USER_LIST_TYPES,
      },
    ],
    [],
  )

  const userColumns = useMemo<ColumnDef<UserListRecord>[]>(
    () => [
      {
        id: 'sno',
        header: 'S.No',
        enableSorting: false,
        enableHiding: false,
        width: 68,
        render: (_val, _record, index) => (
          <span className="table-sno">{index + 1}</span>
        ),
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        enableHiding: false,
        render: (_val, record) => (
          <strong className="table-student-name">{record.name}</strong>
        ),
      },
      {
        id: 'netId',
        accessorKey: 'netId',
        header: 'Net ID',
        render: (_val, record) => (
          <span className="font-mono text-[12.5px] font-semibold text-[#00458f] whitespace-nowrap">
            {record.netId}
          </span>
        ),
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
      },
      {
        id: 'phone',
        accessorKey: 'phone',
        header: 'Ph. No',
        render: (_val, record) => (
          <span className="whitespace-nowrap tabular-nums">
            {record.phone}
          </span>
        ),
      },
      {
        id: 'userType',
        accessorKey: 'userType',
        header: 'UserType',
        render: (_val, record) => renderUserTypeBadge(record.userType),
      },
      {
        id: 'action',
        header: 'Action',
        enableSorting: false,
        enableHiding: false,
        meta: { type: 'actions', sticky: 'right' },
        width: 76,
        render: (_val, record) => (
          <ActionMenu<UserListRecord>
            item={record}
            triggerIcon={
              <Menu className="h-4 w-4 text-slate-600" strokeWidth={2} />
            }
            onEdit={(user) => handleOpenEditDrawer(user)}
            onDelete={(user) => setDeletingUser(user)}
          />
        ),
      },
    ],
    [handleOpenEditDrawer],
  )

  return (
    <div className="w-full min-h-full bg-[#f6f7fc] p-4 sm:p-6 font-sans">
      <div className="w-full space-y-5">
        <StandardModuleTable<UserListRecord>
          eyebrow="Administration"
          title="User List"
          icon={Users}
          columns={userColumns}
          data={users}
          rowKey="id"
          searchPlaceholder="Search name, Net ID, email, phone..."
          searchKeys={USER_SEARCH_KEYS}
          filterFields={userFilterFields}
          itemLabel="users"
          emptyMessage="No users found."
          pageSizeOptions={[5, 10, 25, 50, 100]}
          headerExtra={
            <button
              type="button"
              onClick={handleOpenAddDrawer}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1769E8] px-3.5 text-[12.5px] font-semibold text-white shadow-xs transition hover:bg-[#125BC9]"
              title="Add User"
              aria-label="Add User"
            >
              <Plus size={15} strokeWidth={2.2} />
              <span>Add User</span>
            </button>
          }
        />
      </div>

      {/* Add / Edit User Drawer */}
      <CustomPanel
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        onCancel={handleCloseDrawer}
        onSave={handleSaveUser}
        title={editingUser ? 'Edit User' : 'Add User'}
        saveLabel="Save"
        cancelLabel="Cancel"
        width={520}
        headerTitle={
          <div className="min-w-0">
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#2459D6]">
              {editingUser ? 'EDIT USER' : 'ADD USER'}
            </p>
            <h3 className="m-0 mt-0.5 text-[18px] font-bold tracking-tight text-[#0F172A]">
              User List
            </h3>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4">
          <label className="grid gap-1.5">
            <span className="text-[13.5px] font-semibold text-[#344054]">
              Name <span className="text-rose-500">*</span>
            </span>
            <input
              type="text"
              value={formState.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Enter full name"
              className={`h-[44px] w-full rounded-[8px] border bg-white px-3 text-[14px] text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10 ${
                formErrors.name ? 'border-rose-400' : 'border-[#D5DEE9]'
              }`}
            />
            {formErrors.name && (
              <span className="text-xs font-medium text-rose-600">
                {formErrors.name}
              </span>
            )}
          </label>

          <label className="grid gap-1.5">
            <span className="text-[13.5px] font-semibold text-[#344054]">
              Net ID <span className="text-rose-500">*</span>
            </span>
            <input
              type="text"
              value={formState.netId}
              onChange={(e) => updateField('netId', e.target.value)}
              placeholder="Enter Net ID"
              className={`h-[44px] w-full rounded-[8px] border bg-white px-3 text-[14px] text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10 ${
                formErrors.netId ? 'border-rose-400' : 'border-[#D5DEE9]'
              }`}
            />
            {formErrors.netId && (
              <span className="text-xs font-medium text-rose-600">
                {formErrors.netId}
              </span>
            )}
          </label>

          <label className="grid gap-1.5">
            <span className="text-[13.5px] font-semibold text-[#344054]">
              Email <span className="text-rose-500">*</span>
            </span>
            <input
              type="email"
              value={formState.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="Enter email address"
              className={`h-[44px] w-full rounded-[8px] border bg-white px-3 text-[14px] text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10 ${
                formErrors.email ? 'border-rose-400' : 'border-[#D5DEE9]'
              }`}
            />
            {formErrors.email && (
              <span className="text-xs font-medium text-rose-600">
                {formErrors.email}
              </span>
            )}
          </label>

          <label className="grid gap-1.5">
            <span className="text-[13.5px] font-semibold text-[#344054]">
              Phone Number <span className="text-rose-500">*</span>
            </span>
            <input
              type="tel"
              value={formState.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="Enter 10-digit phone number"
              className={`h-[44px] w-full rounded-[8px] border bg-white px-3 text-[14px] text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10 ${
                formErrors.phone ? 'border-rose-400' : 'border-[#D5DEE9]'
              }`}
            />
            {formErrors.phone && (
              <span className="text-xs font-medium text-rose-600">
                {formErrors.phone}
              </span>
            )}
          </label>

          <label className="grid gap-1.5">
            <span className="text-[13.5px] font-semibold text-[#344054]">
              UserType <span className="text-rose-500">*</span>
            </span>
            <Select
              allowClear
              placeholder="Select UserType"
              value={formState.userType || undefined}
              status={formErrors.userType ? 'error' : undefined}
              onChange={(val) => updateField('userType', val ?? '')}
              options={USER_LIST_TYPES.map((type) => ({
                label: type,
                value: type,
              }))}
              className="h-[44px] w-full"
              styles={{ root: { height: 44 } }}
            />
            {formErrors.userType && (
              <span className="text-xs font-medium text-rose-600">
                {formErrors.userType}
              </span>
            )}
          </label>
        </div>
      </CustomPanel>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingUser)}
        title="Confirm Delete"
        centered
        onCancel={() => setDeletingUser(null)}
        onOk={handleConfirmDelete}
        okText="Yes, Delete"
        cancelText="Cancel"
        okButtonProps={{
          danger: true,
        }}
      >
        <p className="m-0 py-1 text-[13.5px] text-[#334155]">
          Are you sure you want to delete{' '}
          <strong>{deletingUser?.name}</strong>
          {deletingUser?.netId ? ` (${deletingUser.netId})` : ''}?
        </p>
      </Modal>
    </div>
  )
}

export default UserListPage
