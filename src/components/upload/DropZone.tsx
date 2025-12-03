import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE, formatFileSize } from '../../utils/fileValidation';
import './DropZone.css';

interface DropZoneProps {
    onFilesSelected: (files: File[]) => void;
    disabled?: boolean;
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesSelected, disabled }) => {
    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (acceptedFiles.length > 0) {
                onFilesSelected(acceptedFiles);
            }
        },
        [onFilesSelected]
    );

    const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/msword': ['.doc'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
                '.docx',
            ],
            'text/plain': ['.txt'],
        },
        maxSize: MAX_FILE_SIZE,
        disabled,
        multiple: true,
    });

    return (
        <div
            {...getRootProps()}
            className={`dropzone ${isDragActive ? 'dropzone-active' : ''} ${isDragReject ? 'dropzone-reject' : ''
                } ${disabled ? 'dropzone-disabled' : ''}`}
        >
            <input {...getInputProps()} />

            <div className="dropzone-content">
                <div className="dropzone-icon">
                    {isDragReject ? (
                        <span className="icon-error">❌</span>
                    ) : isDragActive ? (
                        <span className="icon-active">📥</span>
                    ) : (
                        <span className="icon-default">📄</span>
                    )}
                </div>

                <div className="dropzone-text">
                    {isDragReject ? (
                        <>
                            <h3>Invalid File Type</h3>
                            <p>Only PDF, DOCX, DOC, and TXT files are allowed</p>
                        </>
                    ) : isDragActive ? (
                        <>
                            <h3>Drop files here</h3>
                            <p>Release to upload</p>
                        </>
                    ) : (
                        <>
                            <h3>Drag & drop files here</h3>
                            <p>or click to browse</p>
                        </>
                    )}
                </div>

                {!isDragActive && !isDragReject && (
                    <div className="dropzone-info">
                        <p>
                            <strong>Accepted formats:</strong> {ALLOWED_EXTENSIONS.join(', ')}
                        </p>
                        <p>
                            <strong>Max file size:</strong> {formatFileSize(MAX_FILE_SIZE)}
                        </p>
                    </div>
                )}

                {!isDragActive && !isDragReject && !disabled && (
                    <button type="button" className="browse-button">
                        Choose Files
                    </button>
                )}
            </div>
        </div>
    );
};