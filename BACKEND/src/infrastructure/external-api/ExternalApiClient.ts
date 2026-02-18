import axios, { AxiosInstance } from 'axios';
import { IExternalApiClient } from '../../application/interfaces';
import { CircuitBreaker } from './CircuitBreaker';
import { ExternalApiError } from '../../shared/errors/AppError';
import { config } from '../../shared/config/env';
import { logger } from '../../shared/utils/logger';

export class ExternalApiClient implements IExternalApiClient {
  private readonly http: AxiosInstance;
  private readonly circuitBreaker: CircuitBreaker;

  constructor() {
    this.http = axios.create({
      baseURL: config.EXTERNAL_API_URL,
      timeout: config.EXTERNAL_API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
        ...(config.EXTERNAL_API_KEY && { Authorization: `Bearer ${config.EXTERNAL_API_KEY}` }),
      },
    });

    this.circuitBreaker = new CircuitBreaker('ExternalAPI', {
      threshold: config.CIRCUIT_BREAKER_THRESHOLD,
      timeout: config.CIRCUIT_BREAKER_TIMEOUT,
    });

    // Request/Response interceptors for logging
    this.http.interceptors.request.use((reqConfig) => {
      logger.debug(`External API → ${reqConfig.method?.toUpperCase()} ${reqConfig.url}`);
      return reqConfig;
    });

    this.http.interceptors.response.use(
      (response) => response,
      (error) => {
        return Promise.reject(true);
        // logger.error(`External API error: ${error.message}`);
        // return Promise.reject(error);
      }
    );
  }

  async processRecord(data: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.circuitBreaker.execute(async () => {
      try {
        // Replace this endpoint with actual external API
        const response = await this.http.post<Record<string, unknown>>('/posts', data);
        return response.data;
      } catch (error) {
        if (axios.isAxiosError(error)) {
          throw new ExternalApiError(
            `External API call failed: ${error.message}`,
            error,
            { status: error.response?.status, data: error.response?.data }
          );
        }
        throw error;
      }
    });
  }
}
