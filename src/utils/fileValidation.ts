import { FileType, FileValidationError } from '@/types/upload.types';

const MAX_FILE_SIZE = Number((import.meta as any).env.VITE_MAX_FILE_SIZE) || 10 * 1024 * 1024;

const ALLOWED_TYPES: FileType[] = [
    FileType.PDF,
    FileType.DOCX,
    FileType.DOC,
    FileType.TXT,
];

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.doc', '.txt'];

export const validateFile = (file: File): FileValidationError | null => {
    if (!ALLOWED_TYPES.includes(file.type as FileType)) {
        const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        if (!ALLOWED_EXTENSIONS.includes(extension)) {
            return {
                code: 'INVALID_TYPE',
                message: `Invalid file type. Only PDF, DOCX, DOC, and TXT files are allowed.`,
            };
        }
    }

    if (file.size > MAX_FILE_SIZE) {
        const sizeMB = (MAX_FILE_SIZE / (1024 * 1024)).toFixed(0);
        return {
            code: 'FILE_TOO_LARGE',
            message: `File size exceeds ${sizeMB}MB limit. Current size: ${formatFileSize(file.size)}`,
        };
    }

    if (file.name.length > 255) {
        return {
            code: 'INVALID_NAME',
            message: 'File name is too long (max 255 characters)',
        };
    }

    return null;
};

export const validateFiles = (files: File[]): Map<File, FileValidationError | null> => {
    const validationResults = new Map<File, FileValidationError | null>();
    files.forEach((file) => {
        const error = validateFile(file);
        validationResults.set(file, error);
    });
    return validationResults;
};

export const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const getFileExtension = (filename: string): string => {
    return filename.substring(filename.lastIndexOf('.')).toLowerCase();
};

export const isAllowedFileType = (fileType: string): boolean => {
    return ALLOWED_TYPES.includes(fileType as FileType);
};

export const getFileTypeName = (mimeType: string): string => {
    switch (mimeType) {
        case FileType.PDF:
            return 'PDF';
        case FileType.DOCX:
        case FileType.DOC:
            return 'Word Document';
        case FileType.TXT:
            return 'Text File';
        default:
            return 'Unknown';
    }
};

export { MAX_FILE_SIZE, ALLOWED_TYPES, ALLOWED_EXTENSIONS };