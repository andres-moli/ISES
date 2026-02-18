import { IBundleDetailRepository } from '../../domain/repositories/IBundleDetailRepository';
import { ITransformStrategy, IWebSocketEmitter } from '../interfaces';
import { BundleDomainService } from '../../domain/services/BundleDomainService';
import { EtlRowMessageDTO } from '../dtos/BundleDTO';
import { logger } from '../../shared/utils/logger';

export class ProcessEtlRowUseCase {
  constructor(
    private readonly bundleDetailRepository: IBundleDetailRepository,
    private readonly transformStrategy: ITransformStrategy,
    private readonly webSocketEmitter: IWebSocketEmitter,
    private readonly bundleDomainService: BundleDomainService
  ) {}

  async execute(message: EtlRowMessageDTO): Promise<void> {
    const { bundleId, detailId, excelRawData } = message;

    try {
      // Strategy Pattern: transform raw data
      const normalizedData = this.transformStrategy.transform(excelRawData);

      // Persist transformed data only (no external API call)
      await this.bundleDetailRepository.updateProcessed(detailId, normalizedData, null);

      logger.info(`Row ${message.rowNumber} of bundle ${bundleId} processed successfully`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`Row ${message.rowNumber} of bundle ${bundleId} failed: ${errorMessage}`);
      await this.bundleDetailRepository.updateFailed(detailId, errorMessage);
    }

    // Update progress
    const updatedBundle = await this.bundleDomainService.recordProgress(bundleId);

    // Emit WebSocket event
    this.webSocketEmitter.emitToRoom(`bundle:${bundleId}`, 'progress', {
      bundleId,
      status: updatedBundle.status,
      totalRecords: updatedBundle.totalRecords,
      processedRecords: updatedBundle.processedRecords,
      progressPercentage: updatedBundle.progressPercentage,
    });

    // Check if all records processed
    if (updatedBundle.processedRecords >= updatedBundle.totalRecords) {
      const finalBundle = await this.bundleDomainService.finalizeBundle(bundleId);

      this.webSocketEmitter.emitToRoom(`bundle:${bundleId}`, 'completed', {
        bundleId,
        status: finalBundle.status,
        totalRecords: finalBundle.totalRecords,
        processedRecords: finalBundle.processedRecords,
        progressPercentage: finalBundle.progressPercentage,
      });

      logger.info(`Bundle ${bundleId} finalized with status: ${finalBundle.status}`);
    }
  }
}
