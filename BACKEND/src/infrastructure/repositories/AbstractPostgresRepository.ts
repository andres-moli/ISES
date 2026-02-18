import { db } from '../database/Database';
import { BaseEntity } from '../../shared/base/BaseEntity';
import {
  IBaseRepository,
  PaginationOptions,
  PaginatedResult,
} from '../../shared/base/IBaseRepository';

/**
 * Abstract Postgres implementation of BaseRepository.
 * Subclasses must implement the mapping between DB rows and domain entities.
 */
export abstract class AbstractPostgresRepository<T extends BaseEntity>
  implements IBaseRepository<T>
{
  constructor(protected readonly tableName: string) {}

  protected abstract mapRowToEntity(row: Record<string, unknown>): T;
  protected abstract mapEntityToRow(entity: T): Record<string, unknown>;
  protected abstract getInsertColumns(): string[];

  async findById(id: string): Promise<T | null> {
    const { rows } = await db.query<Record<string, unknown>>(
      `SELECT * FROM ${this.tableName} WHERE id = $1`,
      [id]
    );
    return rows.length > 0 ? this.mapRowToEntity(rows[0]) : null;
  }

  async findAll(options?: PaginationOptions): Promise<PaginatedResult<T>> {
    const page = options?.page ?? 1;
    const limit = options?.limit ?? 20;
    const offset = (page - 1) * limit;

    const [countResult, dataResult] = await Promise.all([
      db.query<{ count: string }>(`SELECT COUNT(*) as count FROM ${this.tableName}`),
      db.query<Record<string, unknown>>(
        `SELECT * FROM ${this.tableName} ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
        [limit, offset]
      ),
    ]);

    const total = parseInt(countResult.rows[0].count);

    return {
      data: dataResult.rows.map(this.mapRowToEntity.bind(this)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async save(entity: T): Promise<T> {
    const columns = this.getInsertColumns();
    const row = this.mapEntityToRow(entity);

    const values = columns.map((col) => row[col]);
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
    const columnStr = columns.join(', ');

    const updateStr = columns
      .filter((col) => col !== 'id' && col !== 'created_at')
      .map((col, i) => `${col} = $${columns.indexOf(col) + 1}`)
      .join(', ');

    const { rows } = await db.query<Record<string, unknown>>(
      `INSERT INTO ${this.tableName} (${columnStr})
       VALUES (${placeholders})
       ON CONFLICT (id) DO UPDATE SET ${updateStr}
       RETURNING *`,
      values
    );

    return this.mapRowToEntity(rows[0]);
  }

  async update(id: string, partial: Partial<T>): Promise<T | null> {
    const entity = await this.findById(id);
    if (!entity) return null;
    const merged = Object.assign({}, entity, partial) as T;
    return this.save(merged);
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await db.query(
      `DELETE FROM ${this.tableName} WHERE id = $1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  }

  async exists(id: string): Promise<boolean> {
    const { rows } = await db.query<{ exists: boolean }>(
      `SELECT EXISTS(SELECT 1 FROM ${this.tableName} WHERE id = $1) as exists`,
      [id]
    );
    return rows[0].exists;
  }
}
