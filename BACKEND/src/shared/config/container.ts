import { BundleRepository } from "../../infrastructure/repositories/BundleRepository";
import { BundleDetailRepository } from "../../infrastructure/repositories/BundleDetailRepository";
import { BundleDomainService } from "../../domain/services/BundleDomainService";

import { BundleController } from "../../presentation/controllers/BundleController";
import { BundleRouter } from "../../presentation/routes/BundleRouter";
import { BundleService } from "../../presentation/services/BundleService";
import { DefaultTransformStrategy } from "../../infrastructure/external-api/TransformStrategy";
import { WebSocketEmitter } from "../../infrastructure/websocket/WebSocketEmitter";

/**
 * Manual Dependency Injection Container.
 * Wires up all dependencies following Dependency Inversion Principle.
 */
class Container {
  // Repositories (Infrastructure Layer)
  readonly bundleRepository = new BundleRepository();
  readonly bundleDetailRepository = new BundleDetailRepository();

  // Domain Services (Domain Layer)
  readonly bundleDomainService = new BundleDomainService(
    this.bundleRepository,
    this.bundleDetailRepository
  );

  readonly transformStrategy = new DefaultTransformStrategy();
  readonly webSocketEmitter = WebSocketEmitter.getInstance();

  // Application Services (Application Layer)
  readonly bundleService = new BundleService(
    this.bundleRepository,
    this.bundleDetailRepository,
    this.transformStrategy,
    this.webSocketEmitter,
    this.bundleDomainService
  );

  // Controllers (Presentation Layer)
  readonly bundleController = new BundleController(this.bundleService);

  // Routers (Presentation Layer)
  readonly bundleRouter = new BundleRouter(this.bundleController);
}

export const container = new Container();
