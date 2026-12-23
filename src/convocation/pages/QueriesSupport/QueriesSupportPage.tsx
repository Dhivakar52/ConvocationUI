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
import { ActionMenu } from '../../../common/ActionMenu'
import { exportToCSV } from '../../utils'
import { useDebounce } from '../../../hooks/useDebounce'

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

const extractQueryRows = (response: unknown): ConvocationQueryRecord[] => {
  if (Array.isArray(response)) return response as ConvocationQueryRecord[]
  if (response && typeof response === 'object') {
    const body = response as Record<string, unknown>
    for (const key of ['data', 'result', 'records']) {
      if (Array.isArray(body[key])) return body[key] as ConvocationQueryRecord[]
    }
  }
  return []
}

export function QueriesSupportPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const ticketIdFromUrl = searchParams.get('ticket') || searchParams.get('ticketId')

  const { token, userDetails, userid, first_name, last_name, username } = useSelector(
    (state: RootState) => state.authSlice,
  )
  const authenticatedUserId = userDetails?.userId ?? userid ?? 0

  const [queries, setQueries] = useState<ConvocationQueryRecord[]>([])
  const [totalCount, setTotalCount] = useState<number>(0)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [searchText, setSearchText] = useState<string>('')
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
  const [newUploadError, setNewUploadError] = useState<string | null>(null)
  const [isCreatingQuery, setIsCreatingQuery] = useState(false)
  const [statusOptions, setStatusOptions] = useState<QueryCategoryOption[]>([])
  const [isLoadingStatuses, setIsLoadingStatuses] = useState(false)
  const [statusesError, setStatusesError] = useState<string | null>(null)
  const [selectedStatusId, setSelectedStatusId] = useState<string>('')
  const [savedStatusId, setSavedStatusId] = useState<string>('')
  const [isSavingStatus, setIsSavingStatus] = useState(false)
  const [isRefreshingDetail, setIsRefreshingDetail] = useState(false)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const newQueryFileInputRef = useRef<HTMLInputElement | null>(null)
  const conversationScrollRef = useRef<HTMLDivElement | null>(null)
  const categoriesFetchedRef = useRef(false)
  const statusesFetchedRef = useRef(false)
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
    const fetchQueries = async () => {
      setIsLoadingList(true)
      setListError(null)
      try {
        const response = await getConvocationQueries(
          {
            searchText: searchText.trim(),
            pageNo: currentPage,
            recordCount: pageSize,
          },
          token || undefined,
        )
        if (!active) return
        const rows = extractQueryRows(response)
        setQueries(rows)
        setTotalCount(
          rows.length > 0 && Number.isFinite(Number(rows[0].total_count))
            ? Number(rows[0].total_count)
            : rows.length,
        )
      } catch (err) {
        if (!active) return
        setQueries([])
        setTotalCount(0)
        setListError(
          err instanceof Error ? err.message : 'Failed to load queries from the server.',
        )
      } finally {
        if (active) setIsLoadingList(false)
      }
    }

    fetchQueries()
    return () => {
      active = false
    }
  }, [searchText, currentPage, pageSize, token, reloadTick])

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
    setSelectedStatusId('')
    setSavedStatusId('')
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

  const handleExportCSV = useCallback(() => {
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

    const rows = queries.map((item, index) => [
      (currentPage - 1) * pageSize + index + 1,
      item.query_id,
      item.student_name || '—',
      item.student_id ?? '—',
      item.query_category || '—',
      item.subject || '—',
      item.query_status || '—',
      item.reply_count ?? 0,
    ])

    exportToCSV(`srm_convocation_queries_${Date.now()}`, headers, rows)
  }, [queries, currentPage, pageSize])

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
      URL.revokeObjectURL(url)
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
    if (!e.target.files || e.target.files.length === 0) return
    const incoming = Array.from(e.target.files)
    setAttachments((prev) => {
      const existingKeys = new Set(
        prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`),
      )
      const unique = incoming.filter(
        (f) => !existingKeys.has(`${f.name}:${f.size}:${f.lastModified}`),
      )
      return [...prev, ...unique]
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeAttachment = (indexToRemove: number) => {
    const fileToRemove = attachments[indexToRemove]
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    if (fileToRemove) {
      setUploadedReplyFiles((prev) =>
        prev.filter((u) => u.originalFileName !== fileToRemove.name),
      )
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
    setNewUploadError(null)
    if (newQueryFileInputRef.current) newQueryFileInputRef.current.value = ''
  }

  const handleNewQueryFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = event.target.files ? Array.from(event.target.files) : []
    if (incoming.length === 0) return

    setNewUploadError(null)
    setNewSelectedFiles((prev) => {
      const existingKeys = new Set(
        prev.map((f) => `${f.name}:${f.size}:${f.lastModified}`),
      )
      const unique = incoming.filter(
        (f) => !existingKeys.has(`${f.name}:${f.size}:${f.lastModified}`),
      )
      return [...prev, ...unique]
    })

    if (newQueryFileInputRef.current) {
      newQueryFileInputRef.current.value = ''
    }
  }

  const handleRemoveNewQueryFile = (indexToRemove: number) => {
    const fileToRemove = newSelectedFiles[indexToRemove]
    setNewSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    if (fileToRemove) {
      setUploadedNewFiles((prev) =>
        prev.filter((u) => u.originalFileName !== fileToRemove.name),
      )
    }
    setNewUploadError(null)
  }

  const toPreviewableAttachment = (
    file: ConvocationUploadFileResponse,
    idx: number,
  ): ConvocationQueryAttachment => ({
    attachment_id: -(idx + 1),
    query_id: 0,
    attachment_type_id: null,
    upload_type_id: 0,
    original_attachment_name: file.originalFileName,
    attachment_file_type: file.fileType,
    attachment_size: file.fileSize,
    attachment_name_guid: file.fileNameGUID,
    attachment_path: file.fileUrl,
  })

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
    setNewUploadError(null)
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
            setNewUploadError(msg)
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
      setCurrentPage(1)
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

      const [commentsRes, refreshedDetailRes] = await Promise.all([
        getConvocationQueryComments({ queryid: activeQueryId }, token || undefined),
        getConvocationQueryById(activeQueryId, undefined, token || undefined).catch(() => null),
      ])

      setQueryComments(extractCommentRows(commentsRes))

      if (refreshedDetailRes) {
        const refreshedRows = extractQueryRows(refreshedDetailRes)
        if (refreshedRows.length > 0) {
          setSelectedQueryDetail(refreshedRows[0])
          setQueries((prev) =>
            prev.map((row) =>
              row.query_id === refreshedRows[0].query_id ? refreshedRows[0] : row,
            ),
          )
        }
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

  const queryFilterFields = useMemo<ModuleFilterField[]>(() => {
    const categories = Array.from(
      new Set(queries.map((q) => q.query_category).filter(Boolean) as string[]),
    )
    const statuses = Array.from(
      new Set(queries.map((q) => q.query_status).filter(Boolean) as string[]),
    )
    return [
      ...(categories.length > 0
        ? [{ label: 'Category', key: 'query_category', type: 'select' as const, options: categories }]
        : []),
      ...(statuses.length > 0
        ? [{ label: 'Status', key: 'query_status', type: 'select' as const, options: statuses }]
        : []),
    ]
  }, [queries])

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

  const currentDetail = useMemo(
    () =>
      selectedQueryDetail && String(selectedQueryDetail.query_id) === String(selectedQueryId)
        ? selectedQueryDetail
        : null,
    [selectedQueryDetail, selectedQueryId],
  )

  const currentStatusId = currentDetail?.status_id
  const currentStatusLabel = currentDetail?.query_status
  const currentDetailQueryId = currentDetail?.query_id

  useEffect(() => {
    if (!currentDetailQueryId) {
      setSelectedStatusId('')
      setSavedStatusId('')
      return
    }
    const rawId = currentStatusId != null ? String(currentStatusId) : ''
    const matchedByLabel =
      currentStatusLabel
        ? statusOptions.find(
          (opt) => opt.label.trim().toLowerCase() === currentStatusLabel.trim().toLowerCase(),
        )?.id ?? ''
        : ''
    const idExistsInOptions =
      rawId !== '' && statusOptions.some((opt) => opt.id === rawId)
    const resolvedId = idExistsInOptions ? rawId : matchedByLabel || rawId
    setSavedStatusId(resolvedId)
    setSelectedStatusId(resolvedId)
  }, [currentDetailQueryId, currentStatusId, currentStatusLabel, statusOptions])

  const handleSaveStatus = async () => {
    if (isSavingStatus || !currentDetail) return
    const nextStatusId = Number(selectedStatusId)
    if (!Number.isInteger(nextStatusId) || nextStatusId <= 0) {
      setNotification({ type: 'error', message: 'Please select a valid status.' })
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

      const updatedLabel =
        statusOptions.find((opt) => opt.id === String(nextStatusId))?.label ??
        currentDetail.query_status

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
            searchText: searchText.trim(),
            pageNo: currentPage,
            recordCount: pageSize,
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

      const persistedStatusId =
        latestRecord.status_id != null ? String(latestRecord.status_id) : String(nextStatusId)

      setSavedStatusId(persistedStatusId)
      setSelectedStatusId(persistedStatusId)
      setSelectedQueryDetail(latestRecord)

      if (refreshedListRes) {
        const listRows = extractQueryRows(refreshedListRes).map((row) =>
          row.query_id === latestRecord.query_id ? latestRecord : row,
        )
        setQueries(listRows)
        setTotalCount(
          listRows.length > 0 && Number.isFinite(Number(listRows[0].total_count))
            ? Number(listRows[0].total_count)
            : listRows.length,
        )
      } else {
        setQueries((prev) =>
          prev.map((row) =>
            row.query_id === latestRecord.query_id ? latestRecord : row,
          ),
        )
      }

      setNotification({
        type: 'success',
        message: 'Query status updated successfully.',
      })
      setTimeout(() => setNotification(null), 4000)
    } catch (err) {
      setNotification({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to update query status.',
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      setIsSavingStatus(false)
    }
  }

  const handleCancelStatusChange = () => {
    setSelectedStatusId(savedStatusId)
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
                          <label
                            htmlFor="query-status-select"
                            className="text-[12px] font-semibold text-[#334155]"
                          >
                            Status:
                          </label>
                          <select
                            id="query-status-select"
                            value={selectedStatusId}
                            disabled={isLoadingStatuses || isRefreshingDetail || isSavingStatus}
                            onChange={(e) => setSelectedStatusId(e.target.value)}
                            className="h-8 min-w-[150px] rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-[12px] font-medium text-[#0F172A] outline-none transition focus:border-[#00458F] focus:ring-2 focus:ring-[#00458F]/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
                          >
                            <option value="">
                              {isLoadingStatuses || isRefreshingDetail
                                ? 'Loading status...'
                                : statusesError
                                  ? 'Failed to load statuses'
                                  : 'Select status'}
                            </option>
                            {statusOptions.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={handleSaveStatus}
                            disabled={
                              isSavingStatus ||
                              isLoadingStatuses ||
                              isRefreshingDetail ||
                              !selectedStatusId ||
                              selectedStatusId === savedStatusId
                            }
                            className="inline-flex h-8 items-center justify-center rounded-lg bg-[#00458F] px-3.5 text-[12px] font-semibold text-white transition hover:opacity-90 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {isSavingStatus ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={handleCancelStatusChange}
                            disabled={isSavingStatus || selectedStatusId === savedStatusId}
                            className="inline-flex h-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-3.5 text-[12px] font-semibold text-[#475569] transition hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Cancel
                          </button>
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

                  <p className="text-[12px] text-[#64748B] mb-3">
                    Student:{' '}
                    <span className="text-[#334155] font-medium">
                      {currentDetail?.student_name || '—'}
                    </span>{' '}
                    · Student ID:{' '}
                    <span className="text-[#334155] font-medium">
                      {currentDetail?.student_id ?? '—'}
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
                          <span className="text-[11px] text-[#64748B]">
                            Student ID: {currentDetail?.student_id ?? '—'}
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

                      {attachments.length > 0 && (
                        <div className="mb-2 flex flex-wrap gap-2 pt-2 border-t border-[#F1F3F7]">
                          {attachments.map((file, fIdx) => (
                            <span
                              key={`${file.name}-${file.size}-${file.lastModified}`}
                              className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#F1F5F9] px-2.5 py-1 text-[11px] font-medium text-[#334155]"
                            >
                              <FileText size={12} className="text-[#2459D6]" />
                              <span className="truncate max-w-[180px]">{file.name}</span>
                              <span className="text-[10px] text-[#64748B]">({formatFileSize(file.size)})</span>
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => removeAttachment(fIdx)}
                                className="ml-1 text-[#94A3B8] hover:text-[#EF4444] disabled:opacity-50"
                              >
                                <X size={12} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F3F7] pt-3">
                        <div className="flex items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[#CCD3E1] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#334155] hover:bg-[#F8FAFC] transition">
                            <FileText size={14} className="text-[#2459D6]" />
                            Attach photo or file
                            <input
                              ref={fileInputRef}
                              type="file"
                              multiple
                              className="hidden"
                              onChange={handleFileChange}
                            />
                          </label>

                          {/* <div className="hidden sm:flex items-center gap-1 text-[11px] text-[#64748B] pl-2 border-l border-[#E2E8F0]">
                            <span>Send via:</span>
                            <select
                              value={replyChannel}
                              onChange={(e) => setReplyChannel(e.target.value as 'Email' | 'Portal')}
                              className="h-[26px] rounded-[5px] border border-[#CCD3E1] bg-white px-2 text-[11px] font-semibold text-[#334155] outline-none"
                            >
                              <option value="Email">Email</option>
                              <option value="Portal">Portal</option>
                            </select>
                          </div> */}
                        </div>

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
                  Attach photo or file (optional)
                </span>
                <span className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[8px] border border-[#D5DEE9] bg-white px-3 text-[13px] text-[#667085] transition focus-within:border-[#1769E8] focus-within:ring-2 focus-within:ring-[#1769E8]/10">
                  <FileText size={17} className="shrink-0 text-[#2459D6]" />
                  <span className="min-w-0 flex-1 truncate">
                    {newSelectedFiles.length > 0
                      ? `${newSelectedFiles.length} file${newSelectedFiles.length > 1 ? 's' : ''} selected`
                      : 'Choose photo or files'}
                  </span>
                  {isUploadingNewFiles && (
                    <Loader2 size={15} className="animate-spin text-[#2459D6] shrink-0" />
                  )}
                  <input
                    ref={newQueryFileInputRef}
                    type="file"
                    multiple
                    disabled={isUploadingNewFiles || isCreatingQuery}
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                    onChange={handleNewQueryFile}
                    className="sr-only"
                  />
                </span>
                {newUploadError && (
                  <span className="text-xs text-rose-600">{newUploadError}</span>
                )}
                {newSelectedFiles.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    {newSelectedFiles.map((file, idx) => {
                      const uploaded = uploadedNewFiles.find(
                        (u) => u.originalFileName === file.name,
                      )
                      const previewAtt = uploaded
                        ? toPreviewableAttachment(uploaded, idx)
                        : null
                      const isDownloading =
                        previewAtt !== null &&
                        downloadingAttachmentId === previewAtt.attachment_id
                      return (
                        <div
                          key={`${file.name}-${file.size}-${file.lastModified}`}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {renderAttachmentIcon(file.name)}
                            <div className="min-w-0">
                              <p className="m-0 truncate text-[12px] font-medium text-[#0F172A]">
                                {file.name}
                              </p>
                              <p className="m-0 text-[10.5px] text-[#64748B]">
                                {file.type || getFileExtension(file.name).toUpperCase() || 'FILE'} ·{' '}
                                {formatFileSize(file.size)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {previewAtt && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handlePreviewAttachment(previewAtt)}
                                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#E2E8F0] bg-white text-[#2459D6] hover:bg-[#EFF6FF] cursor-pointer"
                                  title="Preview"
                                  aria-label={`Preview ${file.name}`}
                                >
                                  <Eye size={13} />
                                </button>
                                <button
                                  type="button"
                                  disabled={isDownloading}
                                  onClick={() => handleDownloadAttachment(previewAtt)}
                                  className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9] cursor-pointer disabled:opacity-50"
                                  title="Download"
                                  aria-label={`Download ${file.name}`}
                                >
                                  {isDownloading ? (
                                    <Loader2 size={13} className="animate-spin" />
                                  ) : (
                                    <Download size={13} />
                                  )}
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              disabled={isUploadingNewFiles || isCreatingQuery}
                              onClick={() => handleRemoveNewQueryFile(idx)}
                              className="inline-flex h-6 w-6 items-center justify-center rounded text-[#94A3B8] hover:bg-slate-200 hover:text-[#EF4444] cursor-pointer disabled:opacity-50"
                              title="Remove file"
                              aria-label={`Remove ${file.name}`}
                            >
                              <X size={13} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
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
              onChange: (val) => {
                setSearchText(val)
                setCurrentPage(1)
              },
            }}
            serverPagination={{
              totalRecords: totalCount,
              page: currentPage,
              pageSize,
              onPageChange: setCurrentPage,
              onPageSizeChange: (nextSize) => {
                setPageSize(nextSize)
                setCurrentPage(1)
              },
            }}
            filterFields={queryFilterFields}
            itemLabel="queries"
            emptyMessage="No queries found."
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
