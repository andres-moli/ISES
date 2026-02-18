import path from 'path';
import { IBundleRepository } from '../../domain/repositories/IBundleRepository';
import { NotFoundError, ValidationError } from '../../shared/errors/AppError';
import { BundleResponseDTO } from '../dtos/BundleDTO';
import { BundleStatus } from '../../domain/entities/Bundle';

export class UploadBundleFileUseCase {
  constructor(private readonly bundleRepository: IBundleRepository) {}

  async execute(bundleId: string, filePath: string): Promise<BundleResponseDTO> {
    const bundle = await this.bundleRepository.findById(bundleId);
    if (!bundle) throw new NotFoundError(`Bundle ${bundleId} not found`);

    if (bundle.status !== BundleStatus.PENDING) {
      throw new ValidationError(`Cannot upload file to bundle with status ${bundle.status}`);
    }

    bundle.attachFile(filePath);
    const saved = await this.bundleRepository.save(bundle);

    return {
      id: saved.id,
      title: saved.title,
      description: saved.description,
      status: saved.status,
      totalRecords: saved.totalRecords,
      processedRecords: saved.processedRecords,
      progressPercentage: saved.progressPercentage,
      filePath: saved.filePath,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }
}
