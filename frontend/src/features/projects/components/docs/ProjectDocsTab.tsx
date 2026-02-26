import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  IconDownload,
  IconFileText,
  IconLoader2,
  IconPlus,
  IconRefresh,
} from '@tabler/icons-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'

import { useProjectDocs } from '@/features/docs/api/get-docs'
import {
  useBulkDeleteProjectDocs,
  useCreateProjectDoc,
  useDeleteProjectDoc,
  useExportExcel,
  useGenerateDocument,
  useInitProjectDocs,
  useReorderProjectDocs,
  useUpdateProjectDoc,
  useUploadTemplate,
} from '@/features/docs/api/mutations'
import { BulkActionToolbar } from '@/features/docs/components/BulkActionToolbar'
import { DocumentTable } from '@/features/docs/components/DocumentTable'

interface ProjectDocsTabProps {
  projectId: string
  projectName?: string
}

export function ProjectDocsTab({
  projectId,
  projectName,
}: ProjectDocsTabProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const {
    data: response,
    isLoading,
    error,
    refetch,
  } = useProjectDocs(projectId)
  const docs = response?.data || []

  // Mutations
  const initDocs = useInitProjectDocs()
  const updateDoc = useUpdateProjectDoc()
  const generateDoc = useGenerateDocument()
  const exportExcel = useExportExcel()
  const createDoc = useCreateProjectDoc()
  const deleteDoc = useDeleteProjectDoc()
  const reorderDocs = useReorderProjectDocs()
  const uploadTemplate = useUploadTemplate()
  const bulkDeleteDocs = useBulkDeleteProjectDocs()

  // Initialize docs handler
  const handleInitDocs = async () => {
    await initDocs.mutateAsync(projectId)
    refetch()
  }

  // Update doc metadata handler
  const handleUpdateDoc = useCallback(
    async (docId: string, field: string, value: string | null | boolean) => {
      try {
        await updateDoc.mutateAsync({
          projectId,
          docId,
          data: { [field]: value },
        })
      } catch (error: any) {
        toast.error(error?.message || 'Lỗi khi cập nhật')
      }
    },
    [projectId, updateDoc],
  )

  // Generate document handler
  const handleGenerate = async (docId: string) => {
    try {
      await generateDoc.mutateAsync({ projectId, docId })
      toast.success('Đã tạo tài liệu thành công')
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi tạo tài liệu')
    }
  }

  // Export Excel handler
  const handleExportExcel = async () => {
    try {
      await exportExcel.mutateAsync(projectId)
      toast.success('Đã xuất file Excel')
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi xuất Excel')
    }
  }

  // Add new row handler
  const handleAddRow = async () => {
    try {
      await createDoc.mutateAsync({ projectId })
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi thêm dòng')
    }
  }

  // Delete row handler
  const handleDelete = async (docId: string) => {
    try {
      await deleteDoc.mutateAsync({ projectId, docId })
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi xóa dòng')
    }
  }

  // Reorder handler
  const handleReorder = async (
    items: Array<{ id: string; sortOrder: number }>,
  ) => {
    try {
      await reorderDocs.mutateAsync({ projectId, data: { items } })
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi sắp xếp')
    }
  }

  // Upload template handler
  const handleUploadTemplate = async (docId: string, file: File) => {
    try {
      await uploadTemplate.mutateAsync({ projectId, docId, file })
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi upload template')
    }
  }

  // Bulk delete handler
  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return

    try {
      await bulkDeleteDocs.mutateAsync({
        projectId,
        data: { docIds: Array.from(selectedIds) },
      })
      setSelectedIds(new Set())
    } catch (error: any) {
      toast.error(error?.message || 'Lỗi khi xóa tài liệu')
    }
  }

  // Clear selection handler
  const handleClearSelection = () => {
    setSelectedIds(new Set())
  }

  // Loading state
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-64" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(10)].map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Error state
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconFileText className="h-5 w-5" />
            Hồ sơ pháp lý & Nghiệm thu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-destructive mb-4">
              {error?.message || 'Không thể tải dữ liệu'}
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              <IconRefresh className="h-4 w-4 mr-2" />
              Thử lại
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Empty state - need to initialize
  if (docs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IconFileText className="h-5 w-5" />
            Hồ sơ pháp lý & Nghiệm thu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <IconFileText className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">
              Chưa khởi tạo bộ hồ sơ
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Dự án này chưa có cấu trúc hồ sơ. Nhấn nút bên dưới để khởi tạo bộ
              hồ sơ chuẩn theo quy định xây dựng.
            </p>
            <Button
              onClick={handleInitDocs}
              disabled={initDocs.isPending}
              size="lg"
            >
              {initDocs.isPending ? (
                <IconLoader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <IconPlus className="h-4 w-4 mr-2" />
              )}
              Khởi tạo bộ hồ sơ chuẩn
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Data state - render document table
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="flex items-center gap-2">
          <IconFileText className="h-5 w-5" />
          Hồ sơ pháp lý & Nghiệm thu
          {projectName && (
            <span className="text-muted-foreground font-normal">
              - {projectName}
            </span>
          )}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddRow}
            disabled={createDoc.isPending}
          >
            {createDoc.isPending ? (
              <IconLoader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <IconPlus className="h-4 w-4 mr-2" />
            )}
            Thêm dòng
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <IconRefresh className="h-4 w-4 mr-2" />
            Làm mới
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            disabled={exportExcel.isPending}
          >
            {exportExcel.isPending ? (
              <IconLoader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <IconDownload className="h-4 w-4 mr-2" />
            )}
            Xuất Excel Tổng hợp
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <BulkActionToolbar
          selectedCount={selectedIds.size}
          onDelete={handleBulkDelete}
          onClear={handleClearSelection}
          isDeleting={bulkDeleteDocs.isPending}
        />
        <DocumentTable
          data={docs}
          onUpdate={handleUpdateDoc}
          onGenerate={handleGenerate}
          generatingDocId={
            generateDoc.isPending ? generateDoc.variables?.docId : undefined
          }
          onReorder={handleReorder}
          onDelete={handleDelete}
          onUploadTemplate={handleUploadTemplate}
          deletingDocId={
            deleteDoc.isPending ? deleteDoc.variables?.docId : undefined
          }
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
        />
      </CardContent>
    </Card>
  )
}

export default ProjectDocsTab
