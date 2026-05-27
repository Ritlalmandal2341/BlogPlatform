'use client';

import React, { useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HiCloudUpload, HiX, HiPhotograph } from 'react-icons/hi';
import Image from 'next/image';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number; // in MB
  preview?: string;
  className?: string;
}

export default function FileUpload({
  onFileSelect,
  accept = 'image/*',
  maxSize = 5,
  preview: initialPreview,
  className = '',
}: FileUploadProps) {
  const [preview, setPreview] = useState<string | null>(initialPreview || null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);

      // Validate type
      if (accept && !file.type.match(accept.replace('*', '.*'))) {
        setError('Invalid file type');
        return;
      }

      // Validate size
      if (file.size > maxSize * 1024 * 1024) {
        setError(`File size must be less than ${maxSize}MB`);
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);

      onFileSelect(file);
    },
    [accept, maxSize, onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const clearPreview = () => {
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleInputChange}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {preview ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative rounded-2xl overflow-hidden border border-[var(--border)] group"
          >
            <Image
              src={preview}
              alt="Preview"
              width={800}
              height={400}
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-lg text-sm font-medium hover:bg-white/30 transition-colors"
              >
                Change
              </button>
              <button
                onClick={clearPreview}
                className="p-2 bg-red-500/80 text-white rounded-lg hover:bg-red-500 transition-colors"
              >
                <HiX className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`
              flex flex-col items-center justify-center gap-3 p-8
              border-2 border-dashed rounded-2xl cursor-pointer
              transition-all duration-200
              ${
                isDragging
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-[var(--border)] hover:border-primary-400 hover:bg-[var(--bg-secondary)]'
              }
            `}
          >
            <div
              className={`p-3 rounded-xl transition-colors ${
                isDragging
                  ? 'bg-primary-100 dark:bg-primary-900/30'
                  : 'bg-secondary-100 dark:bg-secondary-800'
              }`}
            >
              {isDragging ? (
                <HiCloudUpload className="w-8 h-8 text-primary-500" />
              ) : (
                <HiPhotograph className="w-8 h-8 text-[var(--text-secondary)]" />
              )}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {isDragging ? 'Drop your file here' : 'Click to upload or drag & drop'}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Max file size: {maxSize}MB
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-500"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}
