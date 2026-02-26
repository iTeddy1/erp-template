/**
 * Query Keys Factory for Authentication
 * Centralized key management for React Query cache
 */

export const authKeys = {
  // Base keys
  all: ['auth'] as const,

  // Current user
  me: () => [...authKeys.all, 'me'] as const,
}
