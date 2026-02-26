/**
 * Query Keys Factory for Partners
 * Centralized key management for React Query cache
 *
 * Pattern:
 * - all: Base key for all partner queries
 * - lists: All list queries
 * - list(filters): Specific list with filters
 * - details: All detail queries
 * - detail(id): Specific partner detail
 * - accounts(partnerId): Partner accounts
 */

import type { PartnersQueryParams } from '../types'

export const partnerKeys = {
  // Base keys
  all: ['partners'] as const,

  // List queries
  lists: () => [...partnerKeys.all, 'list'] as const,
  list: (params: PartnersQueryParams) =>
    [...partnerKeys.lists(), params] as const,

  // Detail queries
  details: () => [...partnerKeys.all, 'detail'] as const,
  detail: (id: string) => [...partnerKeys.details(), id] as const,

  // Partner accounts
  accounts: (partnerId: string) =>
    [...partnerKeys.detail(partnerId), 'accounts'] as const,
}
