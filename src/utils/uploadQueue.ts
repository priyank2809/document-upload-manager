import { UploadFile, FileStatus } from '@/types/upload.types';

const MAX_CONCURRENT_UPLOADS =
  Number((import.meta as any).env.VITE_MAX_CONCURRENT_UPLOADS) || 3;

export class UploadQueue {
    private queue: UploadFile[] = [];
    private activeUploads: Set<string> = new Set();
    private maxConcurrent: number = MAX_CONCURRENT_UPLOADS;
    private uploadFunction: (file: UploadFile) => Promise<void>;

    constructor(uploadFunction: (file: UploadFile) => Promise<void>) {
        this.uploadFunction = uploadFunction;
    }

    addFiles(files: UploadFile[]): void {
        this.queue.push(...files);
        this.processQueue();
    }

    private async processQueue(): Promise<void> {
        while (
            this.activeUploads.size < this.maxConcurrent &&
            this.queue.length > 0
        ) {
            const file = this.queue.find(
                (f) => f.status === FileStatus.PENDING && !this.activeUploads.has(f.id)
            );

            if (!file) break;

            this.activeUploads.add(file.id);

            this.uploadFunction(file)
                .finally(() => {
                    this.activeUploads.delete(file.id);
                    this.removeFromQueue(file.id);
                    this.processQueue();
                });
        }
    }

    private removeFromQueue(fileId: string): void {
        const index = this.queue.findIndex((f) => f.id === fileId);
        if (index !== -1) {
            this.queue.splice(index, 1);
        }
    }

    cancelUpload(fileId: string): void {
        this.removeFromQueue(fileId);
        this.activeUploads.delete(fileId);
    }

    cancelAll(): void {
        this.queue = [];
        this.activeUploads.clear();
    }

    retryUpload(file: UploadFile): void {
        file.status = FileStatus.PENDING;
        file.progress = 0;
        file.error = undefined;
        this.addFiles([file]);
    }

    getActiveCount(): number {
        return this.activeUploads.size;
    }

    getPendingCount(): number {
        return this.queue.filter((f) => f.status === FileStatus.PENDING).length;
    }

    isEmpty(): boolean {
        return this.queue.length === 0 && this.activeUploads.size === 0;
    }

    getQueue(): UploadFile[] {
        return [...this.queue];
    }

    setMaxConcurrent(max: number): void {
        this.maxConcurrent = Math.max(1, max);
        this.processQueue();
    }
}

export const generateFileId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const createUploadFile = (file: File): UploadFile => {
    return {
        id: generateFileId(),
        file,
        status: FileStatus.PENDING,
        progress: 0,
        cancelToken: new AbortController(),
    };
};