/**
 * Query Keys Factory for Users
 * Centralized key management for React Query cache
 *
 * Pattern:
 * - all: Base key for all user queries
 * - lists: All list queries
 * - list(filters): Specific list with filters
 * - details: All detail queries
 * - detail(id): Specific user detail
 */

import type { UsersQueryParams } from '../types'

export const userKeys = {
  // Base keys
  all: ['users'] as const,

  // List queries
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UsersQueryParams) => [...userKeys.lists(), params] as const,

  // Detail queries
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
}
