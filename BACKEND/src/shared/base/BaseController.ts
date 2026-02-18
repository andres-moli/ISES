import { Request, Response, NextFunction } from 'express';
import { BaseEntity } from './BaseEntity';
import { BaseService } from './BaseService';
import { logger } from '../utils/logger';

export abstract class BaseController<T extends BaseEntity> {
  constructor(protected readonly service: BaseService<T>) {}

  protected sendSuccess<D>(res: Response, data: D, statusCode = 200): Response {
    return res.status(statusCode).json({
      success: true,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  protected sendCreated<D>(res: Response, data: D): Response {
    return this.sendSuccess(res, data, 201);
  }

  protected sendNoContent(res: Response): Response {
    return res.status(204).send();
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const entity = await this.service.findById(req.params.id);
      this.sendSuccess(res, entity);
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const result = await this.service.findAll({ page, limit });
      this.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await this.service.delete(req.params.id);
      this.sendNoContent(res);
    } catch (error) {
      next(error);
    }
  }
}
