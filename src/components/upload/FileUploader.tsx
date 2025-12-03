import React, { useCallback } from 'react';
import { DropZone } from './DropZone';
import { FileQueue } from './FileQueue';
import { useUploadStore } from '../../stores/uploadStore';
import './FileUploader.css';

export const FileUploader: React.FC = () => {
    const { addFiles, isUploading, getQueueStats } = useUploadStore();
    const stats = getQueueStats();

    const handleFilesSelected = useCallback(
        (files: File[]) => {
            addFiles(files);
        },
        [addFiles]
    );

    const activeUploads = stats.uploading + stats.pending;

    return (
        <div className="file-uploader">
            <div className="uploader-header">
                <h2>Upload Documents</h2>
                {activeUploads > 0 && (
                    <p className="upload-status">
                        {activeUploads} file{activeUploads !== 1 ? 's' : ''} in queue
                    </p>
                )}
            </div>

            <DropZone
                onFilesSelected={handleFilesSelected}
                disabled={isUploading && activeUploads >= 10}
            />

            <FileQueue />

            {isUploading && activeUploads >= 10 && (
                <div className="queue-full-notice">
                    <p>⚠️ Upload queue is full. Please wait for some uploads to complete.</p>
                </div>
            )}
        </div>
    );
};