import { ProjectList } from '@/features/projects/components/ProjectList'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/projects/')({
  component: ProjectsPage,
})

function ProjectsPage() {
  return <ProjectList />
}
