import { PartnerList } from '@/features/partners/components/PartnerList'
import { createFileRoute } from '@tanstack/react-router'

/**
 * Partners route
 * Path: /partners
 * Protected: Yes (via RootLayout)
 */
export const Route = createFileRoute('/partners/')({
  component: PartnerList,
})
