import {
  IconArrowBackUp,
  IconBriefcase,
  IconCash,
  IconDashboard,
  IconHistory,
  IconInnerShadowTop,
  IconReceipt,
  IconSettings,
  IconUserPlus,
  IconUsers,
} from '@tabler/icons-react'
import * as React from 'react'

import { NavMain } from '@/components/nav-main'
import { NavSecondary } from '@/components/nav-secondary'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { RBAC, UserRoleType } from '@/config/permissions'
import { usePermission } from '@/hooks/use-permission'
import { Link } from '@tanstack/react-router'

// Navigation item type with role support
export interface NavItem {
  title: string
  url: string
  icon?: React.ComponentType<{ className?: string }>
  items?: NavItem[]
  roles?: readonly UserRoleType[]
}

const data: { navMain: NavItem[]; navSecondary: NavItem[] } = {
  navMain: [
    {
      title: 'Bảng điều khiển',
      url: '/',
      icon: IconDashboard,
      roles: RBAC.DASHBOARD.VIEW,
    },
    {
      title: 'Người dùng',
      url: '/users',
      icon: IconUsers,
      roles: RBAC.SYSTEM.VIEW_USERS,
    },
    {
      title: 'Nhà cung cấp/Chủ đầu tư/Nhà thầu',
      url: '/partners',
      icon: IconUserPlus,
      roles: RBAC.PARTNER.VIEW,
    },
    {
      title: 'Dự án',
      url: '/projects',
      icon: IconBriefcase,
      roles: RBAC.PROJECT.VIEW,
    },
    {
      title: 'Tài chính',
      url: '#',
      icon: IconCash,
      items: [
        {
          title: 'Hóa đơn',
          url: '/finance/invoices',
          icon: IconReceipt,
          roles: RBAC.FINANCE.VIEW,
        },
        {
          title: 'Yêu cầu thanh toán',
          url: '/finance/payment-requests',
          icon: IconCash,
          roles: RBAC.FINANCE.VIEW,
        },
      ],
      roles: RBAC.FINANCE.VIEW,
    },
    {
      title: 'Nhật ký hoạt động',
      url: '/system/audit-logs',
      icon: IconHistory,
      roles: RBAC.AUDIT.VIEW,
    },
    {
      title: 'Hồ sơ pháp lý',
      url: '/documents',
      icon: IconReceipt,
      roles: RBAC.DOCS.VIEW,
    },
  ],
  navSecondary: [
    {
      title: 'Cài đặt',
      url: '/setting',
      icon: IconSettings,
      roles: RBAC.SETTINGS.VIEW,
    },
    {
      title: 'Sao lưu',
      url: '/backup',
      icon: IconArrowBackUp,
      roles: RBAC.SETTINGS.BACKUP,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { hasPermission } = usePermission()

  // Filter navigation items based on user's role
  const filteredNavMain = React.useMemo(() => {
    return data.navMain
      .filter((item) => !item.roles || hasPermission(item.roles))
      .map((item) => ({
        ...item,
        // Also filter sub-items
        items: item.items?.filter(
          (subItem) => !subItem.roles || hasPermission(subItem.roles),
        ),
      }))
  }, [hasPermission])

  const filteredNavSecondary = React.useMemo(() => {
    return data.navSecondary.filter(
      (item) => !item.roles || hasPermission(item.roles),
    )
  }, [hasPermission])

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <Link to={'/'}>
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">
                  Hệ thống quản lí
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />
        <NavSecondary items={filteredNavSecondary} className="mt-auto" />
      </SidebarContent>
    </Sidebar>
  )
}
