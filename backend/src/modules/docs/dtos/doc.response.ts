/**
 * Document Response Types
 */

export interface StandardDocResponse {
  id: string;
  phaseLabel: string | null;
  content: string;
  isPhaseHeader: boolean;
  excelRow: number;
  templateUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDocResponse {
  id: string;
  projectId: string;
  standardDocId: string;
  docNumber: string | null;
  signedDate: Date | null;
  signer: string | null;
  generatedDocUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  standardDoc?: StandardDocResponse;
}

export interface ProjectDocTreeItem extends ProjectDocResponse {
  standardDoc: StandardDocResponse;
}

export interface ExportExcelResult {
  filename: string;
  buffer: Buffer;
}
