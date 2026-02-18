import { BaseEntity } from '../../shared/base/BaseEntity';

export enum BundleDetailStatus {
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
}

export interface BundleDetailProps {
  id?: string;
  bundleId: string;
  rowNumber: number;
  excelRawData: Record<string, unknown>;
  normalizedData?: Record<string, unknown> | null;
  externalApiResponse?: Record<string, unknown> | null;
  status?: BundleDetailStatus;
  errorMessage?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class BundleDetail extends BaseEntity {
  private _bundleId: string;
  private _rowNumber: number;
  private _excelRawData: Record<string, unknown>;
  private _normalizedData: Record<string, unknown> | null;
  private _externalApiResponse: Record<string, unknown> | null;
  private _status: BundleDetailStatus;
  private _errorMessage: string | null;

  constructor(props: BundleDetailProps) {
    super(props.id, props.createdAt, props.updatedAt);
    this._bundleId = props.bundleId;
    this._rowNumber = props.rowNumber;
    this._excelRawData = props.excelRawData;
    this._normalizedData = props.normalizedData ?? null;
    this._externalApiResponse = props.externalApiResponse ?? null;
    this._status = props.status ?? BundleDetailStatus.PENDING;
    this._errorMessage = props.errorMessage ?? null;
  }

  get bundleId(): string { return this._bundleId; }
  get rowNumber(): number { return this._rowNumber; }
  get excelRawData(): Record<string, unknown> { return this._excelRawData; }
  get normalizedData(): Record<string, unknown> | null { return this._normalizedData; }
  get externalApiResponse(): Record<string, unknown> | null { return this._externalApiResponse; }
  get status(): BundleDetailStatus { return this._status; }
  get errorMessage(): string | null { return this._errorMessage; }

  markProcessed(
    normalizedData: Record<string, unknown>,
    externalApiResponse: Record<string, unknown>
  ): void {
    this._normalizedData = normalizedData;
    this._externalApiResponse = externalApiResponse;
    this._status = BundleDetailStatus.PROCESSED;
    this._errorMessage = null;
    this.touch();
  }

  markFailed(errorMessage: string): void {
    this._status = BundleDetailStatus.FAILED;
    this._errorMessage = errorMessage;
    this.touch();
  }

  override toJSON(): Record<string, unknown> {
    return {
      ...super.toJSON(),
      bundleId: this._bundleId,
      rowNumber: this._rowNumber,
      excelRawData: this._excelRawData,
      normalizedData: this._normalizedData,
      externalApiResponse: this._externalApiResponse,
      status: this._status,
      errorMessage: this._errorMessage,
    };
  }
}
