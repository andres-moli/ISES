import { BaseEntity } from './BaseEntity';
import { IBaseRepository, PaginatedResult, PaginationOptions } from './IBaseRepository';
import { NotFoundError } from '../errors/AppError';

export abstract class BaseService<T extends BaseEntity> {
  constructor(protected readonly repository: IBaseRepository<T>) {}

  async findById(id: string): Promise<T> {
    const entity = await this.repository.findById(id);
    if (!entity) {
      throw new NotFoundError(`Entity with id ${id} not found`);
    }
    return entity;
  }

  async findAll(options?: PaginationOptions): Promise<PaginatedResult<T>> {
    return this.repository.findAll(options);
  }

  async delete(id: string): Promise<boolean> {
    const exists = await this.repository.exists(id);
    if (!exists) {
      throw new NotFoundError(`Entity with id ${id} not found`);
    }
    return this.repository.delete(id);
  }
}
