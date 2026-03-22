import { useState, useRef } from 'react';
import axios from 'axios';

interface UploadProps {
  folder: string;
  acceptedFileTypes?: string[];
  maxFileSize?: number;
  category?: 'image' | 'video' | 'document' | 'all';
  onUploadSuccess: (url: string, fileData: any) => void;
  onUploadError?: (error: string) => void;
  currentUrl?: string;
  showPreview?: boolean;
}

interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    fileId: string;
    fileName: string;
    filePath: string;
    url: string;
    thumbnailUrl?: string;
    fileType: string;
    size: number;
  };
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
const IMAGEKIT_URL = import.meta.env.VITE_IMAGEKIT_URL || 'https://ik.imagekit.io/technoverseuit';

export default function FileUpload({
  folder,
  acceptedFileTypes = ['image/*'],
  maxFileSize = 5 * 1024 * 1024, // 5MB default
  category = 'all',
  onUploadSuccess,
  onUploadError,
  currentUrl = '',
  showPreview = true
}: UploadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentUrl);
  const inputFileRef = useRef<HTMLInputElement>(null);

  const handleInputClick = () => {
    if (inputFileRef.current) {
      inputFileRef.current.value = '';
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      onUploadError?.('No file selected');
      return;
    }

    // Validate file type
    if (acceptedFileTypes.length > 0) {
      const isValidType = acceptedFileTypes.some(type => {
        if (type.includes('*')) {
          const baseType = type.split('/')[0];
          return file.type.startsWith(baseType);
        }
        return file.type === type;
      });

      if (!isValidType) {
        onUploadError?.(`Invalid file type. Accepted: ${acceptedFileTypes.join(', ')}`);
        handleInputClick();
        return;
      }
    }

    // Validate file size
    if (file.size > maxFileSize) {
      const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(2);
      onUploadError?.(`File size should be less than ${maxSizeMB} MB`);
      handleInputClick();
      return;
    }

    // Upload file
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      formData.append('category', category);

      const response = await axios.post<UploadResponse>(
        `${API_BASE_URL}/api/upload/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        setPreviewUrl(response.data.data.url);
        onUploadSuccess(response.data.data.url, response.data.data);
      } else {
        onUploadError?.(response.data.message || 'Upload failed');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      onUploadError?.(error.response?.data?.message || 'Failed to upload file');
    } finally {
      setIsLoading(false);
    }
  };

  const isImage = acceptedFileTypes.some(type => type.includes('image'));
  const isVideo = acceptedFileTypes.some(type => type.includes('video'));

  return (
    <div className="w-full">
      {/* Preview */}
      {showPreview && previewUrl && (
        <div className="mb-4">
          {isImage && (
            <img
              src={previewUrl}
              alt="Preview"
              className="h-36 w-auto rounded-md object-cover border border-gray-300"
            />
          )}
          {isVideo && (
            <video
              src={previewUrl}
              controls
              className="h-36 w-auto rounded-md border border-gray-300"
            />
          )}
        </div>
      )}

      {/* File Input */}
      <div className="relative">
        <input
          ref={inputFileRef}
          type="file"
          onChange={handleFileChange}
          onClick={handleInputClick}
          disabled={isLoading}
          accept={acceptedFileTypes.join(',')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        
        {/* Loading Spinner */}
        {isLoading && (
          <div className="absolute top-1/2 right-3 -translate-y-1/2">
            <svg
              className="animate-spin h-5 w-5 text-purple-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        )}
      </div>

      {/* File Info */}
      <p className="mt-2 text-xs text-gray-500">
        Max size: {(maxFileSize / (1024 * 1024)).toFixed(2)} MB
        {acceptedFileTypes.length > 0 && ` • Accepted: ${acceptedFileTypes.join(', ')}`}
      </p>
    </div>
  );
}
