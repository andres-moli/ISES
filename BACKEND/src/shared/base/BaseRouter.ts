import { Router } from 'express';
import { BaseController } from './BaseController';
import { BaseEntity } from './BaseEntity';

export abstract class BaseRouter<T extends BaseEntity> {
  readonly router: Router;

  constructor(protected readonly controller: BaseController<T>) {
    this.router = Router();
    this.registerBaseRoutes();
    this.registerCustomRoutes();
  }

  private registerBaseRoutes(): void {
    this.router.get('/', this.controller.getAll.bind(this.controller));
    this.router.get('/:id', this.controller.getById.bind(this.controller));
    this.router.delete('/:id', this.controller.remove.bind(this.controller));
  }

  protected abstract registerCustomRoutes(): void;
}
