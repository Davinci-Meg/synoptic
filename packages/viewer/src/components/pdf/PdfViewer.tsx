'use client';

import { useState, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

interface PdfViewerProps {
  file: File | null;
  currentPage: number;
  onPageChange: (page: number) => void;
}

const MIN_ZOOM = 50;
const MAX_ZOOM = 200;
const ZOOM_STEP = 25;
const DEFAULT_ZOOM = 100;

export function PdfViewer({ file, currentPage, onPageChange }: PdfViewerProps) {
  const [totalPages, setTotalPages] = useState(0);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setTotalPages(numPages);
      setLoading(false);
      setError(null);
    },
    [],
  );

  const onDocumentLoadError = useCallback((err: Error) => {
    setError(err.message || 'Failed to load PDF');
    setLoading(false);
  }, []);

  const goToPrevPage = useCallback(() => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  }, [currentPage, onPageChange]);

  const goToNextPage = useCallback(() => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  }, [currentPage, totalPages, onPageChange]);

  const zoomIn = useCallback(() => {
    setZoom((z) => Math.min(z + ZOOM_STEP, MAX_ZOOM));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((z) => Math.max(z - ZOOM_STEP, MIN_ZOOM));
  }, []);

  if (!file) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg bg-synoptic-surface">
        <p className="text-synoptic-text-muted">No PDF loaded</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-lg bg-synoptic-surface">
      {/* Controls bar */}
      <div className="flex items-center justify-between border-b border-synoptic-border px-4 py-2">
        {/* Page navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={goToPrevPage}
            disabled={currentPage <= 1}
            className="rounded px-2 py-1 text-sm font-medium text-synoptic-text transition-colors hover:bg-synoptic-surface2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Prev
          </button>
          <span className="min-w-[5rem] text-center text-sm text-synoptic-text-muted">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={goToNextPage}
            disabled={currentPage >= totalPages}
            className="rounded px-2 py-1 text-sm font-medium text-synoptic-text transition-colors hover:bg-synoptic-surface2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={zoomOut}
            disabled={zoom <= MIN_ZOOM}
            className="rounded px-2 py-1 text-sm font-medium text-synoptic-text transition-colors hover:bg-synoptic-surface2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            -
          </button>
          <span className="min-w-[3.5rem] text-center text-sm text-synoptic-text-muted">
            {zoom}%
          </span>
          <button
            onClick={zoomIn}
            disabled={zoom >= MAX_ZOOM}
            className="rounded px-2 py-1 text-sm font-medium text-synoptic-text transition-colors hover:bg-synoptic-surface2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>
      </div>

      {/* PDF content */}
      <div className="flex-1 overflow-auto p-4">
        <div className="flex justify-center">
          {error ? (
            <div className="flex items-center justify-center py-16">
              <p className="text-synoptic-red text-sm">Error: {error}</p>
            </div>
          ) : (
            <Document
              file={file}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={onDocumentLoadError}
              loading={
                <div className="flex items-center justify-center py-16">
                  <svg
                    className="h-8 w-8 animate-spin text-synoptic-accent"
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
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                </div>
              }
            >
              <Page
                pageNumber={currentPage}
                scale={zoom / 100}
                loading={
                  <div className="flex items-center justify-center py-16">
                    <svg
                      className="h-6 w-6 animate-spin text-synoptic-accent"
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
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                  </div>
                }
              />
            </Document>
          )}
        </div>
      </div>
    </div>
  );
}
