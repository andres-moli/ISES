// ─── Bundle ────────────────────────────────────────────────────────────────

export type BundleStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface Bundle {
  id: string;
  title: string;
  description: string;
  status: BundleStatus;
  totalRecords: number;
  processedRecords: number;
  progressPercentage: number;
  filePath: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Bundle Detail ──────────────────────────────────────────────────────────

export type BundleDetailStatus = 'PENDING' | 'PROCESSED' | 'FAILED';

export interface BundleDetail {
  id: string;
  bundleId: string;
  rowNumber: number;
  excelRawData: Record<string, unknown>;
  normalizedData: Record<string, unknown> | null;
  externalApiResponse: Record<string, unknown> | null;
  status: BundleDetailStatus;
  errorMessage: string | null;
  createdAt: string;
  updatedAt?: string;
}

// ─── API Response shapes ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BundleProgress {
  bundleId: string;
  status: BundleStatus;
  totalRecords: number;
  processedRecords: number;
  progressPercentage: number;
}

// ─── WebSocket events ───────────────────────────────────────────────────────

export interface WsProgressEvent {
  bundleId: string;
  status: BundleStatus;
  totalRecords: number;
  processedRecords: number;
  progressPercentage: number;
}

// ─── UI Helpers ─────────────────────────────────────────────────────────────

export interface PaginationState {
  page: number;
  limit: number;
}
