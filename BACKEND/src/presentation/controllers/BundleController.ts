import { Request, Response, NextFunction } from 'express';
import { BaseController } from '../../shared/base/BaseController';
import { Bundle } from '../../domain/entities/Bundle';
import { BundleService } from '../services/BundleService';
import { CreateBundleSchema } from '../../application/dtos/BundleDTO';
import { ValidationError } from '../../shared/errors/AppError';
import { BundleDetailStatus } from '../../domain/entities/BundleDetail';

export class BundleController extends BaseController<Bundle> {
  constructor(private readonly bundleService: BundleService) {
    super(bundleService);
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const dto = CreateBundleSchema.parse(req.body);
      const bundle = await this.bundleService.createBundle(dto);
      this.sendCreated(res, bundle);
    } catch (error) {
      next(error);
    }
  }

  async uploadFile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new ValidationError('No file uploaded');
      }

      const bundle = await this.bundleService.uploadFile(req.params.id, req.file.path);
      this.sendSuccess(res, bundle);
    } catch (error) {
      next(error);
    }
  }

  async triggerEtl(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await this.bundleService.triggerEtl(req.params.id);
      this.sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const rawStatus = req.query.status as string | undefined;
      const search = (req.query.search as string | undefined)?.trim();

      const validStatuses: BundleDetailStatus[] = ['PENDING', 'PROCESSED', 'FAILED'] as never;
      const status = rawStatus && validStatuses.includes(rawStatus as BundleDetailStatus)
        ? (rawStatus as BundleDetailStatus)
        : undefined;

      const details = await this.bundleService.getBundleDetails(req.params.id, page, limit, {
        status,
        search: search || undefined,
      });
      this.sendSuccess(res, details);
    } catch (error) {
      next(error);
    }
  }

  async getProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const progress = await this.bundleService.getProgress(req.params.id);
      this.sendSuccess(res, progress);
    } catch (error) {
      next(error);
    }
  }
}
