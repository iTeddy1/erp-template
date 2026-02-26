import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import type { Project } from '../types'
import { ProjectStatusBadge } from './ProjectStatusBadge'

interface ProjectInfoProps {
  project: Project
}

export const ProjectInfo = ({ project }: ProjectInfoProps) => {
  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin cơ bản</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-muted-foreground">Mã dự án</span>
              <p className="font-medium">{project.code}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Trạng thái</span>
              <div className="mt-1">
                <ProjectStatusBadge status={project.status} />
              </div>
            </div>
          </div>

          <div>
            <span className="text-sm text-muted-foreground">Tên dự án</span>
            <p className="font-medium">{project.name}</p>
          </div>

          {/* Investor Information */}
          {project.investor ? (
            <>
              <div>
                <span className="text-sm text-muted-foreground">
                  Tên chủ đầu tư
                </span>
                <p className="font-medium">{project.investor.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-muted-foreground">
                    Mã số thuế
                  </span>
                  <p className="font-medium">
                    {project.investor.taxCode || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Địa chỉ</span>
                  <p className="font-medium">
                    {project.investor.address || 'N/A'}
                  </p>
                </div>
              </div>

              {(project.investor.representativeName ||
                project.investor.representativePosition) && (
                <div className="grid grid-cols-2 gap-4">
                  {project.investor.representativeName && (
                    <div>
                      <span className="text-sm text-muted-foreground">
                        Người đại diện
                      </span>
                      <p className="font-medium">
                        {project.investor.representativeName}
                      </p>
                    </div>
                  )}
                  {project.investor.representativePosition && (
                    <div>
                      <span className="text-sm text-muted-foreground">
                        Chức danh
                      </span>
                      <p className="font-medium">
                        {project.investor.representativePosition}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div>
              <span className="text-sm text-muted-foreground">Chủ đầu tư</span>
              <p className="font-medium text-muted-foreground">
                Chưa có thông tin
              </p>
            </div>
          )}

          {/* Contractor Information */}
          {project.contractor ? (
            <>
              <div>
                <span className="text-sm text-muted-foreground">
                  Đơn vị thi công
                </span>
                <p className="font-medium">{project.contractor.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm text-muted-foreground">
                    MST đơn vị thi công
                  </span>
                  <p className="font-medium">
                    {project.contractor.taxCode || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">
                    Địa chỉ đơn vị thi công
                  </span>
                  <p className="font-medium">
                    {project.contractor.address || 'N/A'}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div>
              <span className="text-sm text-muted-foreground">
                Đơn vị thi công
              </span>
              <p className="font-medium text-muted-foreground">
                Chưa có thông tin
              </p>
            </div>
          )}

          <div>
            <span className="text-sm text-muted-foreground">Tổng giá trị</span>
            <p className="text-lg font-semibold text-primary">
              {formatCurrency(project.totalValue)}
            </p>
          </div>

          {project.stats && (
            <div>
              <span className="text-sm text-muted-foreground">
                Tổng giá trị đã đề nghị thanh toán
              </span>
              <p className="text-lg font-semibold text-green-600">
                {formatCurrency(project.stats.totalApprovedPaymentAmount)}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-muted-foreground">
                Ngày bắt đầu
              </span>
              <p className="font-medium">{formatDate(project.startDate)}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">
                Ngày kết thúc
              </span>
              <p className="font-medium">{formatDate(project.endDate)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Thông tin khác</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-sm text-muted-foreground">Ngày tạo</span>
              <p className="font-medium">
                {formatDate(project.createdAt, { showTime: true })}
              </p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">
                Cập nhật lần cuối
              </span>
              <p className="font-medium">
                {formatDate(project.updatedAt, { showTime: true })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
