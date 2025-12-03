import { createUploadAxiosInstance, handleAPIError } from './axios.config';
import { UploadResponse } from '@/types/upload.types';
import { AxiosProgressEvent } from 'axios';

const uploadFile = async (
    file: File,
    onProgress?: (progress: number) => void,
    signal?: AbortSignal
): Promise<UploadResponse> => {
    try {
        const formData = new FormData();
        formData.append('file', file);

        const uploadAxios = createUploadAxiosInstance();

        const response = await uploadAxios.post<UploadResponse>(
            '/upload',
            formData,
            {
                signal,
                onUploadProgress: (progressEvent: AxiosProgressEvent) => {
                    if (progressEvent.total && onProgress) {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        onProgress(percentCompleted);
                    }
                },
            }
        );

        return response.data;
    } catch (error) {
        if (signal?.aborted) {
            throw new Error('Upload cancelled');
        }
        throw new Error(handleAPIError(error));
    }
};

const uploadMultipleFiles = async (
    files: File[],
    onProgress?: (fileIndex: number, progress: number) => void
): Promise<UploadResponse[]> => {
    const results: UploadResponse[] = [];

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file) continue;

        const result = await uploadFile(file, (progress) => {
            onProgress?.(i, progress);
        });

        results.push(result);
    }

    return results;
};

const getDocuments = async (params?: {
    page?: number;
    limit?: number;
    search?: string;
}): Promise<{ documents: UploadResponse[]; total: number }> => {
    try {
        const uploadAxios = createUploadAxiosInstance();
        const response = await uploadAxios.get('/documents', { params });
        return response.data;
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

const deleteDocument = async (documentId: string): Promise<void> => {
    try {
        const uploadAxios = createUploadAxiosInstance();
        await uploadAxios.delete(`/documents/${documentId}`);
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

const downloadDocument = async (documentId: string): Promise<Blob> => {
    try {
        const uploadAxios = createUploadAxiosInstance();
        const response = await uploadAxios.get(`/documents/${documentId}/download`, {
            responseType: 'blob',
        });
        return response.data;
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

const getUploadStats = async (): Promise<{
    totalUploads: number;
    totalSize: number;
    uploadsByType: Record<string, number>;
}> => {
    try {
        const uploadAxios = createUploadAxiosInstance();
        const response = await uploadAxios.get('/upload/stats');
        return response.data;
    } catch (error) {
        throw new Error(handleAPIError(error));
    }
};

export const uploadAPI = {
    uploadFile,
    uploadMultipleFiles,
    getDocuments,
    deleteDocument,
    downloadDocument,
    getUploadStats,
};