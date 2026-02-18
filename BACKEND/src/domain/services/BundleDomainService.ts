import { Bundle, BundleStatus } from '../entities/Bundle';
import { IBundleRepository } from '../repositories/IBundleRepository';
import { IBundleDetailRepository } from '../repositories/IBundleDetailRepository';
import { NotFoundError, ValidationError } from '../../shared/errors/AppError';

export class BundleDomainService {
  constructor(
    private readonly bundleRepository: IBundleRepository,
    private readonly bundleDetailRepository: IBundleDetailRepository
  ) {}

  async initializeProcessing(bundleId: string, totalRecords: number): Promise<Bundle> {
    const bundle = await this.bundleRepository.findById(bundleId);
    if (!bundle) throw new NotFoundError(`Bundle ${bundleId} not found`);

    if (bundle.status !== BundleStatus.PENDING) {
      throw new ValidationError(
        `Bundle ${bundleId} cannot be processed - current status: ${bundle.status}`
      );
    }

    bundle.startProcessing(totalRecords);
    return this.bundleRepository.save(bundle);
  }

  async recordProgress(bundleId: string): Promise<Bundle> {
    const bundle = await this.bundleRepository.findById(bundleId);
    if (!bundle) throw new NotFoundError(`Bundle ${bundleId} not found`);

    const processedCount = await this.bundleDetailRepository.countByBundleIdAndStatus(
      bundleId,
      'PROCESSED' as never
    );

    await this.bundleRepository.updateProgress(
      bundleId,
      processedCount,
      bundle.totalRecords > 0 ? Math.round((processedCount / bundle.totalRecords) * 100) : 0
    );

    return (await this.bundleRepository.findById(bundleId))!;
  }

  async finalizeBundle(bundleId: string): Promise<Bundle> {
    const bundle = await this.bundleRepository.findById(bundleId);
    if (!bundle) throw new NotFoundError(`Bundle ${bundleId} not found`);

    const failedCount = await this.bundleDetailRepository.countByBundleIdAndStatus(
      bundleId,
      'FAILED' as never
    );

    if (failedCount === bundle.totalRecords) {
      bundle.fail();
    } else {
      bundle.complete();
    }

    return this.bundleRepository.save(bundle);
  }
}
