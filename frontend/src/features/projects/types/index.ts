/**
 * Project Types & Interfaces
 * Project Management Module
 */

import type { ApiResponse, PaginatedApiResponse } from '@/types/api'
import type { BaseEntity } from '@/types/base'

/**
 * ============================================================================
 * ENUMS & TYPES
 * ============================================================================
 */

/**
 * Project Status Enum
 */
export type ProjectStatus =
  | 'PREPARATION'
  | 'CONSTRUCTION'
  | 'COMPLETED'
  | 'WARRANTY'

/**
 * Document Status Enum
 */
export type DocumentStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

/**
 * ============================================================================
 * ENTITIES
 * ============================================================================
 */

/**
 * Partner Info for Project
 */
export interface ProjectPartnerInfo {
  id: string
  name: string
  taxCode: string
  address: string
  representativeName?: string
  representativePosition?: string
}

/**
 * Project Statistics
 */
export interface ProjectStats {
  totalApprovedPaymentAmount: number
}

/**
 * Project Entity
 */
export interface Project extends BaseEntity {
  code: string
  name: string
  investorId?: string
  investor?: ProjectPartnerInfo
  contractorId?: string
  contractor?: ProjectPartnerInfo
  totalValue: number
  startDate: string
  endDate: string
  status: ProjectStatus
  description?: string
  phases?: ProjectPhase[]
  documents?: ProjectDocument[]
  stats?: ProjectStats
}

/**
 * Project Phase Entity
 */
export interface ProjectPhase extends BaseEntity {
  code: string
  name: string
  projectId: string
  documents?: ProjectDocument[]
}

/**
 * Project Document Entity
 */
export interface ProjectDocument extends BaseEntity {
  name: string
  filePath: string
  fileUrl?: string
  description?: string
  status: DocumentStatus
  phaseId: string
  projectId: string
  phase?: ProjectPhase
}

/**
 * Phase Document File Type
 */
export type PhaseDocFileType = 'PDF' | 'IMAGE' | 'WORD' | 'OTHER'

/**
 * Phase Document Entity (with file upload support)
 */
export interface PhaseDoc extends BaseEntity {
  projectId: string
  phaseId: string
  name: string
  filePath: string
  fileType: PhaseDocFileType
  description?: string
  status: string
  createdBy?: string
  phase?: ProjectPhase
}

/**
 * ============================================================================
 * INPUT TYPES
 * ============================================================================
 */

/**
 * Create Project Input
 */
export interface CreateProjectInput {
  code: string
  name: string
  investorId?: string
  contractorId?: string
  totalValue: number
  startDate: string
  endDate: string
  status?: ProjectStatus
  description?: string
}

/**
 * Update Project Input
 */
export interface UpdateProjectInput {
  code?: string
  name?: string
  investorId?: string
  contractorId?: string | null
  totalValue?: number
  startDate?: string
  endDate?: string
  status?: ProjectStatus
  description?: string
}

/**
 * Create Document Input
 */
export interface CreateDocumentInput {
  phaseId: string
  name: string
  filePath: string
  fileUrl?: string
  description?: string
  status?: DocumentStatus
}

/**
 * Update Document Input
 */
export interface UpdateDocumentInput {
  phaseId?: string
  name?: string
  filePath?: string
  fileUrl?: string
  description?: string
  status?: DocumentStatus
}

/**
 * ============================================================================
 * QUERY PARAMS
 * ============================================================================
 */

/**
 * Projects Query Parameters
 */
export interface ProjectsQueryParams {
  page?: number
  limit?: number
  search?: string
  status?: ProjectStatus
}

/**
 * Documents Query Parameters
 */
export interface DocumentsQueryParams {
  page?: number
  limit?: number
  phaseId?: string
  status?: DocumentStatus
}

/**
 * ============================================================================
 * API RESPONSES
 * ============================================================================
 */

/**
 * Projects List Response
 */
export type ProjectsResponse = PaginatedApiResponse<Project>

/**
 * Single Project Response
 */
export type ProjectResponse = ApiResponse<Project>

/**
 * Documents List Response
 */
export type DocumentsResponse = PaginatedApiResponse<ProjectDocument>

/**
 * Single Document Response
 */
export type DocumentResponse = ApiResponse<ProjectDocument>

/**
 * Phase Docs List Response
 */
export type PhaseDocsResponse = ApiResponse<PhaseDoc[]>

/**
 * Single Phase Doc Response
 */
export type PhaseDocResponse = ApiResponse<PhaseDoc>

/**
 * ============================================================================
 * DISPLAY LABELS (Vietnamese)
 * ============================================================================
 */

/**
 * Project Status Display Names
 */
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  PREPARATION: 'Chuẩn bị',
  CONSTRUCTION: 'Đang thi công',
  COMPLETED: 'Hoàn thành',
  WARRANTY: 'Bảo hành',
}

/**
 * Document Status Display Names
 */
export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
}

/**
 * Project Status Options for Select/Filter
 */
export const PROJECT_STATUS_OPTIONS = [
  { value: 'PREPARATION', label: 'Chuẩn bị' },
  { value: 'CONSTRUCTION', label: 'Đang thi công' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'WARRANTY', label: 'Bảo hành' },
] as const

/**
 * Document Status Options for Select
 */
export const DOCUMENT_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã duyệt' },
  { value: 'REJECTED', label: 'Từ chối' },
] as const

/**
 * Project Status Colors for Badge
 */
export const PROJECT_STATUS_COLORS: Record<
  ProjectStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  PREPARATION: 'secondary',
  CONSTRUCTION: 'default',
  COMPLETED: 'outline',
  WARRANTY: 'secondary',
}
