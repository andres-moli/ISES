import swaggerJsdoc from 'swagger-jsdoc';
import { config } from '../../shared/config/env';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Enterprise ETL Backend API',
      version: '1.0.0',
      description:
        'Enterprise ETL backend with Clean Architecture, DDD, and WebSocket.',
      contact: {
        name: 'API Support',
        email: 'support@enterprise-etl.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${config.PORT}/api/${config.API_VERSION}`,
        description: 'Development server',
      },
    ],
    components: {
      schemas: {
        CreateBundle: {
          type: 'object',
          required: ['title', 'description'],
          properties: {
            title: { type: 'string', example: 'Energy Tariffs Q1 2026' },
            description: {
              type: 'string',
              example: 'Electricity tariff data for regulated market Q1 2026',
            },
          },
        },
        BundleResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            description: { type: 'string' },
            status: {
              type: 'string',
              enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
            },
            totalRecords: { type: 'integer' },
            processedRecords: { type: 'integer' },
            progressPercentage: { type: 'number' },
            filePath: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        BundleDetailResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            bundleId: { type: 'string', format: 'uuid' },
            rowNumber: { type: 'integer' },
            excelRawData: { type: 'object', additionalProperties: true },
            normalizedData: { type: 'object', additionalProperties: true, nullable: true },
            externalApiResponse: { type: 'object', additionalProperties: true, nullable: true },
            status: { type: 'string', enum: ['PENDING', 'PROCESSED', 'FAILED'] },
            errorMessage: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                message: { type: 'string' },
              },
            },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    tags: [
      { name: 'Bundles', description: 'Bundle management and ETL operations' },
      { name: 'Health', description: 'System health check' },
    ],
  },
  apis: ['./src/presentation/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
