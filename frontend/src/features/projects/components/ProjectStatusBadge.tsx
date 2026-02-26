import { Badge } from '@/components/ui/badge'
import {
  PROJECT_STATUS_COLORS,
  PROJECT_STATUS_LABELS,
  ProjectStatus,
} from '../types'

interface ProjectStatusBadgeProps {
  status: ProjectStatus
  className?: string
}

export const ProjectStatusBadge = ({
  status,
  className,
}: ProjectStatusBadgeProps) => {
  return (
    <Badge variant={PROJECT_STATUS_COLORS[status]} className={className}>
      {PROJECT_STATUS_LABELS[status]}
    </Badge>
  )
}
