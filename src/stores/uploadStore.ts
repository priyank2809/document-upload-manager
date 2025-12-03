import { create } from 'zustand';
import { UploadFile, FileStatus, UploadState, QueueStats } from '../types/upload.types';
import { uploadAPI } from '../api/upload.api';
import { validateFile } from '../utils/fileValidation';
import { createUploadFile, UploadQueue } from '../utils/uploadQueue';

interface UploadActions {
    addFiles: (files: File[]) => void;
    uploadFile: (uploadFile: UploadFile) => Promise<void>;
    cancelUpload: (fileId: string) => void;
    cancelAllUploads: () => void;
    retryUpload: (fileId: string) => void;
    retryAllFailed: () => void;
    removeFile: (fileId: string) => void;
    clearCompleted: () => void;
    clearAll: () => void;
    updateFileProgress: (fileId: string, progress: number) => void;
    updateFileStatus: (fileId: string, status: FileStatus, error?: string) => void;
    getQueueStats: () => QueueStats;
}

type UploadStore = UploadState & UploadActions;

let uploadQueue: UploadQueue | null = null;

export const useUploadStore = create<UploadStore>((set, get) => {
    const uploadFunction = async (uploadFile: UploadFile) => {
        await get().uploadFile(uploadFile);
    };

    uploadQueue = new UploadQueue(uploadFunction);

    return {
        files: [],
        isUploading: false,
        activeUploads: 0,
        totalFiles: 0,
        successCount: 0,
        failedCount: 0,

        addFiles: (files: File[]) => {
            const uploadFiles = files.map((file) => {
                const uploadFile = createUploadFile(file);
                const validationError = validateFile(file);

                if (validationError) {
                    uploadFile.status = FileStatus.FAILED;
                    uploadFile.validationError = validationError;
                }

                return uploadFile;
            });

            set((state) => ({
                files: [...state.files, ...uploadFiles],
                totalFiles: state.totalFiles + uploadFiles.length,
            }));

            const validFiles = uploadFiles.filter((f) => !f.validationError);
            if (validFiles.length > 0 && uploadQueue) {
                uploadQueue.addFiles(validFiles);
            }
        },

        uploadFile: async (uploadFile: UploadFile) => {
            const { updateFileProgress, updateFileStatus } = get();

            updateFileStatus(uploadFile.id, FileStatus.UPLOADING);

            set((state) => ({
                activeUploads: state.activeUploads + 1,
                isUploading: true,
            }));

            try {
                const response = await uploadAPI.uploadFile(
                    uploadFile.file,
                    (progress) => {
                        updateFileProgress(uploadFile.id, progress);
                    },
                    uploadFile.cancelToken?.signal
                );

                updateFileStatus(uploadFile.id, FileStatus.SUCCESS);

                set((state) => ({
                    files: state.files.map((f) =>
                        f.id === uploadFile.id ? { ...f, uploadedUrl: response.url } : f
                    ),
                    successCount: state.successCount + 1,
                }));
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Upload failed';

                updateFileStatus(uploadFile.id, FileStatus.FAILED, errorMessage);

                set((state) => ({
                    failedCount: state.failedCount + 1,
                }));
            } finally {
                set((state) => {
                    const newActiveUploads = Math.max(0, state.activeUploads - 1);
                    return {
                        activeUploads: newActiveUploads,
                        isUploading: newActiveUploads > 0,
                    };
                });
            }
        },

        cancelUpload: (fileId: string) => {
            const file = get().files.find((f) => f.id === fileId);

            if (file?.cancelToken) {
                file.cancelToken.abort();
            }

            if (uploadQueue) {
                uploadQueue.cancelUpload(fileId);
            }

            set((state) => ({
                files: state.files.map((f) =>
                    f.id === fileId ? { ...f, status: FileStatus.CANCELLED } : f
                ),
            }));
        },

        cancelAllUploads: () => {
            const { files } = get();

            files.forEach((file) => {
                if (file.status === FileStatus.UPLOADING && file.cancelToken) {
                    file.cancelToken.abort();
                }
            });

            if (uploadQueue) {
                uploadQueue.cancelAll();
            }

            set((state) => ({
                files: state.files.map((f) =>
                    f.status === FileStatus.UPLOADING || f.status === FileStatus.PENDING
                        ? { ...f, status: FileStatus.CANCELLED }
                        : f
                ),
                activeUploads: 0,
                isUploading: false,
            }));
        },

        retryUpload: (fileId: string) => {
            const file = get().files.find((f) => f.id === fileId);

            if (!file) return;

            const resetFile: UploadFile = {
                ...file,
                status: FileStatus.PENDING,
                progress: 0,
                error: undefined,
                cancelToken: new AbortController(),
            };

            set((state) => ({
                files: state.files.map((f) => (f.id === fileId ? resetFile : f)),
                failedCount: Math.max(0, state.failedCount - 1),
            }));

            if (uploadQueue) {
                uploadQueue.retryUpload(resetFile);
            }
        },

        retryAllFailed: () => {
            const failedFiles = get().files.filter((f) => f.status === FileStatus.FAILED);

            failedFiles.forEach((file) => {
                get().retryUpload(file.id);
            });
        },

        removeFile: (fileId: string) => {
            const file = get().files.find((f) => f.id === fileId);

            if (file?.status === FileStatus.UPLOADING) {
                get().cancelUpload(fileId);
            }

            set((state) => ({
                files: state.files.filter((f) => f.id !== fileId),
                totalFiles: Math.max(0, state.totalFiles - 1),
            }));
        },

        clearCompleted: () => {
            set((state) => ({
                files: state.files.filter(
                    (f) =>
                        f.status !== FileStatus.SUCCESS &&
                        f.status !== FileStatus.FAILED &&
                        f.status !== FileStatus.CANCELLED
                ),
                successCount: 0,
                failedCount: 0,
            }));
        },

        clearAll: () => {
            get().cancelAllUploads();

            set({
                files: [],
                isUploading: false,
                activeUploads: 0,
                totalFiles: 0,
                successCount: 0,
                failedCount: 0,
            });
        },

        updateFileProgress: (fileId: string, progress: number) => {
            set((state) => ({
                files: state.files.map((f) =>
                    f.id === fileId ? { ...f, progress } : f
                ),
            }));
        },

        updateFileStatus: (fileId: string, status: FileStatus, error?: string) => {
            set((state) => ({
                files: state.files.map((f) =>
                    f.id === fileId ? { ...f, status, error } : f
                ),
            }));
        },

        getQueueStats: (): QueueStats => {
            const { files } = get();

            return {
                total: files.length,
                pending: files.filter((f) => f.status === FileStatus.PENDING).length,
                uploading: files.filter((f) => f.status === FileStatus.UPLOADING).length,
                success: files.filter((f) => f.status === FileStatus.SUCCESS).length,
                failed: files.filter((f) => f.status === FileStatus.FAILED).length,
                cancelled: files.filter((f) => f.status === FileStatus.CANCELLED).length,
            };
        },
    };
});