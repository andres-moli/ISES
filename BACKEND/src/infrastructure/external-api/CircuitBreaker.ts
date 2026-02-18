import { CircuitBreakerOpenError } from '../../shared/errors/AppError';
import { logger } from '../../shared/utils/logger';

enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN',
}

interface CircuitBreakerOptions {
  threshold: number;      // failures before opening
  timeout: number;        // ms before trying HALF_OPEN
  successThreshold: number; // successes in HALF_OPEN before closing
}

export class CircuitBreaker {
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime: number | null = null;
  private readonly options: CircuitBreakerOptions;

  constructor(
    private readonly name: string,
    options?: Partial<CircuitBreakerOptions>
  ) {
    this.options = {
      threshold: options?.threshold ?? 5,
      timeout: options?.timeout ?? 30000,
      successThreshold: options?.successThreshold ?? 2,
    };
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (this.shouldAttemptReset()) {
        this.transitionTo(CircuitState.HALF_OPEN);
      } else {
        throw new CircuitBreakerOpenError(
          `Circuit breaker [${this.name}] is OPEN. Service unavailable.`
        );
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;

    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      if (this.successCount >= this.options.successThreshold) {
        this.transitionTo(CircuitState.CLOSED);
      }
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (
      this.state === CircuitState.CLOSED &&
      this.failureCount >= this.options.threshold
    ) {
      this.transitionTo(CircuitState.OPEN);
    } else if (this.state === CircuitState.HALF_OPEN) {
      this.transitionTo(CircuitState.OPEN);
    }
  }

  private shouldAttemptReset(): boolean {
    return (
      this.lastFailureTime !== null &&
      Date.now() - this.lastFailureTime >= this.options.timeout
    );
  }

  private transitionTo(state: CircuitState): void {
    logger.warn(`Circuit breaker [${this.name}]: ${this.state} → ${state}`);
    this.state = state;
    if (state === CircuitState.CLOSED) {
      this.failureCount = 0;
      this.successCount = 0;
    }
    if (state === CircuitState.HALF_OPEN) {
      this.successCount = 0;
    }
  }

  getState(): string {
    return this.state;
  }
}
