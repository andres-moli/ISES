import { IBaseRepository } from '../../shared/base/IBaseRepository';
import { BundleDetail, BundleDetailStatus } from '../entities/BundleDetail';

export interface IBundleDetailRepository extends IBaseRepository<BundleDetail> {
  findByBundleId(
    bundleId: string,
    page?: number,
    limit?: number,
    filters?: { status?: BundleDetailStatus; search?: string }
  ): Promise<BundleDetail[]>;
  countByBundleId(bundleId: string): Promise<number>;
  countByBundleIdAndStatus(bundleId: string, status: BundleDetailStatus): Promise<number>;
  saveBatch(details: BundleDetail[]): Promise<void>;
  updateProcessed(
    id: string,
    normalizedData: Record<string, unknown>,
    externalApiResponse?: Record<string, unknown> | null
  ): Promise<void>;
  updateFailed(id: string, errorMessage: string): Promise<void>;
}
