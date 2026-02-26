/**
 * Document Management Types
 * Phase 6: Document Management System (Fully Flexible)
 */

import type { ApiResponse } from '@/types/api'
import type { BaseEntity } from '@/types/base'

/**
 * ============================================================================
 * ENTITIES
 * ============================================================================
 */

/**
 * Standard Document Entity (Master Data - Read-only tree structure)
 */
export interface StandardDoc extends BaseEntity {
  phaseLabel: string | null
  content: string
  isPhaseHeader: boolean
  excelRow: number
  displayOrder: string | null // STT display value (e.g., "I", "1", "1.1")
  templateUrl: string | null
}

/**
 * Project Document Entity (Flexible - CRUD enabled)
 */
export interface ProjectDoc extends BaseEntity {
  projectId: string
  standardDocId: string | null // Optional - allows custom rows
  docNumber: string | null
  signedDate: string | null
  signer: string | null
  generatedDocUrl: string | null

  // Flexible fields (copied from StandardDoc or custom)
  sortOrder: number
  content: string | null
  displayOrder: string | null
  isPhaseHeader: boolean
  phaseLabel: string | null
  templateUrl: string | null // Custom template per row

  standardDoc?: StandardDoc | null
}

/**
 * Project Doc with Standard Doc (Tree Item)
 */
export interface ProjectDocTreeItem extends ProjectDoc {
  standardDoc: StandardDoc | null
}

/**
 * ============================================================================
 * INPUT TYPES
 * ============================================================================
 */

/**
 * Update Project Doc Input (supports all flexible fields)
 */
export interface UpdateProjectDocInput {
  docNumber?: string | null
  signedDate?: string | null
  signer?: string | null
  content?: string | null
  displayOrder?: string | null
  isPhaseHeader?: boolean
  phaseLabel?: string | null
}

/**
 * Create Project Doc Input (for new custom rows)
 */
export interface CreateProjectDocInput {
  content?: string
  displayOrder?: string
  isPhaseHeader?: boolean
  phaseLabel?: string
  sortOrder?: number
}

/**
 * Reorder Project Docs Input
 */
export interface ReorderProjectDocsInput {
  items: Array<{ id: string; sortOrder: number }>
}

/**
 * Bulk Delete Project Docs Input
 */
export interface BulkDeleteProjectDocsInput {
  docIds: string[]
}

/**
 * Generate Document Input
 */
export interface GenerateDocInput {
  variables?: Record<string, string>
}

/**
 * ============================================================================
 * RESPONSE TYPES
 * ============================================================================
 */

export type StandardDocsResponse = ApiResponse<StandardDoc[]>
export type StandardDocResponse = ApiResponse<StandardDoc>

export type ProjectDocsResponse = ApiResponse<ProjectDocTreeItem[]>
export type ProjectDocResponse = ApiResponse<ProjectDocTreeItem>

export interface InitDocsResult {
  created: number
  skipped: number
}
export type InitDocsResponse = ApiResponse<InitDocsResult>

export interface GenerateDocResult {
  generatedDocUrl: string
}
export type GenerateDocResponse = ApiResponse<GenerateDocResult>

export interface UploadFileResult {
  uploadedFileUrl: string
}
export type UploadFileResponse = ApiResponse<UploadFileResult>

export interface UploadTemplateResult {
  templateUrl: string
}
export type UploadTemplateResponse = ApiResponse<UploadTemplateResult>

export interface ReorderDocsResult {
  success: boolean
  reordered: number
}
export type ReorderDocsResponse = ApiResponse<ReorderDocsResult>

export interface BulkDeleteDocsResult {
  deleted: number
}
export type BulkDeleteDocsResponse = ApiResponse<BulkDeleteDocsResult>
