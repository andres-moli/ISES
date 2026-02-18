import { z } from 'zod';

// --- Bundle DTOs ---
export const CreateBundleSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().min(1).max(1000),
});

export type CreateBundleDTO = z.infer<typeof CreateBundleSchema>;

export interface BundleResponseDTO {
  id: string;
  title: string;
  description: string;
  status: string;
  totalRecords: number;
  processedRecords: number;
  progressPercentage: number;
  filePath: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BundleProgressDTO {
  bundleId: string;
  status: string;
  totalRecords: number;
  processedRecords: number;
  progressPercentage: number;
}

// --- BundleDetail DTOs ---
export interface BundleDetailResponseDTO {
  id: string;
  bundleId: string;
  rowNumber: number;
  excelRawData: Record<string, unknown>;
  normalizedData: Record<string, unknown> | null;
  externalApiResponse: Record<string, unknown> | null;
  status: string;
  errorMessage: string | null;
  createdAt: Date;
}

// --- Queue Message DTO ---
export interface EtlRowMessageDTO {
  bundleId: string;
  detailId: string;
  rowNumber: number;
  excelRawData: Record<string, unknown>;
  attempt?: number;
}
