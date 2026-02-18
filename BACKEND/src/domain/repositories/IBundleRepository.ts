import { IBaseRepository } from '../../shared/base/IBaseRepository';
import { Bundle, BundleStatus } from '../entities/Bundle';

export interface IBundleRepository extends IBaseRepository<Bundle> {
  findByStatus(status: BundleStatus): Promise<Bundle[]>;
  updateProgress(id: string, processedRecords: number, progressPercentage: number): Promise<void>;
  updateStatus(id: string, status: BundleStatus): Promise<void>;
  updateTotalRecords(id: string, totalRecords: number): Promise<void>;
}
