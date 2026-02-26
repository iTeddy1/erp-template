/**
 * Query Keys Factory for Documents
 * Centralized key management for React Query cache
 */

export const docKeys = {
  // Base keys
  all: ['docs'] as const,

  // Standard Docs (Master Data)
  standardDocs: () => [...docKeys.all, 'standard'] as const,
  standardDocDetail: (id: string) => [...docKeys.standardDocs(), id] as const,

  // Project Docs
  projectDocs: (projectId: string) =>
    [...docKeys.all, 'project', projectId] as const,
  projectDocDetail: (projectId: string, docId: string) =>
    [...docKeys.projectDocs(projectId), docId] as const,
}
