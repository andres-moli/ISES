import { PoolClient } from 'pg';
import { AbstractPostgresRepository } from './AbstractPostgresRepository';
import { BundleDetail, BundleDetailStatus } from '../../domain/entities/BundleDetail';
import { IBundleDetailRepository } from '../../domain/repositories/IBundleDetailRepository';
import { db } from '../database/Database';

export class BundleDetailRepository
  extends AbstractPostgresRepository<BundleDetail>
  implements IBundleDetailRepository
{
  constructor() {
    super('bundle_details');
  }

  protected mapRowToEntity(row: Record<string, unknown>): BundleDetail {
    return new BundleDetail({
      id: row.id as string,
      bundleId: row.bundle_id as string,
      rowNumber: row.row_number as number,
      excelRawData: row.excel_raw_data as Record<string, unknown>,
      normalizedData: row.normalized_data as Record<string, unknown> | null,
      externalApiResponse: row.external_api_response as Record<string, unknown> | null,
      status: row.status as BundleDetailStatus,
      errorMessage: row.error_message as string | null,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
    });
  }

  protected mapEntityToRow(entity: BundleDetail): Record<string, unknown> {
    return {
      id: entity.id,
      bundle_id: entity.bundleId,
      row_number: entity.rowNumber,
      excel_raw_data: JSON.stringify(entity.excelRawData),
      normalized_data: entity.normalizedData ? JSON.stringify(entity.normalizedData) : null,
      external_api_response: entity.externalApiResponse
        ? JSON.stringify(entity.externalApiResponse)
        : null,
      status: entity.status,
      error_message: entity.errorMessage,
      created_at: entity.createdAt,
      updated_at: entity.updatedAt,
    };
  }

  protected getInsertColumns(): string[] {
    return [
      'id', 'bundle_id', 'row_number', 'excel_raw_data', 'normalized_data',
      'external_api_response', 'status', 'error_message', 'created_at', 'updated_at',
    ];
  }

  async findByBundleId(
    bundleId: string,
    page = 1,
    limit = 50,
    filters?: { status?: BundleDetailStatus; search?: string }
  ): Promise<BundleDetail[]> {
    const offset = (page - 1) * limit;
    const values: unknown[] = [bundleId];
    const where: string[] = ['bundle_id = $1'];

    if (filters?.status) {
      values.push(filters.status);
      where.push(`status = $${values.length}`);
    }

    if (filters?.search) {
      values.push(`%${filters.search}%`);
      where.push(`excel_raw_data::text ILIKE $${values.length}`);
    }

    values.push(limit, offset);
    const { rows } = await db.query<Record<string, unknown>>(
      `SELECT * FROM bundle_details
       WHERE ${where.join(' AND ')}
       ORDER BY row_number ASC LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );
    return rows.map(this.mapRowToEntity.bind(this));
  }

  async countByBundleId(bundleId: string): Promise<number> {
    const { rows } = await db.query<{ count: string }>(
      'SELECT COUNT(*) as count FROM bundle_details WHERE bundle_id = $1',
      [bundleId]
    );
    return parseInt(rows[0].count);
  }

  async countByBundleIdAndStatus(bundleId: string, status: BundleDetailStatus): Promise<number> {
    const { rows } = await db.query<{ count: string }>(
      'SELECT COUNT(*) as count FROM bundle_details WHERE bundle_id = $1 AND status = $2',
      [bundleId, status]
    );
    return parseInt(rows[0].count);
  }

  async saveBatch(details: BundleDetail[]): Promise<void> {
    if (details.length === 0) return;

    await db.transaction(async (client: PoolClient) => {
      for (const detail of details) {
        await client.query(
          `INSERT INTO bundle_details
            (id, bundle_id, row_number, excel_raw_data, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            detail.id,
            detail.bundleId,
            detail.rowNumber,
            JSON.stringify(detail.excelRawData),
            detail.status,
            detail.createdAt,
            detail.updatedAt,
          ]
        );
      }
    });
  }

  async updateProcessed(
    id: string,
    normalizedData: Record<string, unknown>,
    externalApiResponse: Record<string, unknown> | null = null
  ): Promise<void> {
    await db.query(
      `UPDATE bundle_details
       SET normalized_data = $1, external_api_response = $2,
           status = 'PROCESSED', error_message = NULL, updated_at = NOW()
       WHERE id = $3`,
      [
        JSON.stringify(normalizedData),
        externalApiResponse ? JSON.stringify(externalApiResponse) : null,
        id,
      ]
    );
  }

  async updateFailed(id: string, errorMessage: string): Promise<void> {
    await db.query(
      `UPDATE bundle_details
       SET status = 'FAILED', error_message = $1, updated_at = NOW()
       WHERE id = $2`,
      [errorMessage, id]
    );
  }
}
