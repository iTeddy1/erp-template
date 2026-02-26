import { ApiResponse, PaginatedApiResponse } from '@/types/api'
import { BaseEntity } from '@/types/base'

export interface User extends BaseEntity {
  name: string
  email: string
  roleId: string
  department: string
  role: Role
}

export enum Role {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  ACCOUNTANT = 'ACCOUNTANT',
  STAFF = 'STAFF',
}

export interface CreateUserInput {
  name: string
  email: string
  password: string
  role: Role
  department: string
}

export interface UpdateUserInput {
  name?: string
  email?: string
  password?: string
  role?: string
  department?: string
}

export interface UsersQueryParams {
  page?: number
  limit?: number
  search?: string
  role?: string
  department?: string
}

export const RoleLabels: Record<Role, string> = {
  [Role.ADMIN]: 'Quản trị viên',
  [Role.MANAGER]: 'Quản lý',
  [Role.ACCOUNTANT]: 'Kế toán',
  [Role.STAFF]: 'Nhân viên',
}

export type UsersResponse = PaginatedApiResponse<User>

export type CreateUserResponse = ApiResponse<User>
