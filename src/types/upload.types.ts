export const FileStatus = {
  PENDING: 'pending',
  VALIDATING: 'validating',
  UPLOADING: 'uploading',
  SUCCESS: 'success',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
} as const;

export type FileStatus = typeof FileStatus[keyof typeof FileStatus];

export const FileType = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  DOC: 'application/msword',
  TXT: 'text/plain',
} as const;

export type FileType = typeof FileType[keyof typeof FileType];

export interface FileValidationError {
  code: 'INVALID_TYPE' | 'FILE_TOO_LARGE' | 'INVALID_NAME';
  message: string;
}

export interface UploadFile {
  id: string;
  file: File;
  status: FileStatus;
  progress: number;
  error?: string;
  validationError?: FileValidationError;
  uploadedUrl?: string;
  cancelToken?: AbortController;
}

export interface UploadConfig {
  maxFileSize: number;
  allowedTypes: FileType[];
  maxConcurrentUploads: number;
}

export interface UploadProgress {
  fileId: string;
  progress: number;
  loaded: number;
  total: number;
}

export interface UploadResponse {
  id: string;
  url: string;
  filename: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
}

export interface UploadError {
  fileId: string;
  error: string;
  statusCode?: number;
}

export interface UploadState {
  files: UploadFile[];
  isUploading: boolean;
  activeUploads: number;
  totalFiles: number;
  successCount: number;
  failedCount: number;
}

export interface QueueStats {
  total: number;
  pending: number;
  uploading: number;
  success: number;
  failed: number;
  cancelled: number;
}