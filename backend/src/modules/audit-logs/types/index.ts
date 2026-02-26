export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
  ipAddress?: string;
  timestamp: string;
}

export interface AuditLogsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  userId?: string;
  entity?: string;
  entityId?: string;
  action?: string;
}
