/**
 * Query Keys Factory for Projects
 * Centralized key management for React Query cache
 */

import type { DocumentsQueryParams, ProjectsQueryParams } from '../types'

export const projectKeys = {
  // Base keys
  all: ['projects'] as const,

  // List queries
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: ProjectsQueryParams) =>
    [...projectKeys.lists(), params] as const,

  // Detail queries
  details: () => [...projectKeys.all, 'detail'] as const,
  detail: (id: string) => [...projectKeys.details(), id] as const,

  // Documents
  documents: (projectId: string) =>
    [...projectKeys.detail(projectId), 'documents'] as const,
  documentsList: (projectId: string, params: DocumentsQueryParams) =>
    [...projectKeys.documents(projectId), params] as const,
}
