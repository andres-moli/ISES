import { Bundle } from '../../domain/entities/Bundle';
import { IBundleRepository } from '../../domain/repositories/IBundleRepository';
import { CreateBundleDTO, BundleResponseDTO } from '../dtos/BundleDTO';

export class CreateBundleUseCase {
  constructor(private readonly bundleRepository: IBundleRepository) {}

  async execute(dto: CreateBundleDTO): Promise<BundleResponseDTO> {
    const bundle = new Bundle({
      title: dto.title,
      description: dto.description,
    });

    const saved = await this.bundleRepository.save(bundle);
    return this.toResponse(saved);
  }

  private toResponse(bundle: Bundle): BundleResponseDTO {
    return {
      id: bundle.id,
      title: bundle.title,
      description: bundle.description,
      status: bundle.status,
      totalRecords: bundle.totalRecords,
      processedRecords: bundle.processedRecords,
      progressPercentage: bundle.progressPercentage,
      filePath: bundle.filePath,
      createdAt: bundle.createdAt,
      updatedAt: bundle.updatedAt,
    };
  }
}
