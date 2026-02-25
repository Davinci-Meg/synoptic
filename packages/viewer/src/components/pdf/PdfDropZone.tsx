'use client';

import { useCallback, useState, useRef } from 'react';

interface PdfDropZoneProps {
  onPdfDrop: (file: File) => void;
  onJsonDrop: (data: unknown, filename: string) => void;
}

export function PdfDropZone({ onPdfDrop, onJsonDrop }: PdfDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFiles = useCallback(
    async (files: FileList | File[]) => {
      for (const file of Array.from(files)) {
        const ext = file.name.split('.').pop()?.toLowerCase();

        if (ext === 'pdf') {
          onPdfDrop(file);
        } else if (ext === 'json') {
          try {
            const text = await file.text();
            const data: unknown = JSON.parse(text);
            onJsonDrop(data, file.name);
          } catch {
            console.error(`Failed to parse JSON file: ${file.name}`);
          }
        }
      }
    },
    [onPdfDrop, onJsonDrop],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      if (e.dataTransfer.files.length > 0) {
        processFiles(e.dataTransfer.files);
      }
    },
    [processFiles],
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        processFiles(e.target.files);
      }
      // Reset so the same file can be selected again
      e.target.value = '';
    },
    [processFiles],
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
      className={`flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12 transition-colors cursor-pointer ${
        isDragOver
          ? 'border-synoptic-accent bg-synoptic-accent/10'
          : 'border-synoptic-border bg-synoptic-surface hover:border-synoptic-accent-dim'
      }`}
    >
      {/* Upload arrow icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-12 w-12 ${
          isDragOver ? 'text-synoptic-accent' : 'text-synoptic-text-muted'
        }`}
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>

      <div className="text-center">
        <p
          className={`text-lg font-medium ${
            isDragOver ? 'text-synoptic-accent' : 'text-synoptic-text'
          }`}
        >
          Drop PDF or JSON files here
        </p>
        <p className="mt-1 text-sm text-synoptic-text-muted">
          analysis.json + page_stats.json, or a single .pdf file
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.json"
        multiple
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}
