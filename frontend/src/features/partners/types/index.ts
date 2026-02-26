import { ApiResponse, PaginatedApiResponse } from '@/types/api'
import { BaseEntity } from '@/types/base'

export type PartnerType = 'SUPPLIER' | 'INVESTOR' | 'CONTRACTOR'
export type AccountType = 'BANK' | 'TREASURY'

/**
 * Partner Interface
 */
export interface Partner extends BaseEntity {
  name: string
  taxCode: string
  address: string
  type: PartnerType
  representativeName?: string
  representativePosition?: string
  accounts?: PartnerAccount[]
}

/**
 * Partner Account Interface
 */
export interface PartnerAccount extends BaseEntity {
  partnerId: string
  accountNumber: string
  accountHolder: string
  accountName: string
  bankName: string
  branch: string
  accountType: AccountType
}

/**
 * Create Partner Input
 */
export interface CreatePartnerInput {
  name: string
  taxCode: string
  address: string
  type: PartnerType
  representativeName?: string
  representativePosition?: string
}

/**
 * Update Partner Input
 */
export interface UpdatePartnerInput {
  name?: string
  taxCode?: string
  address?: string
  type?: PartnerType
  representativeName?: string
  representativePosition?: string
}

/**
 * Create Partner Account Input
 */
export interface CreatePartnerAccountInput {
  accountNumber: string
  accountName: string
  bankName: string
  accountType: AccountType
}

/**
 * Update Partner Account Input
 */
export interface UpdatePartnerAccountInput {
  accountNumber?: string
  accountName?: string
  bankName?: string
  type?: AccountType
}

/**
 * Partners Query Parameters
 */
export interface PartnersQueryParams {
  page?: number
  limit?: number
  search?: string
  type?: PartnerType
}

/**
 * Partners Response
 */
export type PartnerListResponse = PaginatedApiResponse<Partner>

/**
 * Single Partner Response
 */
export type PartnerResponse = ApiResponse<Partner>

/**
 * Create Partner Response
 */
export interface CreatePartnerResponse {
  success: boolean
  message: string
  data: Partner
}

/**
 * Partner Account Response
 */
export type PartnerAccountResponse = ApiResponse<PartnerAccount>

/**
 * Partner Type Display Names (Vietnamese)
 */
export const PARTNER_TYPE_LABELS: Record<PartnerType, string> = {
  SUPPLIER: 'Nhà cung cấp',
  INVESTOR: 'Chủ đầu tư',
  CONTRACTOR: 'Nhà thầu',
}

/**
 * Account Type Display Names (Vietnamese)
 */
export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  BANK: 'Ngân hàng',
  TREASURY: 'Kho bạc',
}

/**
 * Partner Type Options for Select/Filter
 */
export const PARTNER_TYPE_OPTIONS = [
  { value: 'SUPPLIER', label: 'Nhà cung cấp' },
  { value: 'INVESTOR', label: 'Chủ đầu tư' },
  { value: 'CONTRACTOR', label: 'Nhà thầu' },
] as const

/**
 * Account Type Options for Select
 */
export const ACCOUNT_TYPE_OPTIONS = [
  { value: 'BANK', label: 'Ngân hàng' },
  { value: 'TREASURY', label: 'Kho bạc' },
] as const
