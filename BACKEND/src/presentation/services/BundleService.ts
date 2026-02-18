import { BaseService } from '../../shared/base/BaseService';
import { Bundle } from '../../domain/entities/Bundle';
import { IBundleRepository } from '../../domain/repositories/IBundleRepository';
import { IBundleDetailRepository } from '../../domain/repositories/IBundleDetailRepository';
import { CreateBundleUseCase } from '../../application/use-cases/CreateBundleUseCase';
import { UploadBundleFileUseCase } from '../../application/use-cases/UploadBundleFileUseCase';
import { TriggerEtlUseCase } from '../../application/use-cases/TriggerEtlUseCase';
import { BundleDomainService } from '../../domain/services/BundleDomainService';
import { ITransformStrategy, IWebSocketEmitter } from '../../application/interfaces';
import {
  CreateBundleDTO,
  BundleResponseDTO,
  BundleProgressDTO,
  BundleDetailResponseDTO,
} from '../../application/dtos/BundleDTO';
import { NotFoundError } from '../../shared/errors/AppError';
import { BundleDetailStatus } from '../../domain/entities/BundleDetail';

export class BundleService extends BaseService<Bundle> {
  private readonly createBundleUseCase: CreateBundleUseCase;
  private readonly uploadFileUseCase: UploadBundleFileUseCase;
  private readonly triggerEtlUseCase: TriggerEtlUseCase;

  constructor(
    private readonly bundleRepository: IBundleRepository,
    private readonly bundleDetailRepository: IBundleDetailRepository,
    private readonly transformStrategy: ITransformStrategy,
    private readonly webSocketEmitter: IWebSocketEmitter,
    private readonly bundleDomainService: BundleDomainService
  ) {
    super(bundleRepository);
    this.createBundleUseCase = new CreateBundleUseCase(bundleRepository);
    this.uploadFileUseCase = new UploadBundleFileUseCase(bundleRepository);
    this.triggerEtlUseCase = new TriggerEtlUseCase(
      bundleRepository,
      bundleDetailRepository,
      transformStrategy,
      webSocketEmitter,
      bundleDomainService
    );
  }

  async createBundle(dto: CreateBundleDTO): Promise<BundleResponseDTO> {
    return this.createBundleUseCase.execute(dto);
  }

  async uploadFile(bundleId: string, filePath: string): Promise<BundleResponseDTO> {
    return this.uploadFileUseCase.execute(bundleId, filePath);
  }

  async triggerEtl(bundleId: string): Promise<{ bundleId: string; totalRecords: number }> {
    const result = await this.triggerEtlUseCase.execute(bundleId);
    return { bundleId, ...result };
  }

  async getBundleDetails(
    bundleId: string,
    page: number,
    limit: number,
    filters?: { status?: BundleDetailStatus; search?: string }
  ): Promise<BundleDetailResponseDTO[]> {
    const exists = await this.bundleRepository.exists(bundleId);
    if (!exists) throw new NotFoundError(`Bundle ${bundleId} not found`);

    const details = await this.bundleDetailRepository.findByBundleId(
      bundleId,
      page,
      limit,
      filters
    );
    return details.map((d) => d.toJSON() as never as BundleDetailResponseDTO);
  }

  async getProgress(bundleId: string): Promise<BundleProgressDTO> {
    const bundle = await this.bundleRepository.findById(bundleId);
    if (!bundle) throw new NotFoundError(`Bundle ${bundleId} not found`);

    return {
      bundleId: bundle.id,
      status: bundle.status,
      totalRecords: bundle.totalRecords,
      processedRecords: bundle.processedRecords,
      progressPercentage: bundle.progressPercentage,
    };
  }
}
