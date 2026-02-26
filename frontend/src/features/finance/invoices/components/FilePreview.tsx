import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { IconFile, IconRefresh } from '@tabler/icons-react'
import { useState } from 'react'

interface FilePreviewProps {
  url: string
}

export const FilePreview = ({ url }: FilePreviewProps) => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  // Determine file type from URL
  const getFileType = (url: string): 'pdf' | 'image' | 'other' => {
    const lowercaseUrl = url.toLowerCase()
    if (lowercaseUrl.endsWith('.pdf')) return 'pdf'
    if (lowercaseUrl.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)(\?.*)?$/i)) {
      return 'image'
    }
    return 'other'
  }

  const fileType = getFileType(url)

  const handleLoad = () => {
    setLoading(false)
    setError(false)
  }

  const handleError = () => {
    setLoading(false)
    setError(true)
  }

  const handleRetry = () => {
    setLoading(true)
    setError(false)
    setRetryKey((prev) => prev + 1)
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg">
        <IconFile className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-sm text-muted-foreground mb-4">
          Không thể tải file preview
        </p>
        <Button variant="outline" size="sm" onClick={handleRetry}>
          <IconRefresh className="mr-2 h-4 w-4" />
          Thử lại
        </Button>
      </div>
    )
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-2">
        <Skeleton className="w-full aspect-[3/4] rounded-lg" />
        <p className="text-xs text-muted-foreground text-center">
          Đang tải preview...
        </p>
      </div>
    )
  }

  // Render based on file type
  return (
    <div className="space-y-2">
      {fileType === 'pdf' && (
        <div className="w-full aspect-[3/4] rounded-lg overflow-hidden border">
          <iframe
            key={retryKey}
            src={url}
            className="w-full h-full"
            title="PDF Preview"
            onLoad={handleLoad}
            onError={handleError}
          />
        </div>
      )}

      {fileType === 'image' && (
        <div className="w-full rounded-lg overflow-hidden border bg-muted/50">
          <img
            key={retryKey}
            src={url}
            alt="Invoice attachment"
            className="w-full h-auto object-contain max-h-[600px]"
            onLoad={handleLoad}
            onError={handleError}
          />
        </div>
      )}

      {fileType === 'other' && (
        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg">
          <IconFile className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground mb-2">
            Không hỗ trợ xem trước loại file này
          </p>
          <Button variant="outline" size="sm" asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              Mở file
            </a>
          </Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center">
        {fileType === 'pdf' && 'PDF Document'}
        {fileType === 'image' && 'Image File'}
        {fileType === 'other' && 'File Attachment'}
      </p>
    </div>
  )
}
