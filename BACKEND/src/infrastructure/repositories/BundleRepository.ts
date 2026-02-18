import { AbstractPostgresRepository } from './AbstractPostgresRepository';
import { Bundle, BundleStatus } from '../../domain/entities/Bundle';
import { IBundleRepository } from '../../domain/repositories/IBundleRepository';
import { db } from '../database/Database';

export class BundleRepository
  extends AbstractPostgresRepository<Bundle>
  implements IBundleRepository
{
  constructor() {
    super('bundles');
  }

  protected mapRowToEntity(row: Record<string, unknown>): Bundle {
    return new Bundle({
      id: row.id as string,
      title: row.title as string,
      description: row.description as string,
      status: row.status as BundleStatus,
      totalRecords: row.total_records as number,
      processedRecords: row.processed_records as number,
      progressPercentage: parseFloat(String(row.progress_percentage)),
      filePath: row.file_path as string | undefined,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
    });
  }

  protected mapEntityToRow(entity: Bundle): Record<string, unknown> {
    return {
      id: entity.id,
      title: entity.title,
      description: entity.description,
      status: entity.status,
      total_records: entity.totalRecords,
      processed_records: entity.processedRecords,
      progress_percentage: entity.progressPercentage,
      file_path: entity.filePath,
      created_at: entity.createdAt,
      updated_at: entity.updatedAt,
    };
  }

  protected getInsertColumns(): string[] {
    return [
      'id', 'title', 'description', 'status', 'total_records',
      'processed_records', 'progress_percentage', 'file_path',
      'created_at', 'updated_at',
    ];
  }

  async findByStatus(status: BundleStatus): Promise<Bundle[]> {
    const { rows } = await db.query<Record<string, unknown>>(
      'SELECT * FROM bundles WHERE status = $1 ORDER BY created_at DESC',
      [status]
    );
    return rows.map(this.mapRowToEntity.bind(this));
  }

  async updateProgress(
    id: string,
    processedRecords: number,
    progressPercentage: number
  ): Promise<void> {
    await db.query(
      `UPDATE bundles
       SET processed_records = $1, progress_percentage = $2, updated_at = NOW()
       WHERE id = $3`,
      [processedRecords, progressPercentage, id]
    );
  }

  async updateStatus(id: string, status: BundleStatus): Promise<void> {
    await db.query(
      'UPDATE bundles SET status = $1, updated_at = NOW() WHERE id = $2',
      [status, id]
    );
  }

  async updateTotalRecords(id: string, totalRecords: number): Promise<void> {
    await db.query(
      'UPDATE bundles SET total_records = $1, updated_at = NOW() WHERE id = $2',
      [totalRecords, id]
    );
  }
}
