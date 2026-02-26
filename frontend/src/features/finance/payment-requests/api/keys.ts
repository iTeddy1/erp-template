import type { PaymentRequestsQueryParams } from '../../types'

/**
 * Payment Request Query Keys Factory
 * Centralized cache key management for payment requests
 */
export const paymentRequestKeys = {
  all: ['payment-requests'] as const,
  lists: () => [...paymentRequestKeys.all, 'list'] as const,
  list: (params: PaymentRequestsQueryParams) =>
    [...paymentRequestKeys.lists(), params] as const,
  details: () => [...paymentRequestKeys.all, 'detail'] as const,
  detail: (id: string) => [...paymentRequestKeys.details(), id] as const,
}
