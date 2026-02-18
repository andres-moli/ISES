import * as XLSX from 'xlsx';
import * as fs from 'fs';
import { IBundleRepository } from '../../domain/repositories/IBundleRepository';
import { IBundleDetailRepository } from '../../domain/repositories/IBundleDetailRepository';
import { BundleDetail } from '../../domain/entities/BundleDetail';
import { ITransformStrategy, IWebSocketEmitter } from '../interfaces';
import { BundleDomainService } from '../../domain/services/BundleDomainService';
import { NotFoundError, ValidationError } from '../../shared/errors/AppError';
import { EtlRowMessageDTO } from '../dtos/BundleDTO';
import { ProcessEtlRowUseCase } from './ProcessEtlRowUseCase';
import { logger } from '../../shared/utils/logger';

export class TriggerEtlUseCase {
  private readonly processEtlRowUseCase: ProcessEtlRowUseCase;

  constructor(
    private readonly bundleRepository: IBundleRepository,
    private readonly bundleDetailRepository: IBundleDetailRepository,
    transformStrategy: ITransformStrategy,
    webSocketEmitter: IWebSocketEmitter,
    private readonly bundleDomainService: BundleDomainService
  ) {
    this.processEtlRowUseCase = new ProcessEtlRowUseCase(
      bundleDetailRepository,
      transformStrategy,
      webSocketEmitter,
      bundleDomainService
    );
  }

  async execute(bundleId: string): Promise<{ totalRecords: number }> {
    const bundle = await this.bundleRepository.findById(bundleId);
    if (!bundle) throw new NotFoundError(`Bundle ${bundleId} not found`);

    if (!bundle.isProcessable()) {
      throw new ValidationError(
        `Bundle is not processable. Status: ${bundle.status}, FilePath: ${bundle.filePath}`
      );
    }

    // Read Excel and convert all rows to raw JSON
    const rows = this.readExcel(bundle.filePath!);

    if (rows.length === 0) {
      throw new ValidationError('Excel file contains no data rows');
    }

    // Initialize bundle as PROCESSING
    await this.bundleDomainService.initializeProcessing(bundleId, rows.length);

    // Create bundle details batch
    const details: BundleDetail[] = rows.map((row, index) =>
      new BundleDetail({
        bundleId,
        rowNumber: index + 1,
        excelRawData: row,
      })
    );

    await this.bundleDetailRepository.saveBatch(details);

    // Process each row in-process (without message broker)
    const messages: EtlRowMessageDTO[] = details.map((detail) => ({
      bundleId,
      detailId: detail.id,
      rowNumber: detail.rowNumber,
      excelRawData: detail.excelRawData,
      attempt: 0,
    }));

    for (const message of messages) {
      await this.processEtlRowUseCase.execute(message);
    }

    logger.info(`ETL processed for bundle ${bundleId} with ${rows.length} records`);

    return { totalRecords: rows.length };
  }

  /**
   * Template Method Pattern: read excel, return array of raw row objects.
   * All columns are preserved exactly as-is from the spreadsheet.
   */
  private readExcel(filePath: string): Record<string, unknown>[] {
    if (!fs.existsSync(filePath)) {
      throw new ValidationError(`File not found: ${filePath}`);
    }

    const workbook = XLSX.readFile(filePath, {
      cellDates: true,
      dateNF: 'yyyy-mm-dd',
    });

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // defval: null ensures missing cells are represented as null
    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
      defval: null,
      raw: false,
    });

    return rawRows;
  }
}
