import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { selectCurrentUser } from '@/store/slices/authSlice'
import {
  Activity,
  Building2,
  DollarSign,
  FileText,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useSelector } from 'react-redux'

/**
 * Dashboard Stats Card Component
 */
function StatCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
}: {
  title: string
  value: string | number
  description: string
  icon: any
  trend?: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">{description}</p>
        {trend && (
          <div className="flex items-center pt-1">
            <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
            <span className="text-xs text-green-500">{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Home Page - Dashboard
 * Shows overview statistics and quick actions
 */
export default function HomePage() {
  const currentUser = useSelector(selectCurrentUser)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Trang chủ</h1>
        <p className="text-muted-foreground">
          Chào mừng {currentUser?.name} trở lại! Đây là tổng quan hệ thống quản
          lý xây dựng TVE.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Tổng công trình"
          value="24"
          description="Đang hoạt động"
          icon={Building2}
          trend="+12% so với tháng trước"
        />
        <StatCard
          title="Người dùng"
          value="156"
          description="Tài khoản hoạt động"
          icon={Users}
          trend="+8 người dùng mới"
        />
        <StatCard
          title="Hợp đồng"
          value="89"
          description="Đang thực hiện"
          icon={FileText}
        />
        <StatCard
          title="Doanh thu tháng"
          value="2.4 tỷ"
          description="VNĐ"
          icon={DollarSign}
          trend="+18% so với tháng trước"
        />
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Quick Actions Card */}
        <Card>
          <CardHeader>
            <CardTitle>Thao tác nhanh</CardTitle>
            <CardDescription>Các chức năng thường dùng</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <a
              href="/projects"
              className="flex items-center space-x-2 rounded-lg border p-3 transition-colors hover:bg-accent"
            >
              <Building2 className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Quản lý công trình</div>
                <div className="text-sm text-muted-foreground">
                  Xem và cập nhật thông tin công trình
                </div>
              </div>
            </a>
            <a
              href="/users"
              className="flex items-center space-x-2 rounded-lg border p-3 transition-colors hover:bg-accent"
            >
              <Users className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Quản lý người dùng</div>
                <div className="text-sm text-muted-foreground">
                  Thêm hoặc chỉnh sửa người dùng
                </div>
              </div>
            </a>
            <a
              href="/payments"
              className="flex items-center space-x-2 rounded-lg border p-3 transition-colors hover:bg-accent"
            >
              <DollarSign className="h-5 w-5 text-primary" />
              <div>
                <div className="font-medium">Thanh toán</div>
                <div className="text-sm text-muted-foreground">
                  Quản lý thanh toán và phê duyệt
                </div>
              </div>
            </a>
          </CardContent>
        </Card>

        {/* Recent Activity Card */}
        <Card>
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
            <CardDescription>Cập nhật mới nhất trong hệ thống</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Activity className="h-5 w-5 text-blue-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Công trình Vinhomes Grand Park đã cập nhật tiến độ
                  </p>
                  <p className="text-xs text-muted-foreground">2 giờ trước</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Activity className="h-5 w-5 text-green-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Thanh toán #1234 đã được phê duyệt
                  </p>
                  <p className="text-xs text-muted-foreground">5 giờ trước</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Activity className="h-5 w-5 text-orange-500 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Người dùng mới Nguyễn Văn A đã được thêm
                  </p>
                  <p className="text-xs text-muted-foreground">1 ngày trước</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

/**
 * Export for route
 */
export { HomePage as Dashboard }
