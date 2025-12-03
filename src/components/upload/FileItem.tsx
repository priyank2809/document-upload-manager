import React from 'react';
import { UploadFile, FileStatus } from '../../types/upload.types';
import { formatFileSize, getFileTypeName } from '../../utils/fileValidation';
import './FileItem.css';

interface FileItemProps {
    file: UploadFile;
    onCancel: (fileId: string) => void;
    onRetry: (fileId: string) => void;
    onRemove: (fileId: string) => void;
}

export const FileItem: React.FC<FileItemProps> = ({
    file,
    onCancel,
    onRetry,
    onRemove,
}) => {
    const getStatusIcon = (status: FileStatus) => {
        switch (status) {
            case FileStatus.PENDING:
                return '⏳';
            case FileStatus.UPLOADING:
                return '⬆️';
            case FileStatus.SUCCESS:
                return '✅';
            case FileStatus.FAILED:
                return '❌';
            case FileStatus.CANCELLED:
                return '🚫';
            default:
                return '📄';
        }
    };

    const getStatusText = (status: FileStatus) => {
        switch (status) {
            case FileStatus.PENDING:
                return 'Pending';
            case FileStatus.UPLOADING:
                return `Uploading... ${file.progress}%`;
            case FileStatus.SUCCESS:
                return 'Uploaded';
            case FileStatus.FAILED:
                return 'Failed';
            case FileStatus.CANCELLED:
                return 'Cancelled';
            default:
                return 'Unknown';
        }
    };

    const getStatusClassName = (status: FileStatus) => {
        switch (status) {
            case FileStatus.UPLOADING:
                return 'status-uploading';
            case FileStatus.SUCCESS:
                return 'status-success';
            case FileStatus.FAILED:
                return 'status-failed';
            case FileStatus.CANCELLED:
                return 'status-cancelled';
            default:
                return 'status-pending';
        }
    };

    return (
        <div className={`file-item ${getStatusClassName(file.status)}`}>
            <div className="file-item-content">
                <div className="file-info">
                    <span className="file-icon">{getStatusIcon(file.status)}</span>
                    <div className="file-details">
                        <p className="file-name" title={file.file.name}>
                            {file.file.name}
                        </p>
                        <p className="file-meta">
                            {getFileTypeName(file.file.type)} • {formatFileSize(file.file.size)}
                        </p>
                    </div>
                </div>

                <div className="file-actions">
                    <span className={`file-status ${getStatusClassName(file.status)}`}>
                        {getStatusText(file.status)}
                    </span>

                    <div className="action-buttons">
                        {file.status === FileStatus.UPLOADING && (
                            <button
                                onClick={() => onCancel(file.id)}
                                className="action-btn cancel-btn"
                                title="Cancel upload"
                            >
                                Cancel
                            </button>
                        )}

                        {file.status === FileStatus.FAILED && (
                            <button
                                onClick={() => onRetry(file.id)}
                                className="action-btn retry-btn"
                                title="Retry upload"
                            >
                                Retry
                            </button>
                        )}

                        {(file.status === FileStatus.SUCCESS ||
                            file.status === FileStatus.FAILED ||
                            file.status === FileStatus.CANCELLED) && (
                                <button
                                    onClick={() => onRemove(file.id)}
                                    className="action-btn remove-btn"
                                    title="Remove from list"
                                >
                                    Remove
                                </button>
                            )}
                    </div>
                </div>
            </div>

            {file.status === FileStatus.UPLOADING && (
                <div className="progress-bar-container">
                    <div
                        className="progress-bar"
                        style={{ width: `${file.progress}%` }}
                    ></div>
                </div>
            )}

            {file.status === FileStatus.FAILED && (file.error || file.validationError) && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    <span>{file.validationError?.message || file.error}</span>
                </div>
            )}
        </div>
    );
};