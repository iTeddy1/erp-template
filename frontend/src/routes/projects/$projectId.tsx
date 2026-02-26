import { Spinner } from '@/components/common/Spinner'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useProject } from '@/features/projects/api/get-projects'
import { ProjectDocsTab } from '@/features/projects/components/docs/ProjectDocsTab'
import { ProjectFormDialog } from '@/features/projects/components/ProjectFormDialog'
import { ProjectInfo } from '@/features/projects/components/ProjectInfo'
import { ProjectPhases } from '@/features/projects/components/ProjectPhases'
import { IconArrowLeft, IconEdit } from '@tabler/icons-react'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/projects/$projectId')({
  component: ProjectDetailPage,
})

function ProjectDetailPage() {
  const { projectId } = Route.useParams()
  const navigate = Route.useNavigate()
  const [isEditOpen, setIsEditOpen] = useState(false)

  const { data, isLoading } = useProject(projectId, true, true)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Spinner />
      </div>
    )
  }

  if (!data?.data) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-muted-foreground mb-4">Không tìm thấy dự án</p>
        <Button onClick={() => navigate({ to: '/projects' })}>
          Quay lại danh sách
        </Button>
      </div>
    )
  }

  const project = data.data

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate({ to: '/projects' })}
            >
              <IconArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <p className="text-muted-foreground">Mã dự án: {project.code}</p>
            </div>
          </div>
          <Button onClick={() => setIsEditOpen(true)}>
            <IconEdit className="mr-2 h-4 w-4" />
            Chỉnh sửa
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList>
            <TabsTrigger value="info">Thông tin chung</TabsTrigger>
            <TabsTrigger value="phases">Giai đoạn & Tài liệu</TabsTrigger>
            <TabsTrigger value="docs">Hồ sơ pháp lý</TabsTrigger>
          </TabsList>
          <TabsContent value="info" className="mt-6">
            <ProjectInfo project={project} />
          </TabsContent>
          <TabsContent value="phases" className="mt-6">
            <ProjectPhases
              projectId={project.id}
              phases={project.phases || []}
            />
          </TabsContent>
          <TabsContent value="docs" className="mt-6">
            <ProjectDocsTab projectId={project.id} projectName={project.name} />
          </TabsContent>
        </Tabs>
      </div>

      <ProjectFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        project={project}
      />
    </>
  )
}
