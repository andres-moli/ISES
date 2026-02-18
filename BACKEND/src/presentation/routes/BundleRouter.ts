import { BaseRouter } from '../../shared/base/BaseRouter';
import { Bundle } from '../../domain/entities/Bundle';
import { BundleController } from '../controllers/BundleController';
import { uploadMiddleware } from '../middlewares/upload';
import { validate } from '../middlewares/validate';
import { CreateBundleSchema } from '../../application/dtos/BundleDTO';

export class BundleRouter extends BaseRouter<Bundle> {
  constructor(bundleController: BundleController) {
    super(bundleController);
  }

  private get bundleController(): BundleController {
    return this.controller as BundleController;
  }

  protected registerCustomRoutes(): void {
    /**
     * @openapi
     * /bundles:
     *   post:
     *     summary: Create a new bundle
     *     tags: [Bundles]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateBundle'
     *     responses:
     *       201:
     *         description: Bundle created
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/BundleResponse'
     */
    this.router.post(
      '/',
      validate(CreateBundleSchema),
      this.bundleController.create.bind(this.bundleController)
    );

    /**
     * @openapi
     * /bundles/{id}/upload:
     *   post:
     *     summary: Upload Excel file to bundle
     *     tags: [Bundles]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: uuid
     *     requestBody:
     *       required: true
     *       content:
     *         multipart/form-data:
     *           schema:
     *             type: object
     *             properties:
     *               file:
     *                 type: string
     *                 format: binary
     *     responses:
     *       200:
     *         description: File uploaded
     */
    this.router.post(
      '/:id/upload',
      uploadMiddleware.single('file'),
      this.bundleController.uploadFile.bind(this.bundleController)
    );

    /**
     * @openapi
     * /bundles/{id}/process:
     *   post:
     *     summary: Trigger ETL processing for a bundle
     *     tags: [Bundles]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: uuid
     *     responses:
     *       200:
     *         description: ETL triggered
     */
    this.router.post(
      '/:id/process',
      this.bundleController.triggerEtl.bind(this.bundleController)
    );

    /**
     * @openapi
     * /bundles/{id}/details:
     *   get:
     *     summary: Get bundle row details
     *     tags: [Bundles]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: uuid
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *           default: 1
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *           default: 50
     *     responses:
     *       200:
     *         description: Bundle details list
     */
    this.router.get(
      '/:id/details',
      this.bundleController.getDetails.bind(this.bundleController)
    );

    /**
     * @openapi
     * /bundles/{id}/progress:
     *   get:
     *     summary: Get bundle progress
     *     tags: [Bundles]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: uuid
     *     responses:
     *       200:
     *         description: Bundle progress
     */
    this.router.get(
      '/:id/progress',
      this.bundleController.getProgress.bind(this.bundleController)
    );
  }
}
