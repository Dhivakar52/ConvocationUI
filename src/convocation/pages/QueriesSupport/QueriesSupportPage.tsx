import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Modal, Select } from 'antd'
import {
  ArrowRight,
  ChevronLeft,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Headphones,
  Image as ImageIcon,
  Loader2,
  Paperclip,
  Plus,
  Shield,
  User,
  X,
  CheckCircle2,
} from 'lucide-react'
import type { RootState } from '../../../redux/store'
import {
  fetchConvocationAttachmentBlob,
  getConvocationLookup,
  getConvocationQueries,
  getConvocationQueryById,
  getConvocationQueryComments,
  getConvocationStudents,
  saveConvocationComment,
  saveConvocationQuery,
  updateConvocationQuery,
  uploadConvocationFiles,
  type ConvocationLookupItem,
  type ConvocationQueryAttachment,
  type ConvocationQueryComment,
  type ConvocationQueryRecord,
  type ConvocationUploadFileResponse,
  type SaveConvocationCommentAttachmentPayload,
  type SaveConvocationQueryAttachmentPayload,
} from '../../../services/servicesApi'
import { LOOKUP_IDS } from '../../../constants/loginConstants'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import {
  compareValuesWithOrder,
  getNestedValue,
  resolveColumnId,
  type TableSortState,
} from '../../../common/tableSortUtils'
import { ActionMenu } from '../../../common/ActionMenu'
import { exportToCSV } from '../../utils'
import { useDebounce } from '../../../hooks/useDebounce'

const MAX_QUERY_ATTACHMENT_SIZE_BYTES = 2 * 1024 * 1024

const ALLOWED_ATTACHMENT_EXTENSIONS = new Set([
  'pdf',
  'xlsx',
  'png',
  'jpeg',
  'jpg',
  'doc',
  'docx',
])

const ALLOWED_ATTACHMENT_ACCEPT =
  '.pdf,.xlsx,.png,.jpeg,.jpg,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,image/png,image/jpeg,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const ATTACH_FILE_LABEL =
  'Attach File (optional) – .pdf, .xlsx, .png, .jpeg, .jpg, Word (.doc, .docx) · Max 2 MB'

interface QueryCategoryOption {
  id: string
  label: string
}

interface StudentSearchOption {
  value: string
  label: string
  studentName: string
  regNo: string
}

const normalizeStudentOption = (raw: unknown): StudentSearchOption | null => {
  if (!raw || typeof raw !== 'object') return null
  const rec = raw as Record<string, unknown>
  const studentId = rec.student_id != null ? String(rec.student_id).trim() : ''
  const studentName = String(rec.student_name ?? rec.name ?? '').trim()
  if (!studentId) return null
  return {
    value: studentId,
    regNo: studentId,
    studentName,
    label: studentId,
  }
}

const extractStudentRows = (response: unknown): unknown[] => {
  if (Array.isArray(response)) return response
  if (response && typeof response === 'object') {
    const body = response as Record<string, unknown>
    for (const key of ['data', 'result', 'records', 'items']) {
      if (Array.isArray(body[key])) return body[key] as unknown[]
    }
  }
  return []
}

const normalizeLookupOption = (item: ConvocationLookupItem): QueryCategoryOption | null => {
  const rawId =
    item.lookup_id ??
    item.lookup_detail_id ??
    item.category_id ??
    item.id ??
    item.lookup_code
  const rawLabel =
    item.lookup_name ??
    item.lookup_value ??
    item.lookup_text ??
    item.name ??
    item.label ??
    item.description

  const id = rawId != null ? String(rawId).trim() : ''
  const label = typeof rawLabel === 'string' ? rawLabel.trim() : ''
  if (!id || !label) return null
  return { id, label }
}

const extractCommentRows = (response: unknown): ConvocationQueryComment[] => {
  if (Array.isArray(response)) return response as ConvocationQueryComment[]
  if (response && typeof response === 'object') {
    const body = response as Record<string, unknown>
    for (const key of ['data', 'result', 'records', 'comments']) {
      if (Array.isArray(body[key])) return body[key] as ConvocationQueryComment[]
    }
  }
  return []
}

const parseCommentTimestamp = (value?: string | null): number => {
  if (!value) return 0
  const trimmed = value.trim()
  const match = /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2}):(\d{2})$/.exec(trimmed)
  if (match) {
    const [, dd, mm, yyyy, hh, min, ss] = match
    return new Date(
      Number(yyyy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(min),
      Number(ss),
    ).getTime()
  }
  const parsed = Date.parse(trimmed)
  return Number.isNaN(parsed) ? 0 : parsed
}

const extractLookupRows = (response: unknown): ConvocationLookupItem[] => {
  if (Array.isArray(response)) return response as ConvocationLookupItem[]
  if (response && typeof response === 'object') {
    const body = response as Record<string, unknown>
    for (const key of ['data', 'result', 'records', 'items']) {
      if (Array.isArray(body[key])) return body[key] as ConvocationLookupItem[]
    }
  }
  return []
}

const formatFileSize = (bytes: number | null | undefined): string => {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / 1024).toFixed(1)} KB`
}

const getFileExtension = (fileName?: string | null): string => {
  const safeName = (fileName ?? '').trim()
  const parts = safeName.split('.')
  if (parts.length < 2) return ''
  return parts[parts.length - 1].toLowerCase()
}

type AttachmentKind = 'image' | 'pdf' | 'spreadsheet' | 'document' | 'other'

const getAttachmentKind = (fileName?: string | null, mimeType?: string | null): AttachmentKind => {
  const mime = (mimeType ?? '').trim().toLowerCase()
  if (mime.startsWith('image/')) return 'image'
  if (mime === 'application/pdf') return 'pdf'
  if (mime.includes('spreadsheet') || mime.includes('excel') || mime === 'text/csv') return 'spreadsheet'
  if (mime.includes('word') || mime.includes('presentation') || mime.includes('powerpoint')) return 'document'

  const ext = getFileExtension(fileName)
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image'
  if (ext === 'pdf') return 'pdf'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'spreadsheet'
  if (['doc', 'docx', 'ppt', 'pptx'].includes(ext)) return 'document'
  return 'other'
}

const renderAttachmentIcon = (fileName?: string | null, mimeType?: string | null) => {
  const kind = getAttachmentKind(fileName, mimeType)
  if (kind === 'image') return <ImageIcon size={16} className="text-[#0284C7] shrink-0" />
  if (kind === 'spreadsheet') return <FileSpreadsheet size={16} className="text-[#16A34A] shrink-0" />
  if (kind === 'pdf') return <FileText size={16} className="text-[#DC2626] shrink-0" />
  if (kind === 'document') return <FileText size={16} className="text-[#2459D6] shrink-0" />
  return <Paperclip size={16} className="text-[#64748B] shrink-0" />
}

const getAttachmentDisplayName = (att: ConvocationQueryAttachment): string =>
  (att.original_attachment_name ?? '').trim() ||
  (att.attachment_name_guid ?? '').trim() ||
  `attachment-${att.attachment_id}`

const validateQueryAttachmentFile = (file: File): string | null => {
  const ext = getFileExtension(file.name)
  if (!ALLOWED_ATTACHMENT_EXTENSIONS.has(ext)) {
    return 'Unsupported file format. Allowed formats: .pdf, .xlsx, .png, .jpeg, .jpg, .doc, .docx.'
  }
  if (file.size > MAX_QUERY_ATTACHMENT_SIZE_BYTES) {
    return 'File size exceeds the maximum limit of 2 MB.'
  }
  return null
}

const extractQueryRows = (response: unknown): ConvocationQueryRecord[] => {
  if (Array.isArray(response)) return response as ConvocationQueryRecord[]
  if (response && typeof response === 'object') {
    const body = response as Record<string, unknown>
    for (const key of ['data', 'result', 'records']) {
      if (Array.isArray(body[key])) return body[key] as ConvocationQueryRecord[]
    }
    if ('query_id' in body) {
      return [body as unknown as ConvocationQueryRecord]
    }
  }
  return []
}

const QUERY_SEARCH_KEYS: (keyof ConvocationQueryRecord)[] = [
  'query_id',
  'ticket_id',
  'student_id',
  'student_name',
  'registration_no',
  'subject',
  'query_category',
  'query_status',
]

export function QueriesSupportPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const ticketIdFromUrl = searchParams.get('ticket') || searchParams.get('ticketId')

  const { token, userDetails, userid, first_name, last_name, username } = useSelector(
    (state: RootState) => state.authSlice,
  )
  const authenticatedUserId = userDetails?.userId ?? userid ?? 0

  const [queries, setQueries] = useState<ConvocationQueryRecord[]>([])
  const [searchText, setSearchText] = useState<string>('')
  const [appliedFilters, setAppliedFilters] = useState<Record<string, string>>({})
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | undefined>(undefined)
  const [sortState, setSortState] = useState<TableSortState | null>(null)
  const [isLoadingList, setIsLoadingList] = useState<boolean>(false)
  const [listError, setListError] = useState<string | null>(null)
  const [reloadTick, setReloadTick] = useState<number>(0)

  const [selectedQueryId, setSelectedQueryId] = useState<string | null>(ticketIdFromUrl)
  const [selectedQueryDetail, setSelectedQueryDetail] = useState<ConvocationQueryRecord | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)

  const [queryComments, setQueryComments] = useState<ConvocationQueryComment[]>([])
  const [commentsError, setCommentsError] = useState<string | null>(null)
  const [replyingToComment, setReplyingToComment] = useState<ConvocationQueryComment | null>(null)
  const [replyText, setReplyText] = useState('')
  const [attachments, setAttachments] = useState<File[]>([])
  const [uploadedReplyFiles, setUploadedReplyFiles] = useState<ConvocationUploadFileResponse[]>([])
  // const [replyChannel, setReplyChannel] = useState<'Email' | 'Portal'>('Email')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [previewAttachment, setPreviewAttachment] = useState<ConvocationQueryAttachment | null>(null)
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null)
  const [isLoadingPreview, setIsLoadingPreview] = useState(false)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const [downloadingAttachmentId, setDownloadingAttachmentId] = useState<number | null>(null)

  const [showQueryForm, setShowQueryForm] = useState(false)
  const [categoryOptions, setCategoryOptions] = useState<QueryCategoryOption[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(false)
  const [categoriesError, setCategoriesError] = useState<string | null>(null)
  const [newCategoryId, setNewCategoryId] = useState('')
  const [newRegistrationNumber, setNewRegistrationNumber] = useState('')
  const [newStudentName, setNewStudentName] = useState('')
  const [studentLookupStatus, setStudentLookupStatus] = useState<'idle' | 'loading' | 'found' | 'not-found' | 'error'>('idle')
  const [studentLookupError, setStudentLookupError] = useState<string | null>(null)
  const [studentSearchText, setStudentSearchText] = useState('')
  const debouncedStudentSearchText = useDebounce(studentSearchText, 400)
  const debouncedStudentId = useDebounce(newRegistrationNumber, 400)
  const [studentOptions, setStudentOptions] = useState<StudentSearchOption[]>([])
  const [isLoadingStudents, setIsLoadingStudents] = useState(false)
  const [newSubject, setNewSubject] = useState('')
  const [newMessage, setNewMessage] = useState('')
  const [newSelectedFiles, setNewSelectedFiles] = useState<File[]>([])
  const [uploadedNewFiles, setUploadedNewFiles] = useState<ConvocationUploadFileResponse[]>([])
  const [isUploadingNewFiles, setIsUploadingNewFiles] = useState(false)
  const [isCreatingQuery, setIsCreatingQuery] = useState(false)
  const [statusOptions, setStatusOptions] = useState<QueryCategoryOption[]>([])
  const [isLoadingStatuses, setIsLoadingStatuses] = useState(false)
  const [statusesError, setStatusesError] = useState<string | null>(null)
  const [statusConfirmAction, setStatusConfirmAction] = useState<'resolve' | 'reopen' | null>(null)
  const [isSavingStatus, setIsSavingStatus] = useState(false)
  const [isRefreshingDetail, setIsRefreshingDetail] = useState(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const newQueryFileInputRef = useRef<HTMLInputElement | null>(null)
  const conversationScrollRef = useRef<HTMLDivElement | null>(null)
  const categoriesFetchedRef = useRef(false)
  const statusesFetchedRef = useRef(false)
  const loadedLookupsTokenRef = useRef<string | null>(null)
  const queriesRequestIdRef = useRef(0)
  const statusSubmitLockRef = useRef(false)
  const lastFetchedDetailIdRef = useRef<string | null>(null)

  const adminInitials = useMemo(() => {
    if (first_name && last_name) {
      return `${first_name[0]}${last_name[0]}`.toUpperCase()
    }
    if (username) {
      return username.slice(0, 2).toUpperCase()
    }
    return 'AM'
  }, [first_name, last_name, username])

  useEffect(() => {
    if (ticketIdFromUrl && ticketIdFromUrl !== selectedQueryId) {
      setSelectedQueryId(ticketIdFromUrl)
    } else if (!ticketIdFromUrl && selectedQueryId) {
      setSelectedQueryId(null)
    }
  }, [ticketIdFromUrl, selectedQueryId])

  useEffect(() => {
    let active = true
    const requestId = ++queriesRequestIdRef.current

    const fetchQueries = async () => {
      setIsLoadingList(true)
      setListError(null)
      try {
        const baseParams = {
          searchText: '',
          pageNo: 1,
          recordCount: 4000,
          ...(selectedCategoryId !== undefined ? { categoryID: selectedCategoryId } : {}),
        }
        const response = await getConvocationQueries(baseParams, token || undefined)
        if (!active || queriesRequestIdRef.current !== requestId) return

        const rows = extractQueryRows(response)
        const serverTotal = rows.length > 0 ? Number(rows[0].total_count) : 0
        if (
          Number.isFinite(serverTotal) &&
          serverTotal > rows.length &&
          rows.length >= 4000
        ) {
          const fullResponse = await getConvocationQueries(
            {
              ...baseParams,
              recordCount: serverTotal,
            },
            token || undefined,
          )
          if (!active || queriesRequestIdRef.current !== requestId) return
          setQueries(extractQueryRows(fullResponse))
        } else {
          setQueries(rows)
        }
      } catch (err) {
        if (!active || queriesRequestIdRef.current !== requestId) return
        setQueries([])
        setListError(
          err instanceof Error ? err.message : 'Failed to load queries from the server.',
        )
      } finally {
        if (active && queriesRequestIdRef.current === requestId) {
          setIsLoadingList(false)
        }
      }
    }

    fetchQueries()
    return () => {
      active = false
    }
  }, [selectedCategoryId, token, reloadTick])

  const fetchQueryCategories = useCallback(async (force = false) => {
    if (!force && categoriesFetchedRef.current) return
    categoriesFetchedRef.current = true
    setIsLoadingCategories(true)
    setCategoriesError(null)
    try {
      const response = await getConvocationLookup(
        LOOKUP_IDS.QUERY_CATEGORY,
        token || undefined,
      )
      const options = extractLookupRows(response)
        .map(normalizeLookupOption)
        .filter((item): item is QueryCategoryOption => item !== null)
      setCategoryOptions(options)
      setNewCategoryId((prev) =>
        prev && options.some((opt) => opt.id === prev) ? prev : '',
      )
    } catch (err) {
      categoriesFetchedRef.current = false
      setCategoryOptions([])
      setCategoriesError(
        err instanceof Error ? err.message : 'Failed to load query categories.',
      )
    } finally {
      setIsLoadingCategories(false)
    }
  }, [token])

  const fetchQueryStatuses = useCallback(async (force = false) => {
    if (!force && statusesFetchedRef.current) return
    statusesFetchedRef.current = true
    setIsLoadingStatuses(true)
    setStatusesError(null)
    try {
      const response = await getConvocationLookup(
        LOOKUP_IDS.QUERY_STATUS,
        token || undefined,
      )
      const options = extractLookupRows(response)
        .map(normalizeLookupOption)
        .filter((item): item is QueryCategoryOption => item !== null)
      setStatusOptions(options)
    } catch (err) {
      statusesFetchedRef.current = false
      setStatusOptions([])
      setStatusesError(
        err instanceof Error ? err.message : 'Failed to load status options.',
      )
    } finally {
      setIsLoadingStatuses(false)
    }
  }, [token])

  useEffect(() => {
    const tokenKey = token || ''
    if (loadedLookupsTokenRef.current !== tokenKey) {
      loadedLookupsTokenRef.current = tokenKey
      categoriesFetchedRef.current = false
      statusesFetchedRef.current = false
    }
    fetchQueryCategories()
    fetchQueryStatuses()
  }, [token, fetchQueryCategories, fetchQueryStatuses])

  useEffect(() => {
    if (showQueryForm) {
      fetchQueryCategories()
    }
  }, [showQueryForm, fetchQueryCategories])

  useEffect(() => {
    if (selectedQueryId) {
      fetchQueryStatuses()
    }
  }, [selectedQueryId, fetchQueryStatuses])

  useEffect(() => {
    if (!showQueryForm) return
    let active = true
    const fetchStudents = async () => {
      const trimmed = debouncedStudentSearchText.trim()
      const isNumericId = /^\d+$/.test(trimmed)
      setIsLoadingStudents(true)
      try {
        const response = await getConvocationStudents(
          isNumericId
            ? {
              pageNo: 0,
              recordCount: 0,
              studentID: Number(trimmed),
            }
            : {
              searchText: trimmed,
              pageNo: 0,
              recordCount: 20,
            },
          token || undefined,
        )
        if (!active) return
        const options = extractStudentRows(response)
          .map(normalizeStudentOption)
          .filter((item): item is StudentSearchOption => item !== null)
        setStudentOptions(options)
      } catch {
        if (!active) return
        setStudentOptions([])
      } finally {
        if (active) setIsLoadingStudents(false)
      }
    }

    fetchStudents()
    return () => {
      active = false
    }
  }, [showQueryForm, debouncedStudentSearchText, token])

  useEffect(() => {
    if (!showQueryForm) return
    const trimmed = debouncedStudentId.trim()
    if (!trimmed) {
      setNewStudentName('')
      setStudentLookupStatus('idle')
      setStudentLookupError(null)
      return
    }

    if (!/^\d+$/.test(trimmed)) {
      setNewStudentName('')
      setStudentLookupStatus('not-found')
      setStudentLookupError(null)
      return
    }

    let active = true
    const fetchStudentById = async () => {
      setStudentLookupStatus('loading')
      setStudentLookupError(null)
      try {
        const response = await getConvocationStudents(
          {
            pageNo: 0,
            recordCount: 0,
            studentID: Number(trimmed),
          },
          token || undefined,
        )
        if (!active) return
        const rows = extractStudentRows(response)
        const matched = rows.find((raw) => {
          if (!raw || typeof raw !== 'object') return false
          const rec = raw as Record<string, unknown>
          return String(rec.student_id ?? '').trim() === trimmed
        }) as Record<string, unknown> | undefined

        const name = matched ? String(matched.student_name ?? matched.name ?? '').trim() : ''
        if (name) {
          setNewStudentName(name)
          setStudentLookupStatus('found')
        } else {
          setNewStudentName('')
          setStudentLookupStatus('not-found')
        }
      } catch (err) {
        if (!active) return
        setNewStudentName('')
        setStudentLookupStatus('error')
        setStudentLookupError(
          err instanceof Error ? err.message : 'Failed to fetch student details.',
        )
      }
    }

    fetchStudentById()
    return () => {
      active = false
    }
  }, [showQueryForm, debouncedStudentId, token])

  const fetchCommentsForQuery = useCallback(async (queryId: string | number) => {
    setCommentsError(null)
    try {
      const response = await getConvocationQueryComments(
        { queryid: queryId },
        token || undefined,
      )
      setQueryComments(extractCommentRows(response))
    } catch (err) {
      setCommentsError(
        err instanceof Error ? err.message : 'Failed to load comments.',
      )
    }
  }, [token])

  useEffect(() => {
    if (!selectedQueryId) {
      lastFetchedDetailIdRef.current = null
      setSelectedQueryDetail(null)
      setDetailError(null)
      setQueryComments([])
      setCommentsError(null)
      setReplyingToComment(null)
      return
    }

    if (lastFetchedDetailIdRef.current === selectedQueryId) {
      return
    }
    lastFetchedDetailIdRef.current = selectedQueryId

    let active = true
    const fetchDetailAndComments = async () => {
      setDetailError(null)
      setCommentsError(null)
      setIsRefreshingDetail(true)
      try {
        const [detailRes, commentsRes] = await Promise.all([
          getConvocationQueryById(selectedQueryId, undefined, token || undefined),
          getConvocationQueryComments({ queryid: selectedQueryId }, token || undefined).catch(() => null),
        ])
        if (!active) return
        const rows = extractQueryRows(detailRes)
        if (rows.length === 0) {
          setSelectedQueryDetail((prev) =>
            prev && String(prev.query_id) === String(selectedQueryId) ? prev : null,
          )
          setDetailError('Query details not found.')
        } else {
          const freshDetail = rows[0]
          setSelectedQueryDetail(freshDetail)
          setQueries((prev) =>
            prev.map((row) =>
              row.query_id === freshDetail.query_id ? freshDetail : row,
            ),
          )
        }
        if (commentsRes !== null) {
          setQueryComments(extractCommentRows(commentsRes))
        }
      } catch (err) {
        if (!active) return
        setDetailError(
          err instanceof Error ? err.message : 'Failed to load query details.',
        )
      } finally {
        if (active) setIsRefreshingDetail(false)
      }
    }

    fetchDetailAndComments()
    return () => {
      active = false
    }
  }, [selectedQueryId, token])

  const selectQuery = useCallback((id: string | null) => {
    setSelectedQueryDetail(null)
    setDetailError(null)
    setQueryComments([])
    setCommentsError(null)
    setReplyingToComment(null)
    setStatusConfirmAction(null)
    setIsRefreshingDetail(Boolean(id))
    lastFetchedDetailIdRef.current = null

    setSelectedQueryId(id)
    const nextParams = new URLSearchParams(searchParams)
    if (id) {
      nextParams.set('ticket', id)
    } else {
      nextParams.delete('ticket')
      nextParams.delete('ticketId')
    }
    setSearchParams(nextParams)
    setReplyText('')
    setAttachments([])
    setUploadedReplyFiles([])
    setNotification(null)
  }, [searchParams, setSearchParams])

  const closePreviewModal = useCallback(() => {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl)
    }
    setPreviewObjectUrl(null)
    setPreviewError(null)
    setIsLoadingPreview(false)
    setPreviewAttachment(null)
  }, [previewObjectUrl])

  useEffect(() => {
    return () => {
      if (previewObjectUrl) {
        URL.revokeObjectURL(previewObjectUrl)
      }
    }
  }, [previewObjectUrl])

  const handlePreviewAttachment = useCallback(async (att: ConvocationQueryAttachment) => {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl)
      setPreviewObjectUrl(null)
    }
    setPreviewAttachment(att)
    setPreviewError(null)

    const kind = getAttachmentKind(att.original_attachment_name, att.attachment_file_type)
    if (kind !== 'image' && kind !== 'pdf') {
      setIsLoadingPreview(false)
      return
    }

    setIsLoadingPreview(true)
    try {
      const blob = await fetchConvocationAttachmentBlob(att, token || undefined, 'preview')
      setPreviewObjectUrl(URL.createObjectURL(blob))
    } catch (err) {
      setPreviewError(
        err instanceof Error ? err.message : 'Unable to preview this attachment.',
      )
    } finally {
      setIsLoadingPreview(false)
    }
  }, [previewObjectUrl, token])

  const handleDownloadAttachment = useCallback(async (att: ConvocationQueryAttachment) => {
    setDownloadingAttachmentId(att.attachment_id)
    try {
      const blob = await fetchConvocationAttachmentBlob(att, token || undefined, 'download')
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = getAttachmentDisplayName(att)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 10000)
    } catch (err) {
      setNotification({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Failed to download attachment.',
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      setDownloadingAttachmentId(null)
    }
  }, [token])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (!file) return

    const validationError = validateQueryAttachmentFile(file)
    if (validationError) {
      setNotification({
        type: 'error',
        message: validationError,
      })
      setTimeout(() => setNotification(null), 5000)
      return
    }

    setUploadedReplyFiles([])
    setAttachments([file])
  }

  const removeAttachment = (indexToRemove: number) => {
    const fileToRemove = attachments[indexToRemove]
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    if (fileToRemove) {
      setUploadedReplyFiles((prev) =>
        prev.filter((u) => u.originalFileName !== fileToRemove.name),
      )
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const resetNewQueryForm = () => {
    setNewCategoryId('')
    setNewRegistrationNumber('')
    setNewStudentName('')
    setStudentLookupStatus('idle')
    setStudentLookupError(null)
    setStudentSearchText('')
    setNewSubject('')
    setNewMessage('')
    setNewSelectedFiles([])
    setUploadedNewFiles([])
    if (newQueryFileInputRef.current) newQueryFileInputRef.current.value = ''
  }

  const handleNewQueryFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (newQueryFileInputRef.current) {
      newQueryFileInputRef.current.value = ''
    }
    if (!file) return

    const validationError = validateQueryAttachmentFile(file)
    if (validationError) {
      setNotification({
        type: 'error',
        message: validationError,
      })
      setTimeout(() => setNotification(null), 5000)
      return
    }

    setUploadedNewFiles([])
    setNewSelectedFiles([file])
  }

  const handleRemoveNewQueryFile = (indexToRemove: number) => {
    const fileToRemove = newSelectedFiles[indexToRemove]
    setNewSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    if (fileToRemove) {
      setUploadedNewFiles((prev) =>
        prev.filter((u) => u.originalFileName !== fileToRemove.name),
      )
    }
    if (newQueryFileInputRef.current) newQueryFileInputRef.current.value = ''
  }

  const handleCreateQuery = async () => {
    if (isCreatingQuery || isUploadingNewFiles) return

    const studentId = Number(newRegistrationNumber.trim())
    const categoryId = Number(newCategoryId.trim())
    const subject = newSubject.trim()
    const description = newMessage.trim()

    if (!Number.isInteger(studentId) || studentId <= 0) {
      setNotification({
        type: 'error',
        message: 'Please select a valid Student ID.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      setNotification({
        type: 'error',
        message: 'Please select a query category.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    if (!subject || !description) {
      setNotification({
        type: 'error',
        message: 'Please enter both Subject and Query or issue details.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    if (!authenticatedUserId) {
      setNotification({
        type: 'error',
        message: 'Authenticated user information is unavailable. Please log in again.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    setIsCreatingQuery(true)
    try {
      let uploadedFilesMetadata: ConvocationUploadFileResponse[] = uploadedNewFiles

      if (newSelectedFiles.length > 0) {
        const uploadedNames = new Set(
          uploadedNewFiles.map((f) => f.originalFileName),
        )
        const pendingFiles = newSelectedFiles.filter(
          (file) => !uploadedNames.has(file.name),
        )

        if (pendingFiles.length > 0) {
          setIsUploadingNewFiles(true)
          try {
            const newlyUploaded = await uploadConvocationFiles(
              pendingFiles,
              token || undefined,
            )
            if (newlyUploaded.length === 0) {
              throw new Error('File upload returned no attachment metadata.')
            }
            uploadedFilesMetadata = [...uploadedNewFiles, ...newlyUploaded]
            setUploadedNewFiles(uploadedFilesMetadata)
          } catch (uploadErr) {
            const msg =
              uploadErr instanceof Error
                ? uploadErr.message
                : 'Failed to upload attachments. Please try again.'
            setNotification({ type: 'error', message: msg })
            setTimeout(() => setNotification(null), 5000)
            return
          } finally {
            setIsUploadingNewFiles(false)
          }
        }
      }

      const mappedAttachments: SaveConvocationQueryAttachmentPayload[] =
        uploadedFilesMetadata.map((file) => ({
          upload_type_id: 0,
          original_attachment_name: file.originalFileName,
          attachment_file_type: file.fileType,
          attachment_size: file.fileSize,
          attachment_name_guid: file.fileNameGUID,
          attachment_path: file.fileUrl,
          created_by: authenticatedUserId,
          updated_by: authenticatedUserId,
        }))

      await saveConvocationQuery(
        {
          query_id: 0,
          student_id: studentId,
          category_id: categoryId,
          subject,
          description,
          status_id: 35,
          is_admin_created: true,
          created_by: authenticatedUserId,
          updated_by: authenticatedUserId,
          attachments: mappedAttachments,
        },
        token || undefined,
      )

      resetNewQueryForm()
      setShowQueryForm(false)
      setReloadTick((prev) => prev + 1)
      setNotification({
        type: 'success',
        message: 'Query submitted successfully.',
      })
      setTimeout(() => setNotification(null), 4000)
    } catch (err) {
      setNotification({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to submit query. Please try again.',
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      setIsCreatingQuery(false)
    }
  }

  const handleSendReply = async () => {
    if (isSubmitting) return

    const activeQueryId = Number(currentDetail?.query_id ?? 0)
    const commentText = replyText.trim()

    if (!activeQueryId) {
      setNotification({
        type: 'error',
        message: 'Query ID is unavailable. Please reopen the query.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    if (!authenticatedUserId) {
      setNotification({
        type: 'error',
        message: 'Authenticated user information is unavailable. Please log in again.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    if (!commentText) {
      setNotification({
        type: 'error',
        message: 'Please enter a comment before submitting.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    setIsSubmitting(true)
    try {
      let uploadedFilesMetadata: ConvocationUploadFileResponse[] = uploadedReplyFiles

      if (attachments.length > 0) {
        const uploadedNames = new Set(
          uploadedReplyFiles.map((f) => f.originalFileName),
        )
        const pendingFiles = attachments.filter(
          (file) => !uploadedNames.has(file.name),
        )

        if (pendingFiles.length > 0) {
          try {
            const newlyUploaded = await uploadConvocationFiles(
              pendingFiles,
              token || undefined,
            )
            if (
              !Array.isArray(newlyUploaded) ||
              newlyUploaded.length === 0 ||
              newlyUploaded.some((f) => !f.fileNameGUID || !f.fileUrl)
            ) {
              throw new Error('Upload response is missing file GUID or file URL.')
            }
            uploadedFilesMetadata = [...uploadedReplyFiles, ...newlyUploaded]
            setUploadedReplyFiles(uploadedFilesMetadata)
          } catch (uploadErr) {
            setNotification({
              type: 'error',
              message:
                uploadErr instanceof Error
                  ? `Attachment upload failed: ${uploadErr.message}`
                  : 'Attachment upload failed. Please try again.',
            })
            setTimeout(() => setNotification(null), 5000)
            return
          }
        }
      }

      const attachmentPayloads: SaveConvocationCommentAttachmentPayload[] =
        uploadedFilesMetadata.map((file) => ({
          query_id: activeQueryId,
          original_attachment_name: file.originalFileName,
          attachment_file_type: file.fileType,
          attachment_size: file.fileSize,
          attachment_name_guid: file.fileNameGUID,
          attachment_path: file.fileUrl,
          created_by: authenticatedUserId,
          updated_by: authenticatedUserId,
        }))

      await saveConvocationComment(
        {
          comment_id: 0,
          parent_comment_id: replyingToComment?.comment_id ?? 0,
          query_id: activeQueryId,
          commented_by: authenticatedUserId,
          comments_text: commentText,
          created_by: authenticatedUserId,
          updated_by: authenticatedUserId,
          attachments: attachmentPayloads,
        },
        token || undefined,
      )

      const [commentsRes, refreshedDetailRes, refreshedListRes] = await Promise.all([
        getConvocationQueryComments({ queryid: activeQueryId }, token || undefined),
        getConvocationQueryById(activeQueryId, undefined, token || undefined).catch(() => null),
        getConvocationQueries(
          {
            searchText: '',
            pageNo: 1,
            recordCount: 4000,
            ...(selectedCategoryId !== undefined ? { categoryID: selectedCategoryId } : {}),
          },
          token || undefined,
        ).catch(() => null),
      ])

      setQueryComments(extractCommentRows(commentsRes))

      let updatedRecord: ConvocationQueryRecord | null = null
      if (refreshedDetailRes) {
        const refreshedRows = extractQueryRows(refreshedDetailRes)
        if (refreshedRows.length > 0) {
          updatedRecord = refreshedRows[0]
          setSelectedQueryDetail(updatedRecord)
        }
      }

      if (refreshedListRes) {
        const listRows = extractQueryRows(refreshedListRes)
        setQueries(
          updatedRecord
            ? listRows.map((row) =>
              row.query_id === updatedRecord!.query_id ? updatedRecord! : row,
            )
            : listRows,
        )
      } else if (updatedRecord) {
        setQueries((prev) =>
          prev.map((row) =>
            row.query_id === updatedRecord!.query_id ? updatedRecord! : row,
          ),
        )
      }

      setReplyText('')
      setAttachments([])
      setUploadedReplyFiles([])
      setReplyingToComment(null)
      setNotification({
        type: 'success',
        message: 'Reply posted successfully.',
      })
      setTimeout(() => setNotification(null), 4000)
    } catch (err) {
      setNotification({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to post reply. Please try again.',
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStatusBadge = useCallback((status: string | null | undefined) => {
    const value = (status || '').trim()
    switch (value.toLowerCase()) {
      case 'responded':
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-[4px] text-[11px] font-semibold bg-[#E0F2FE] text-[#0284C7]">
            {value}
          </span>
        )
      case 'resolved':
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-[4px] text-[11px] font-semibold bg-[#DCFCE7] text-[#16A34A]">
            {value}
          </span>
        )
      case 'pending':
      case 'reopened':
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-[4px] text-[11px] font-semibold bg-[#FEF3C7] text-[#D97706]">
            {value}
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-3 py-0.5 rounded-[4px] text-[11px] font-semibold bg-[#FEF3C7] text-[#B45309]">
            {value || 'Open'}
          </span>
        )
    }
  }, [])

  const handleFiltersChange = useCallback((filters: Record<string, string>) => {
    setAppliedFilters(filters)
    const rawCategory = (filters.query_category || '').trim()
    const parsedCategoryId = Number(rawCategory)
    const nextCategoryId =
      rawCategory !== '' && Number.isInteger(parsedCategoryId) && parsedCategoryId > 0
        ? parsedCategoryId
        : undefined
    setSelectedCategoryId((prev) => (prev === nextCategoryId ? prev : nextCategoryId))
  }, [])

  const categoryNameById = useMemo(() => {
    const map: Record<string, string> = {}
    for (const opt of categoryOptions) {
      map[opt.id] = opt.label
    }
    return map
  }, [categoryOptions])

  const queryFilterFields = useMemo<ModuleFilterField[]>(() => {
    const categorySelectOptions =
      categoryOptions.length > 0
        ? categoryOptions.map((opt) => ({ label: opt.label, value: opt.id }))
        : Array.from(
          new Set(queries.map((q) => q.query_category?.trim()).filter(Boolean) as string[]),
        ).map((label) => ({ label, value: label }))

    const seenStatusKeys = new Set<string>()
    const statusSelectOptions: { label: string; value: string }[] = []
    for (const opt of statusOptions) {
      const label = opt.label.trim()
      const key = label.toLowerCase()
      if (label && !seenStatusKeys.has(key)) {
        seenStatusKeys.add(key)
        statusSelectOptions.push({ label, value: label })
      }
    }
    for (const q of queries) {
      const label = (q.query_status || '').trim()
      const key = label.toLowerCase()
      if (label && !seenStatusKeys.has(key)) {
        seenStatusKeys.add(key)
        statusSelectOptions.push({ label, value: label })
      }
    }

    return [
      {
        label: 'Category',
        key: 'query_category',
        type: 'select',
        options: categorySelectOptions,
        loading: isLoadingCategories,
        placeholder: isLoadingCategories ? 'Loading categories...' : 'Select Category...',
        match: (value, filterValue) => {
          const parsedFilterId = Number(filterValue)
          if (
            selectedCategoryId !== undefined &&
            Number.isInteger(parsedFilterId) &&
            parsedFilterId === selectedCategoryId
          ) {
            return true
          }
          const targetCategory = (categoryNameById[filterValue] ?? filterValue)
            .trim()
            .toLowerCase()
          return String(value ?? '').trim().toLowerCase() === targetCategory
        },
      },
      {
        label: 'Status',
        key: 'query_status',
        type: 'select',
        options: statusSelectOptions,
        loading: isLoadingStatuses,
        placeholder: isLoadingStatuses ? 'Loading statuses...' : 'Select Status...',
        match: (value, filterValue) =>
          String(value ?? '').trim().toLowerCase() === filterValue.trim().toLowerCase(),
      },
      // {
      //   label: 'Replies',
      //   key: 'reply_count',
      //   type: 'select',
      //   options: [
      //     { label: '0', value: '0' },
      //     { label: 'More than 0', value: 'More than 0' },
      //   ],
      //   match: (value, filterValue) => {
      //     const count = Number(value ?? 0)
      //     if (filterValue === '0') return Number.isFinite(count) && count === 0
      //     if (filterValue === 'More than 0') return Number.isFinite(count) && count > 0
      //     return true
      //   },
      // },
    ]
  }, [
    categoryOptions,
    categoryNameById,
    statusOptions,
    queries,
    isLoadingCategories,
    isLoadingStatuses,
    selectedCategoryId,
  ])

  const matchesSearchAndFilters = useCallback(
    (row: ConvocationQueryRecord, query: string, filters: Record<string, string>) => {
      if (query) {
        const lowerQuery = query.toLowerCase()
        const matchesQuery = QUERY_SEARCH_KEYS.some((key) => {
          const val = row[key]
          return val != null && String(val).toLowerCase().includes(lowerQuery)
        })
        if (!matchesQuery) return false
      }

      for (const [key, filterValue] of Object.entries(filters)) {
        if (!filterValue || filterValue.trim() === '') continue
        const itemVal = row[key as keyof ConvocationQueryRecord]
        const field = queryFilterFields.find((f) => f.key === key)
        if (field?.match) {
          if (!field.match(itemVal, filterValue)) return false
          continue
        }
        if (itemVal == null) return false
        if (String(itemVal).toLowerCase() !== filterValue.toLowerCase()) {
          return false
        }
      }

      return true
    },
    [queryFilterFields],
  )

  const queryColumns = useMemo<ColumnDef<ConvocationQueryRecord>[]>(() => [
    {
      id: 'sno',
      header: 'S.No.',
      enableSorting: false,
      enableHiding: false,
      width: 68,
      render: (_val, _record, index) => <span className="table-sno">{index + 1}</span>,
    },
    {
      id: 'query_id',
      accessorKey: 'query_id',
      header: 'Query ID',
      enableHiding: false,
      render: (_val, record) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            selectQuery(String(record.query_id))
          }}
          className="font-semibold text-[#2459D6] text-[13px] hover:underline cursor-pointer whitespace-nowrap bg-transparent border-0 p-0"
        >
          {record.query_id}
        </button>
      ),
    },
    {
      id: 'student_name',
      accessorKey: 'student_name',
      header: 'Student Name',
      render: (_val, record) => (
        <strong className="table-student-name">{record.student_name || '—'}</strong>
      ),
    },
    {
      id: 'student_id',
      accessorKey: 'student_id',
      header: 'Student ID',
      render: (_val, record) => (
        <span className="whitespace-nowrap text-[12.5px] text-[#334155]">
          {record.student_id ?? '—'}
        </span>
      ),
    },
    {
      id: 'subject',
      accessorKey: 'subject',
      header: 'Subject',
      enableHiding: false,
      render: (_val, record) => (
        <span className="block max-w-[300px] truncate font-medium text-[#0F172A]">
          {record.subject || '—'}
        </span>
      ),
    },
    {
      id: 'query_category',
      accessorKey: 'query_category',
      header: 'Category',
      render: (_val, record) => (
        <span className="table-course-badge">{record.query_category || '—'}</span>
      ),
    },
    {
      id: 'query_status',
      accessorKey: 'query_status',
      header: 'Status',
      render: (_val, record) => renderStatusBadge(record.query_status),
    },
    {
      id: 'reply_count',
      accessorKey: 'reply_count',
      header: 'Replies',
      align: 'center',
      render: (_val, record) => (
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EBF5FF] text-[11.5px] font-semibold text-[#2459D6]">
          {record.reply_count ?? 0}
        </span>
      ),
    },
    {
      id: 'action',
      header: 'Action',
      enableSorting: false,
      enableHiding: false,
      meta: { type: 'actions', sticky: 'right' },
      width: 76,
      render: (_val, record) => (
        <ActionMenu<ConvocationQueryRecord>
          item={record}
          onView={(item) => selectQuery(String(item.query_id))}
        />
      ),
    },
  ], [renderStatusBadge, selectQuery])

  const handleExportCSV = useCallback(() => {
    const trimmedSearch = searchText.trim()
    const matchingRows = queries.filter((row) =>
      matchesSearchAndFilters(row, trimmedSearch, appliedFilters),
    )

    if (sortState) {
      const targetCol = queryColumns.find(
        (col, idx) => resolveColumnId(col, idx) === sortState.columnKey,
      )
      if (targetCol) {
        const rawPath = targetCol.dataIndex ?? targetCol.accessorKey
        const customSorter =
          typeof targetCol.sorter === 'function' ? targetCol.sorter : null
        const dir = sortState.order === 'descend' ? -1 : 1

        matchingRows.sort((a, b) => {
          if (customSorter) {
            return customSorter(a, b) * dir
          }
          const valA = targetCol.accessorFn
            ? targetCol.accessorFn(a, 0)
            : getNestedValue(a, rawPath)
          const valB = targetCol.accessorFn
            ? targetCol.accessorFn(b, 0)
            : getNestedValue(b, rawPath)
          return compareValuesWithOrder(valA, valB, sortState.order)
        })
      }
    }

    const headers = [
      'S.No.',
      'Query ID',
      'Student Name',
      'Student ID',
      'Category',
      'Subject',
      'Status',
      'Replies',
    ]

    const rows = matchingRows.map((item, index) => [
      index + 1,
      item.query_id,
      item.student_name || '—',
      item.student_id ?? '—',
      item.query_category || '—',
      item.subject || '—',
      item.query_status || '—',
      item.reply_count ?? 0,
    ])

    exportToCSV(`srm_convocation_queries_${Date.now()}`, headers, rows)
  }, [queries, searchText, appliedFilters, sortState, queryColumns, matchesSearchAndFilters])

  const currentDetail = useMemo(
    () =>
      selectedQueryDetail && String(selectedQueryDetail.query_id) === String(selectedQueryId)
        ? selectedQueryDetail
        : null,
    [selectedQueryDetail, selectedQueryId],
  )

  const resolvedStatusOption = useMemo(
    () =>
      statusOptions.find((opt) =>
        opt.label.trim().toLowerCase().includes('resolv'),
      ) ?? null,
    [statusOptions],
  )

  const reopenStatusOption = useMemo(
    () =>
      statusOptions.find((opt) => {
        const label = opt.label.trim().toLowerCase()
        return label === 'reopen' || label === 'reopen' || label.includes('reopen')
      }) ??
      statusOptions.find((opt) => {
        const label = opt.label.trim().toLowerCase()
        return label === 'pending' || label.includes('pending') || label === 'open'
      }) ??
      null,
    [statusOptions],
  )

  const statusActionType = useMemo<'resolve' | 'reopen' | null>(() => {
    if (!currentDetail) return null
    const label = (currentDetail.query_status || '').trim().toLowerCase()
    if (
      label === 'pending' ||
      label.includes('pending') ||
      label === 'reopened' ||
      label === 'reopen' ||
      label.includes('reopen') ||
      label === 'open' ||
      label === 'responded'
    ) {
      return 'resolve'
    }
    if (
      label === 'resolved' ||
      label.includes('resolv') ||
      (resolvedStatusOption &&
        currentDetail.status_id != null &&
        String(currentDetail.status_id) === resolvedStatusOption.id)
    ) {
      return 'reopen'
    }
    return 'resolve'
  }, [currentDetail, resolvedStatusOption])

  const handleOpenStatusConfirm = (action: 'resolve' | 'reopen') => {
    if (isSavingStatus || statusSubmitLockRef.current || !currentDetail) return
    const targetOption =
      action === 'reopen' ? reopenStatusOption : resolvedStatusOption
    if (!targetOption) {
      setNotification({
        type: 'error',
        message:
          action === 'reopen'
            ? 'Reopened status option is unavailable. Please retry loading statuses.'
            : 'Resolved status option is unavailable. Please retry loading statuses.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }
    setStatusConfirmAction(action)
  }

  const handleConfirmStatusChange = async () => {
    if (
      isSavingStatus ||
      statusSubmitLockRef.current ||
      !currentDetail ||
      !statusConfirmAction
    ) {
      return
    }

    const targetOption =
      statusConfirmAction === 'reopen'
        ? reopenStatusOption
        : resolvedStatusOption
    const nextStatusId = Number(targetOption?.id)
    if (!Number.isInteger(nextStatusId) || nextStatusId <= 0) {
      setStatusConfirmAction(null)
      setNotification({ type: 'error', message: 'Target status is unavailable.' })
      setTimeout(() => setNotification(null), 4000)
      return
    }
    if (!authenticatedUserId) {
      setStatusConfirmAction(null)
      setNotification({
        type: 'error',
        message: 'Authenticated user information is unavailable. Please log in again.',
      })
      setTimeout(() => setNotification(null), 4000)
      return
    }

    const mappedAttachments: SaveConvocationQueryAttachmentPayload[] = Array.isArray(
      currentDetail.query_attachments,
    )
      ? currentDetail.query_attachments.map((att) => ({
        upload_type_id: att.upload_type_id ?? 0,
        original_attachment_name: att.original_attachment_name ?? '',
        attachment_file_type: att.attachment_file_type ?? '',
        attachment_size: att.attachment_size ?? 0,
        attachment_name_guid: att.attachment_name_guid ?? '',
        attachment_path: att.attachment_path ?? '',
        created_by: currentDetail.created_by ?? authenticatedUserId,
        updated_by: authenticatedUserId,
      }))
      : []

    statusSubmitLockRef.current = true
    setIsSavingStatus(true)
    try {
      await updateConvocationQuery(
        currentDetail.query_id,
        {
          query_id: currentDetail.query_id,
          student_id: currentDetail.student_id ?? 0,
          category_id: currentDetail.category_id ?? 0,
          subject: currentDetail.subject ?? '',
          description: currentDetail.description ?? '',
          status_id: nextStatusId,
          is_admin_created: Boolean(currentDetail.is_admin_created ?? false),
          created_by: currentDetail.created_by ?? authenticatedUserId,
          updated_by: authenticatedUserId,
          attachments: mappedAttachments,
        },
        token || undefined,
      )

      const updatedLabel = targetOption?.label ?? currentDetail.query_status

      let latestRecord: ConvocationQueryRecord = {
        ...currentDetail,
        status_id: nextStatusId,
        query_status: updatedLabel,
      }

      const [refreshedDetailRes, refreshedListRes] = await Promise.all([
        getConvocationQueryById(
          currentDetail.query_id,
          undefined,
          token || undefined,
        ).catch(() => null),
        getConvocationQueries(
          {
            searchText: '',
            pageNo: 1,
            recordCount: 4000,
            ...(selectedCategoryId !== undefined ? { categoryID: selectedCategoryId } : {}),
          },
          token || undefined,
        ).catch(() => null),
      ])

      if (refreshedDetailRes) {
        const refreshedRows = extractQueryRows(refreshedDetailRes)
        if (refreshedRows.length > 0) {
          const serverRecord = refreshedRows[0]
          latestRecord =
            Number(serverRecord.status_id) === nextStatusId
              ? serverRecord
              : {
                ...serverRecord,
                status_id: nextStatusId,
                query_status: updatedLabel,
              }
        }
      }

      setSelectedQueryDetail(latestRecord)

      if (refreshedListRes) {
        const listRows = extractQueryRows(refreshedListRes).map((row) =>
          row.query_id === latestRecord.query_id ? latestRecord : row,
        )
        setQueries(listRows)
      } else {
        setQueries((prev) =>
          prev.map((row) =>
            row.query_id === latestRecord.query_id ? latestRecord : row,
          ),
        )
      }

      setStatusConfirmAction(null)
      setNotification({
        type: 'success',
        message:
          statusConfirmAction === 'reopen'
            ? 'Query reopened successfully.'
            : 'Query marked as Resolved successfully.',
      })
      setTimeout(() => setNotification(null), 4000)
    } catch (err) {
      setStatusConfirmAction(null)
      setNotification({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to update query status.',
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      statusSubmitLockRef.current = false
      setIsSavingStatus(false)
    }
  }

  const threadedComments = useMemo(() => {
    const sorted = [...queryComments].sort(
      (a, b) => parseCommentTimestamp(a.commented_at) - parseCommentTimestamp(b.commented_at),
    )
    const commentIds = new Set(sorted.map((c) => c.comment_id))
    const repliesByParent = new Map<number, ConvocationQueryComment[]>()
    const topLevel: ConvocationQueryComment[] = []

    for (const comment of sorted) {
      const parentId = comment.parent_comment_id
      if (parentId != null && parentId > 0 && commentIds.has(parentId) && parentId !== comment.comment_id) {
        const existing = repliesByParent.get(parentId) ?? []
        existing.push(comment)
        repliesByParent.set(parentId, existing)
      } else {
        topLevel.push(comment)
      }
    }

    return topLevel.map((parent) => ({
      parent,
      replies: repliesByParent.get(parent.comment_id) ?? [],
    }))
  }, [queryComments])

  const totalDisplayedReplies =
    queryComments.length > 0 ? queryComments.length : currentDetail?.reply_count ?? 0

  const renderAttachmentCards = useCallback(
    (
      items: ConvocationQueryAttachment[] | null | undefined,
      heading?: string,
      emptyMessage?: string,
    ) => {
      const validItems = Array.isArray(items) ? items : []
      if (validItems.length === 0) {
        if (!emptyMessage) return null
        return (
          <div className="mt-3 pt-3 border-t border-[#E2E8F0]/60">
            {heading && (
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                {heading} (0)
              </p>
            )}
            <p className="m-0 text-[12px] text-[#64748B]">{emptyMessage}</p>
          </div>
        )
      }
      return (
        <div className="mt-3 pt-3 border-t border-[#E2E8F0]/60">
          {heading && (
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              {heading} ({validItems.length})
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {validItems.map((att) => {
              const displayName = getAttachmentDisplayName(att)
              const ext = getFileExtension(displayName)
              const fileTypeLabel =
                (att.attachment_file_type ?? '').trim() ||
                (ext ? ext.toUpperCase() : 'FILE')
              const kind = getAttachmentKind(displayName, att.attachment_file_type)
              const canPreview = kind === 'image' || kind === 'pdf'
              const isDownloading = downloadingAttachmentId === att.attachment_id
              return (
                <div
                  key={att.attachment_id}
                  className="flex items-center justify-between gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 shadow-2xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#F8FAFC] border border-[#E2E8F0]">
                      {renderAttachmentIcon(displayName, att.attachment_file_type)}
                    </span>
                    <div className="min-w-0">
                      <p
                        className="m-0 truncate text-[12px] font-semibold text-[#0F172A]"
                        title={displayName}
                      >
                        {displayName}
                      </p>
                      <p className="m-0 text-[10.5px] text-[#64748B]">
                        {fileTypeLabel}
                        {att.attachment_size ? ` · ${formatFileSize(att.attachment_size)}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => handlePreviewAttachment(att)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#2459D6] hover:bg-[#EFF6FF] transition cursor-pointer"
                      title={canPreview ? 'Preview attachment' : 'Preview info'}
                      aria-label={`Preview ${displayName}`}
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => handleDownloadAttachment(att)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9] transition cursor-pointer disabled:opacity-50"
                      title="Download attachment"
                      aria-label={`Download ${displayName}`}
                    >
                      {isDownloading ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Download size={14} />
                      )}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )
    },
    [downloadingAttachmentId, handleDownloadAttachment, handlePreviewAttachment],
  )

  return (
    <div className="w-full min-h-full bg-[#f6f7fc] pt-3 font-sans">
      {notification && (
        <div
          className={`fixed top-5 right-5 z-50 flex items-center gap-2.5 rounded-lg px-4 py-3 text-[13px] font-medium shadow-lg transition-all ${notification.type === 'success'
            ? 'bg-[#10B981] text-white'
            : 'bg-[#EF4444] text-white'
            }`}
        >
          <CheckCircle2 size={16} />
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="ml-2 hover:opacity-80"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {selectedQueryId ? (
        <div className="w-full">
          <div className="flex min-h-0 flex-col rounded-[16px] border border-[#E5E7EB] bg-white px-6 py-5 shadow-xs">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => selectQuery(null)}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2459D6] hover:text-[#1748B8] transition cursor-pointer"
              >
                <ChevronLeft size={17} strokeWidth={2.4} />
                Back to Support History
              </button>
            </div>

            {detailError && !currentDetail ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-rose-600">
                  {detailError}
                </p>
                <button
                  type="button"
                  onClick={() => selectQuery(null)}
                  className="mt-4 rounded-lg bg-[#00458f] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                >
                  Back to Queries &amp; Support
                </button>
              </div>
            ) : (
              <>
                <div className="shrink-0">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#2459D6] text-[13px]">
                        Query #{currentDetail?.query_id ?? selectedQueryId}
                      </span>
                      <span className="rounded-[4px] bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                        {currentDetail?.query_category || 'General'}
                      </span>
                    </div>
                    {/* <span className="text-[13px] text-[#64748B]">
                      {totalDisplayedReplies} replies
                    </span> */}
                    <div>
                      {currentDetail && (
                        <div className="mb-5 flex flex-wrap items-center gap-2.5">
                          <span className="text-[12px] font-semibold text-[#334155]">
                            Status:
                          </span>
                          {renderStatusBadge(currentDetail.query_status)}
                          {statusActionType === 'reopen' ? (
                            <button
                              type="button"
                              onClick={() => handleOpenStatusConfirm('reopen')}
                              disabled={
                                isLoadingStatuses ||
                                isRefreshingDetail ||
                                isSavingStatus ||
                                !reopenStatusOption
                              }
                              className="inline-flex h-8 items-center justify-center rounded-lg border border-[#00458F] bg-white px-3.5 text-[12px] font-semibold text-[#00458F] transition hover:bg-[#EFF6FF] cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              Reopen
                            </button>
                          ) : statusActionType === 'resolve' ? (
                            <button
                              type="button"
                              onClick={() => handleOpenStatusConfirm('resolve')}
                              disabled={
                                isLoadingStatuses ||
                                isRefreshingDetail ||
                                isSavingStatus ||
                                !resolvedStatusOption
                              }
                              className="inline-flex h-8 items-center justify-center rounded-lg bg-[#00458F] px-3.5 text-[12px] font-semibold text-white transition hover:opacity-90 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              Resolved
                            </button>
                          ) : null}
                          {statusesError && (
                            <button
                              type="button"
                              onClick={() => fetchQueryStatuses(true)}
                              className="text-xs font-semibold text-rose-600 underline cursor-pointer"
                            >
                              Retry
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <h1 className="text-[22px] font-bold text-[#0F172A] tracking-tight mb-1">
                    {currentDetail?.subject || '—'}
                  </h1>

                  <p className="text-[12px] text-[#64748B] mb-3 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span>
                      Student:{' '}
                      <span className="text-[#334155] font-medium">
                        {currentDetail?.student_name || '—'}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    {/* <span>
                      Student ID:{' '}
                      <span className="text-[#334155] font-medium">
                        {currentDetail?.student_id ?? '—'}
                      </span>
                    </span> */}
                    <span aria-hidden="true">·</span>
                    <span>
                      Registration No:{' '}
                      <span className="text-[#334155] font-medium">
                        {currentDetail?.registration_no || '—'}
                      </span>
                    </span>
                  </p>




                </div>

                <div
                  ref={conversationScrollRef}
                  className="min-h-0 max-h-[min(380px,42dvh)] space-y-3.5 overflow-y-auto overflow-x-hidden pr-1.5 mb-6 filter-section-scroll"
                >
                  <div className="rounded-[8px] bg-[#cfdff0] border border-[#E2E8F0]/70 p-4 transition">
                    <div className="flex items-start gap-3">
                      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E2E8F0] text-[#64748B]">
                        <User size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-[#111827]">
                            {currentDetail?.student_name || 'Student'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-[#334155] break-words">
                          {currentDetail?.description || 'No description provided.'}
                        </p>
                        {renderAttachmentCards(
                          currentDetail?.query_attachments,
                          'Attachments',
                          'No attachments available.',
                        )}
                      </div>
                    </div>
                  </div>


                  <div className="border-t border-[#F1F3F7] pt-4 mb-4">
                    <h3 className="text-[13px] font-bold text-[#334155]">
                      Conversation · {totalDisplayedReplies} replies
                    </h3>
                  </div>

                  {commentsError && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                      <span>{commentsError}</span>
                      <button
                        type="button"
                        onClick={() => selectedQueryId && fetchCommentsForQuery(selectedQueryId)}
                        className="font-semibold underline cursor-pointer"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {threadedComments.map(({ parent, replies }) => (
                    <div key={parent.comment_id} className="space-y-2.5">
                      <div className="rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0]/70 p-4 transition">
                        <div className="flex items-start gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#EBF5FF] text-[#2459D6]">
                            <Shield size={18} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-semibold text-[#111827]">
                                {parent.commented_by_name || `User #${parent.commented_by}`}
                              </span>
                              <span className="flex shrink-0 items-center gap-2 text-[11px] text-[#64748B]">
                                <span>{parent.commented_at || ''}</span>
                                <button
                                  type="button"
                                  onClick={() => setReplyingToComment(parent)}
                                  className="font-semibold text-[#2459D6] hover:underline cursor-pointer"
                                >
                                  Reply
                                </button>
                              </span>
                            </div>
                            <p className="mt-1.5 text-[13px] leading-relaxed text-[#334155] break-words">
                              {parent.comments_text || ''}
                            </p>
                            {renderAttachmentCards(parent.comment_attachments)}
                          </div>
                        </div>
                      </div>

                      {replies.length > 0 && (
                        <div className="ml-6 sm:ml-10 space-y-2 border-l-2 border-[#E2E8F0] pl-3.5">
                          {replies.map((reply) => (
                            <div
                              key={reply.comment_id}
                              className="rounded-[8px] bg-white border border-[#E2E8F0] p-3.5 transition"
                            >
                              <div className="flex items-start gap-2.5">
                                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EBF5FF] text-[#2459D6]">
                                  <User size={15} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[12.5px] font-semibold text-[#111827]">
                                      {reply.commented_by_name || `User #${reply.commented_by}`}
                                    </span>
                                    <span className="text-[11px] text-[#64748B] shrink-0">
                                      {reply.commented_at || ''}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[12.5px] leading-relaxed text-[#334155] break-words">
                                    {reply.comments_text || ''}
                                  </p>
                                  {renderAttachmentCards(reply.comment_attachments)}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="shrink-0 pt-2">
                  <div className="flex items-start gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0B192C] text-[12px] font-bold text-white shadow-2xs">
                      {adminInitials}
                    </div>

                    <div className="min-w-0 flex-1 rounded-[10px] border border-[#CCD3E1] bg-white p-3.5 focus-within:border-[#2459D6] focus-within:ring-1 focus-within:ring-[#2459D6] transition">
                      {replyingToComment && (
                        <div className="mb-2 flex items-center justify-between gap-2 rounded-md bg-[#EFF6FF] px-2.5 py-1.5 text-[11px] font-medium text-[#00458F]">
                          <span className="truncate">
                            Replying to{' '}
                            <strong>
                              {replyingToComment.commented_by_name ||
                                `User #${replyingToComment.commented_by}`}
                            </strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => setReplyingToComment(null)}
                            className="text-[#00458F] hover:opacity-70 cursor-pointer"
                            aria-label="Cancel reply target"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      )}
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Add a reply..."
                        className="w-full resize-none border-none bg-transparent text-[13px] text-[#111827] outline-none placeholder:text-[#94A3B8]"
                      />

                      <div className="border-t border-[#F1F3F7] pt-3 pb-1 ">
                        <span className="block text-[12px] font-semibold text-[#334155] mb-1.5 ">
                          {ATTACH_FILE_LABEL}
                        </span>
                        <label className="flex h-[40px] w-[40%] cursor-pointer items-center gap-2 rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[12.5px] text-[#667085] transition focus-within:border-[#2459D6] focus-within:ring-1 focus-within:ring-[#2459D6] hover:border-[#94A3B8]">
                          <FileText size={15} className="shrink-0 text-[#2459D6]" />
                          {attachments.length > 0 ? (
                            <>
                              <span
                                className="min-w-0 flex-1 truncate font-medium text-[#0F172A]"
                                title={attachments[0].name}
                              >
                                {attachments[0].name}
                              </span>
                              <span className="shrink-0 text-[11px] text-[#64748B]">
                                ({formatFileSize(attachments[0].size)})
                              </span>
                              <span className="shrink-0 text-[11px] font-medium text-[#2459D6] hover:underline">
                                Replace
                              </span>
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={(e) => {
                                  e.preventDefault()
                                  e.stopPropagation()
                                  removeAttachment(0)
                                }}
                                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#94A3B8] hover:bg-slate-100 hover:text-[#EF4444] cursor-pointer disabled:opacity-50"
                                title="Remove file"
                                aria-label={`Remove ${attachments[0].name}`}
                              >
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="min-w-0 flex-1 truncate">
                                Choose file
                              </span>
                              <span className="shrink-0 text-[11px] text-[#98A2B3]">
                                Max 2 MB
                              </span>
                            </>
                          )}
                          <input
                            ref={fileInputRef}
                            type="file"
                            disabled={isSubmitting}
                            accept={ALLOWED_ATTACHMENT_ACCEPT}
                            className="sr-only"
                            onChange={handleFileChange}
                          />
                        </label>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[#F1F3F7] pt-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyText('')
                              setAttachments([])
                              setUploadedReplyFiles([])
                            }}
                            className="px-4 py-1.5 text-[12px] font-semibold text-[#64748B] hover:text-[#111827] transition"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={handleSendReply}
                            disabled={isSubmitting || (!replyText.trim() && attachments.length === 0)}
                            className="rounded-[6px] bg-[#2459D6] px-5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1748B8] transition disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isSubmitting ? 'Replying...' : 'Reply'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : showQueryForm ? (
        <div className="w-full">
          <section className="rounded-[16px] border border-[#E5E7EB] bg-white px-6 py-3 shadow-xs">
            <div className="mb-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  resetNewQueryForm()
                  setShowQueryForm(false)
                }}
                className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#2459D6] transition hover:text-[#1748B8]"
              >
                <ChevronLeft size={17} strokeWidth={2.4} />
                Back to Support History
              </button>
              {/* <span className="inline-flex items-center gap-2 rounded-[7px] bg-[#F1F5F9] px-3 py-2 text-[13px] font-semibold text-[#5B6677]">
                <Clock3 size={15} /> Response within 1 working day
              </span> */}
            </div>

            <div>
              <p className="m-0 text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#2459D6]">
                NEW QUERY
              </p>
              <h2 className="mt-1 text-[22px] font-bold tracking-tight text-[#0F172A]">
                Queries &amp; Support
              </h2>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              <label className="grid content-start gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">
                  Student ID / Registration Number
                </span>
                <Select
                  showSearch
                  allowClear
                  filterOption={false}
                  loading={isLoadingStudents}
                  value={newRegistrationNumber || undefined}
                  placeholder="Search student ID or registration number"
                  onSearch={(val) => setStudentSearchText(val)}
                  onChange={(val) => {
                    const nextVal = val ?? ''
                    setNewRegistrationNumber(nextVal)
                    const matched = studentOptions.find((opt) => opt.value === nextVal)
                    setNewStudentName(matched?.studentName ?? '')
                    setStudentLookupError(null)
                    setStudentLookupStatus(matched?.studentName ? 'found' : 'idle')
                  }}
                  options={studentOptions.map((opt) => ({
                    value: opt.value,
                    label: opt.label,
                  }))}
                  notFoundContent={isLoadingStudents ? 'Searching...' : 'No students found'}
                  className="h-[44px] w-full"
                  styles={{
                    root: { height: 44 },
                  }}
                />
              </label>

              <label className="grid content-start gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">
                  Student Name
                </span>
                <input
                  value={newStudentName}
                  readOnly
                  disabled
                  placeholder={
                    studentLookupStatus === 'loading'
                      ? 'Fetching student...'
                      : 'Student name will appear automatically'
                  }
                  className="h-[44px] w-full cursor-not-allowed rounded-[8px] border border-[#D5DEE9] bg-[#F1F5F9] px-3 text-[14px] font-semibold text-[#475569] outline-none placeholder:font-normal placeholder:text-[#98A2B3] disabled:opacity-100"
                />
                {studentLookupStatus === 'not-found' && (
                  <span className="text-xs text-rose-600">
                    No student found for this Student ID / Registration Number.
                  </span>
                )}
                {studentLookupStatus === 'error' && (
                  <span className="text-xs text-rose-600">
                    {studentLookupError || 'Failed to fetch student details.'}
                  </span>
                )}
              </label>

              <label className="grid gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">Query category</span>
                <select
                  value={newCategoryId}
                  disabled={isLoadingCategories}
                  onChange={(event) => setNewCategoryId(event.target.value)}
                  className="h-[44px] w-full rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[14px] text-[#253044] outline-none transition focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:text-[#64748B]"
                >
                  <option value="">
                    {isLoadingCategories
                      ? 'Loading categories...'
                      : categoriesError
                        ? 'Failed to load categories'
                        : categoryOptions.length === 0
                          ? 'No categories available'
                          : 'Select query category'}
                  </option>
                  {categoryOptions.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
                {categoriesError && (
                  <div className="flex items-center justify-between gap-2 text-xs text-rose-600">
                    <span>{categoriesError}</span>
                    <button
                      type="button"
                      onClick={() => fetchQueryCategories(true)}
                      className="font-semibold underline cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                )}
              </label>

              <label className="grid gap-2">
                <span className="text-[14px] font-semibold text-[#344054]">
                  {ATTACH_FILE_LABEL}
                </span>
                <span className="flex h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[13px] text-[#667085] transition focus-within:border-[#1769E8] focus-within:ring-2 focus-within:ring-[#1769E8]/10 hover:border-[#94A3B8]">
                  <FileText size={17} className="shrink-0 text-[#2459D6]" />
                  {newSelectedFiles.length > 0 ? (
                    <>
                      <span
                        className="min-w-0 flex-1 truncate font-medium text-[#0F172A]"
                        title={newSelectedFiles[0].name}
                      >
                        {newSelectedFiles[0].name}
                      </span>
                      <span className="shrink-0 text-[11px] font-medium text-[#2459D6] hover:underline">
                        Replace
                      </span>
                      <button
                        type="button"
                        disabled={isUploadingNewFiles || isCreatingQuery}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          handleRemoveNewQueryFile(0)
                        }}
                        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-[#94A3B8] hover:bg-slate-100 hover:text-[#EF4444] cursor-pointer disabled:opacity-50"
                        title="Remove file"
                        aria-label={`Remove ${newSelectedFiles[0].name}`}
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="min-w-0 flex-1 truncate">
                        Choose file
                      </span>
                      <span className="shrink-0 text-[11px] text-[#98A2B3]">
                        Max 2 MB
                      </span>
                    </>
                  )}
                  {isUploadingNewFiles && (
                    <Loader2 size={15} className="animate-spin text-[#2459D6] shrink-0" />
                  )}
                  <input
                    ref={newQueryFileInputRef}
                    type="file"
                    disabled={isUploadingNewFiles || isCreatingQuery}
                    accept={ALLOWED_ATTACHMENT_ACCEPT}
                    onChange={handleNewQueryFile}
                    className="sr-only"
                  />
                </span>
              </label>

              <label className="grid gap-2 md:col-span-2">
                <span className="text-[14px] font-semibold text-[#344054]">Subject</span>
                <input
                  value={newSubject}
                  onChange={(event) => setNewSubject(event.target.value)}
                  placeholder="Briefly describe your issue"
                  maxLength={150}
                  className="h-[44px] w-full rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[14px] text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10"
                />
              </label>

              <label className="grid gap-2 md:col-span-2">
                <span className="text-[14px] font-semibold text-[#344054]">Query or issue</span>
                <textarea
                  value={newMessage}
                  onChange={(event) => setNewMessage(event.target.value)}
                  placeholder="Provide the details required for the administrator to assist you…"
                  rows={6}
                  maxLength={2000}
                  className="min-h-[132px] w-full resize-y rounded-[8px] border border-[#D5DEE9] bg-white p-3 text-[14px] leading-relaxed text-[#253044] outline-none transition placeholder:text-[#98A2B3] focus:border-[#1769E8] focus:ring-2 focus:ring-[#1769E8]/10"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-[#E5EAF0] pt-5 sm:flex-row sm:items-center sm:justify-end">
              {/* <p className="m-0 flex items-start gap-2 text-[13px] leading-relaxed text-[#718096] sm:items-center">
                <Mail size={16} className="mt-0.5 shrink-0 text-[#1769E8] sm:mt-0" />
                The administrator’s reply will be recorded here and communicated by email.
              </p> */}
              <button
                type="button"
                disabled={
                  isCreatingQuery ||
                  isUploadingNewFiles ||
                  !newCategoryId ||
                  !newRegistrationNumber.trim() ||
                  !newSubject.trim() ||
                  !newMessage.trim()
                }
                onClick={handleCreateQuery}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#1769E8] px-5 text-[14px] font-bold text-white shadow-[0_7px_15px_rgba(23,105,232,.2)] transition hover:bg-[#125BC9] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
              >
                {isUploadingNewFiles
                  ? 'Uploading files...'
                  : isCreatingQuery
                    ? 'Submitting...'
                    : 'Submit query'}{' '}
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="w-full space-y-5">
          {listError && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              <span>{listError}</span>
              <button
                type="button"
                onClick={() => setReloadTick((prev) => prev + 1)}
                className="rounded-md border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          <StandardModuleTable<ConvocationQueryRecord>
            eyebrow="Convocation Operations"
            title="Queries & Support"
            icon={Headphones}
            columns={queryColumns}
            data={queries}
            rowKey="query_id"
            isLoading={isLoadingList}
            searchPlaceholder="Search query ID, subject, student..."
            serverSearch={{
              value: searchText,
              onChange: setSearchText,
            }}
            searchKeys={QUERY_SEARCH_KEYS}
            filterFields={queryFilterFields}
            onFiltersChange={handleFiltersChange}
            onSortChange={setSortState}
            itemLabel="queries"
            emptyMessage="No queries found."
            pageSizeOptions={[5, 10, 25, 50, 100]}
            onExport={handleExportCSV}
            onRowClick={(record) => selectQuery(String(record.query_id))}
            headerExtra={
              <button
                type="button"
                onClick={() => setShowQueryForm(true)}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1769E8] px-3.5 text-[12.5px] font-semibold text-white shadow-xs transition hover:bg-[#125BC9]"
                title="New Query"
                aria-label="New Query"
              >
                <Plus size={15} strokeWidth={2.2} />
              </button>
            }
          />
        </div>
      )}

      <Modal
        open={Boolean(statusConfirmAction)}
        title="Confirm Status Change"
        centered
        closable={!isSavingStatus}
        maskClosable={!isSavingStatus}
        keyboard={!isSavingStatus}
        onCancel={() => {
          if (!isSavingStatus) setStatusConfirmAction(null)
        }}
        onOk={() => void handleConfirmStatusChange()}
        okText={statusConfirmAction === 'reopen' ? 'Yes, Reopen' : 'Yes, Resolve'}
        cancelText="Cancel"
        confirmLoading={isSavingStatus}
        cancelButtonProps={{ disabled: isSavingStatus }}
        okButtonProps={{
          style: { backgroundColor: '#00458F', borderColor: '#00458F' },
        }}
      >
        <p className="m-0 py-1 text-[13.5px] text-[#334155]">
          {statusConfirmAction === 'reopen'
            ? 'Are you sure you want to reopen this query?'
            : 'Are you sure you want to change the query status from Pending to Resolved?'}
        </p>
      </Modal>

      <Modal
        open={Boolean(previewAttachment)}
        onCancel={closePreviewModal}
        centered
        width={820}
        title={
          previewAttachment ? (
            <div className="flex items-center gap-2 pr-6 min-w-0">
              {renderAttachmentIcon(getAttachmentDisplayName(previewAttachment))}
              <span className="truncate text-sm font-semibold text-[#0F172A]">
                {getAttachmentDisplayName(previewAttachment)}
              </span>
            </div>
          ) : null
        }
        footer={
          previewAttachment ? (
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closePreviewModal}
                className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={downloadingAttachmentId === previewAttachment.attachment_id}
                onClick={() => handleDownloadAttachment(previewAttachment)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00458F] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer disabled:opacity-50"
              >
                {downloadingAttachmentId === previewAttachment.attachment_id ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Download size={14} />
                )}
                Download
              </button>
            </div>
          ) : null
        }
      >
        {previewAttachment && (() => {
          const kind = getAttachmentKind(
            previewAttachment.original_attachment_name,
            previewAttachment.attachment_file_type,
          )
          if (kind !== 'image' && kind !== 'pdf') {
            return (
              <div className="py-10 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100">
                  {renderAttachmentIcon(previewAttachment.original_attachment_name)}
                </div>
                <p className="text-sm font-semibold text-slate-800">
                  Preview is not supported for this file type.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Please download the document to view it on your device.
                </p>
              </div>
            )
          }

          if (isLoadingPreview) {
            return (
              <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-slate-500">
                <Loader2 size={24} className="animate-spin text-[#00458F]" />
                <span className="text-xs font-medium">Loading preview...</span>
              </div>
            )
          }

          if (previewError || !previewObjectUrl) {
            return (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-rose-600">
                  {previewError || 'Unable to load attachment preview.'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  You can download the file once the attachment download endpoint is configured.
                </p>
              </div>
            )
          }

          if (kind === 'image') {
            return (
              <div className="flex max-h-[65dvh] items-center justify-center overflow-auto rounded-lg bg-slate-50 p-2">
                <img
                  src={previewObjectUrl}
                  alt={getAttachmentDisplayName(previewAttachment)}
                  className="max-h-[62dvh] max-w-full rounded object-contain"
                />
              </div>
            )
          }

          return (
            <iframe
              title={getAttachmentDisplayName(previewAttachment)}
              src={previewObjectUrl}
              className="h-[65dvh] w-full rounded-lg border border-slate-200"
            />
          )
        })()}
      </Modal>
    </div>
  )
}

export default QueriesSupportPage
