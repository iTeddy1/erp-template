import { BaseResponse } from "@/common/interfaces/base.interface.js";

/**
 * Partner Info for Project Response
 */
interface PartnerInfo {
  id: string;
  name: string | null;
  taxCode: string | null;
  address: string | null;
  representativeName: string | null;
  representativePosition: string | null;
}

/**
 * Project Phase Response Interface
 */
export interface ProjectPhaseResponse extends BaseResponse {
  code: string | null;
  name: string | null;
}

/**
 * Project Statistics
 */
export interface ProjectStats {
  totalApprovedPaymentAmount: number;
}

/**
 * Project Response Interface
 */
export interface ProjectResponse extends BaseResponse {
  code: string;
  name: string;
  investorId: string | null;
  investor?: PartnerInfo | null;
  contractorId: string | null;
  contractor?: PartnerInfo | null;
  totalValue: number | null; // Transformed from Decimal to number
  startDate: Date | null;
  endDate: Date | null;
  status: string | null;
  phases?: ProjectPhaseResponse[]; // Optional nested phases (if applicable)
  stats?: ProjectStats; // Optional statistics
}
