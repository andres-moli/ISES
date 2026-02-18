import { BaseEntity } from '../../shared/base/BaseEntity';

export enum BundleStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface BundleProps {
  id?: string;
  title: string;
  description: string;
  status?: BundleStatus;
  totalRecords?: number;
  processedRecords?: number;
  progressPercentage?: number;
  filePath?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Bundle extends BaseEntity {
  private _title: string;
  private _description: string;
  private _status: BundleStatus;
  private _totalRecords: number;
  private _processedRecords: number;
  private _progressPercentage: number;
  private _filePath: string | null;

  constructor(props: BundleProps) {
    super(props.id, props.createdAt, props.updatedAt);
    this._title = props.title;
    this._description = props.description;
    this._status = props.status ?? BundleStatus.PENDING;
    this._totalRecords = props.totalRecords ?? 0;
    this._processedRecords = props.processedRecords ?? 0;
    this._progressPercentage = props.progressPercentage ?? 0;
    this._filePath = props.filePath ?? null;
  }

  get title(): string { return this._title; }
  get description(): string { return this._description; }
  get status(): BundleStatus { return this._status; }
  get totalRecords(): number { return this._totalRecords; }
  get processedRecords(): number { return this._processedRecords; }
  get progressPercentage(): number { return this._progressPercentage; }
  get filePath(): string | null { return this._filePath; }

  startProcessing(totalRecords: number): void {
    this._status = BundleStatus.PROCESSING;
    this._totalRecords = totalRecords;
    this._processedRecords = 0;
    this._progressPercentage = 0;
    this.touch();
  }

  updateProgress(processedRecords: number): void {
    this._processedRecords = processedRecords;
    this._progressPercentage =
      this._totalRecords > 0
        ? Math.round((processedRecords / this._totalRecords) * 100)
        : 0;
    this.touch();
  }

  complete(): void {
    this._status = BundleStatus.COMPLETED;
    this._progressPercentage = 100;
    this.touch();
  }

  fail(): void {
    this._status = BundleStatus.FAILED;
    this.touch();
  }

  attachFile(filePath: string): void {
    this._filePath = filePath;
    this.touch();
  }

  isProcessable(): boolean {
    return this._status === BundleStatus.PENDING && this._filePath !== null;
  }

  override toJSON(): Record<string, unknown> {
    return {
      ...super.toJSON(),
      title: this._title,
      description: this._description,
      status: this._status,
      totalRecords: this._totalRecords,
      processedRecords: this._processedRecords,
      progressPercentage: this._progressPercentage,
      filePath: this._filePath,
    };
  }
}
