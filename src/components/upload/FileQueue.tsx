import React from 'react';
import { useUploadStore } from '../../stores/uploadStore';
import { FileItem } from './FileItem';
import './FileQueue.css';

export const FileQueue: React.FC = () => {
    const {
        files,
        getQueueStats,
        cancelAllUploads,
        retryAllFailed,
        clearCompleted,
        cancelUpload,
        retryUpload,
        removeFile,
    } = useUploadStore();

    const stats = getQueueStats();

    if (files.length === 0) {
        return null;
    }

    const hasActiveUploads = stats.uploading > 0 || stats.pending > 0;
    const hasFailedUploads = stats.failed > 0;
    const hasCompletedUploads =
        stats.success > 0 || stats.failed > 0 || stats.cancelled > 0;

    return (
        <div className="file-queue">
            <div className="queue-header">
                <div className="queue-stats">
                    <h3>Upload Queue ({stats.total})</h3>
                    <div className="stats-badges">
                        {stats.pending > 0 && (
                            <span className="badge badge-pending">
                                {stats.pending} Pending
                            </span>
                        )}
                        {stats.uploading > 0 && (
                            <span className="badge badge-uploading">
                                {stats.uploading} Uploading
                            </span>
                        )}
                        {stats.success > 0 && (
                            <span className="badge badge-success">
                                {stats.success} Success
                            </span>
                        )}
                        {stats.failed > 0 && (
                            <span className="badge badge-failed">
                                {stats.failed} Failed
                            </span>
                        )}
                        {stats.cancelled > 0 && (
                            <span className="badge badge-cancelled">
                                {stats.cancelled} Cancelled
                            </span>
                        )}
                    </div>
                </div>

                <div className="queue-controls">
                    {hasActiveUploads && (
                        <button
                            onClick={cancelAllUploads}
                            className="control-btn cancel-all-btn"
                        >
                            ⏹️ Cancel All
                        </button>
                    )}

                    {hasFailedUploads && (
                        <button
                            onClick={retryAllFailed}
                            className="control-btn retry-all-btn"
                        >
                            🔄 Retry Failed
                        </button>
                    )}

                    {hasCompletedUploads && (
                        <button
                            onClick={clearCompleted}
                            className="control-btn clear-btn"
                        >
                            🗑️ Clear Completed
                        </button>
                    )}
                </div>
            </div>

            <div className="file-list">
                {files.map((file) => (
                    <FileItem
                        key={file.id}
                        file={file}
                        onCancel={cancelUpload}
                        onRetry={retryUpload}
                        onRemove={removeFile}
                    />
                ))}
            </div>

            {hasActiveUploads && (
                <div className="queue-summary">
                    <p>
                        Uploading {stats.uploading} of {stats.pending + stats.uploading} files...
                    </p>
                    <div className="overall-progress-bar">
                        <div
                            className="overall-progress-fill"
                            style={{
                                width: `${((stats.success + stats.failed) / stats.total) * 100
                                    }%`,
                            }}
                        ></div>
                    </div>
                </div>
            )}
        </div>
    );
};