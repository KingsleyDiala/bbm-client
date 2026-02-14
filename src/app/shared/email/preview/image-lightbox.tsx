'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Spinner } from '@heroui/react';
import cn from '@/utils/class-names';
import {
  PiX,
  PiDownloadSimple,
  PiCaretLeft,
  PiCaretRight,
  PiMagnifyingGlassPlus,
  PiMagnifyingGlassMinus,
  PiArrowsOutSimple,
  PiWarning,
} from 'react-icons/pi';
import type { Attachment } from './email-attachments';

export interface ImageLightboxProps {
  /** The image to display */
  image: Attachment | null;
  /** All images (for navigation) */
  images?: Attachment[];
  /** Whether the lightbox is open */
  isOpen: boolean;
  /** Callback to close the lightbox */
  onClose: () => void;
  /** Callback to download the image */
  onDownload?: (image: Attachment) => void;
  /** Callback to navigate to another image */
  onNavigate?: (image: Attachment) => void;
  /** Function to get the download URL for an image */
  getDownloadUrl?: (attachmentId: string) => Promise<string>;
}

// Zoom levels
const ZOOM_LEVELS = [1, 1.5, 2, 3, 4];
const DEFAULT_ZOOM_INDEX = 0;

/**
 * Format file size
 */
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Image Lightbox - Full-screen image viewer with zoom and navigation
 */
export function ImageLightbox({
  image,
  images = [],
  isOpen,
  onClose,
  onDownload,
  onNavigate,
  getDownloadUrl,
}: ImageLightboxProps) {
  const t = useTranslations('email');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const zoom = ZOOM_LEVELS[zoomIndex];
  const canZoomIn = zoomIndex < ZOOM_LEVELS.length - 1;
  const canZoomOut = zoomIndex > 0;

  // Find current image index for navigation
  const currentIndex = image && images.length > 0
    ? images.findIndex((i) => i.id === image.id)
    : -1;
  const hasMultiple = images.length > 1;
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < images.length - 1;

  // Reset state when image changes
  useEffect(() => {
    setZoomIndex(DEFAULT_ZOOM_INDEX);
    setPosition({ x: 0, y: 0 });
    setError(false);
  }, [image?.id]);

  // Load image URL
  useEffect(() => {
    if (!image || !isOpen) {
      setImageUrl(null);
      return;
    }

    if (image.url) {
      setImageUrl(image.url);
      return;
    }

    if (getDownloadUrl) {
      setIsLoading(true);
      setError(false);

      getDownloadUrl(image.id)
        .then((url) => {
          setImageUrl(url);
          setIsLoading(false);
        })
        .catch(() => {
          setError(true);
          setIsLoading(false);
        });
    }
  }, [image, isOpen, getDownloadUrl]);

  // Handle keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          if (canGoPrev && images[currentIndex - 1]) {
            onNavigate?.(images[currentIndex - 1]);
          }
          break;
        case 'ArrowRight':
          if (canGoNext && images[currentIndex + 1]) {
            onNavigate?.(images[currentIndex + 1]);
          }
          break;
        case '+':
        case '=':
          if (canZoomIn) setZoomIndex((i) => i + 1);
          break;
        case '-':
          if (canZoomOut) setZoomIndex((i) => i - 1);
          break;
        case '0':
          setZoomIndex(DEFAULT_ZOOM_INDEX);
          setPosition({ x: 0, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, canGoPrev, canGoNext, canZoomIn, canZoomOut, currentIndex, images, onClose, onNavigate]);

  // Prevent body scroll when lightbox is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Zoom handlers
  const handleZoomIn = useCallback(() => {
    if (canZoomIn) {
      setZoomIndex((i) => i + 1);
    }
  }, [canZoomIn]);

  const handleZoomOut = useCallback(() => {
    if (canZoomOut) {
      setZoomIndex((i) => i - 1);
      if (zoomIndex === 1) {
        setPosition({ x: 0, y: 0 });
      }
    }
  }, [canZoomOut, zoomIndex]);

  const handleResetZoom = useCallback(() => {
    setZoomIndex(DEFAULT_ZOOM_INDEX);
    setPosition({ x: 0, y: 0 });
  }, []);

  // Drag handlers for panning when zoomed
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (zoom <= 1) return;
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    },
    [zoom, position]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging || zoom <= 1) return;
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    },
    [isDragging, zoom, dragStart]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Double-click to toggle zoom
  const handleDoubleClick = useCallback(() => {
    if (zoom > 1) {
      handleResetZoom();
    } else {
      setZoomIndex(2); // Zoom to 2x
    }
  }, [zoom, handleResetZoom]);

  // Navigation handlers
  const handlePrev = useCallback(() => {
    if (canGoPrev && images[currentIndex - 1]) {
      onNavigate?.(images[currentIndex - 1]);
    }
  }, [canGoPrev, currentIndex, images, onNavigate]);

  const handleNext = useCallback(() => {
    if (canGoNext && images[currentIndex + 1]) {
      onNavigate?.(images[currentIndex + 1]);
    }
  }, [canGoNext, currentIndex, images, onNavigate]);

  const handleDownload = useCallback(() => {
    if (image) {
      onDownload?.(image);
    }
  }, [image, onDownload]);

  if (!image) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={containerRef}
          className="fixed inset-0 z-[9999] flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Dark backdrop */}
          <motion.div
            className="absolute inset-0 bg-gray-1000/95"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Top toolbar */}
          <motion.div
            className="relative z-10 flex items-center justify-between px-4 py-3"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ delay: 0.1 }}
          >
            {/* File info */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-0">
                {image.filename}
              </span>
              <span className="text-sm text-gray-400">
                {formatFileSize(image.size)}
              </span>
              {hasMultiple && (
                <span className="text-sm text-gray-400">
                  {currentIndex + 1} / {images.length}
                </span>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              {/* Zoom controls */}
              <div className="flex items-center gap-1 rounded-lg bg-gray-0/10 px-2 py-1">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={!canZoomOut}
                  className={cn(
                    'rounded p-1 transition-colors',
                    canZoomOut
                      ? 'text-gray-0 hover:bg-gray-0/20'
                      : 'cursor-not-allowed text-gray-600'
                  )}
                  aria-label={t('attachments.zoomOut')}
                >
                  <PiMagnifyingGlassMinus className="h-5 w-5" />
                </button>
                <span className="min-w-[3rem] text-center text-sm text-gray-0">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={!canZoomIn}
                  className={cn(
                    'rounded p-1 transition-colors',
                    canZoomIn
                      ? 'text-gray-0 hover:bg-gray-0/20'
                      : 'cursor-not-allowed text-gray-600'
                  )}
                  aria-label={t('attachments.zoomIn')}
                >
                  <PiMagnifyingGlassPlus className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="rounded p-1 text-gray-0 transition-colors hover:bg-gray-0/20"
                  aria-label={t('attachments.resetZoom')}
                >
                  <PiArrowsOutSimple className="h-5 w-5" />
                </button>
              </div>

              {/* Download */}
              <button
                type="button"
                onClick={handleDownload}
                className="rounded-lg p-2 text-gray-0 transition-colors hover:bg-gray-0/10"
                aria-label={t('attachments.download')}
              >
                <PiDownloadSimple className="h-5 w-5" />
              </button>

              {/* Close */}
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-gray-0 transition-colors hover:bg-gray-0/10"
                aria-label={t('common.close')}
              >
                <PiX className="h-5 w-5" />
              </button>
            </div>
          </motion.div>

          {/* Image container */}
          <div
            className={cn(
              'relative flex flex-1 items-center justify-center overflow-hidden',
              zoom > 1 ? 'cursor-grab' : 'cursor-zoom-in',
              isDragging && 'cursor-grabbing'
            )}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
          >
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Spinner color="primary" size="lg" />
              </div>
            )}

            {error ? (
              <div className="flex flex-col items-center gap-4 text-center">
                <PiWarning className="h-16 w-16 text-red-500" />
                <p className="text-gray-400">{t('attachments.imageLoadError')}</p>
              </div>
            ) : (
              imageUrl && (
                <motion.img
                  ref={imageRef}
                  src={imageUrl}
                  alt={image.filename}
                  className="max-h-full max-w-full select-none object-contain"
                  style={{
                    transform: `scale(${zoom}) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
                    transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                  }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  draggable={false}
                  onLoad={() => setIsLoading(false)}
                  onError={() => {
                    setIsLoading(false);
                    setError(true);
                  }}
                />
              )
            )}
          </div>

          {/* Navigation arrows */}
          {hasMultiple && (
            <>
              <motion.button
                type="button"
                onClick={handlePrev}
                disabled={!canGoPrev}
                className={cn(
                  'absolute left-4 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full transition-all',
                  canGoPrev
                    ? 'bg-gray-0/10 text-gray-0 hover:bg-gray-0/20'
                    : 'cursor-not-allowed bg-gray-0/5 text-gray-600'
                )}
                aria-label={t('attachments.previous')}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                transition={{ delay: 0.15 }}
              >
                <PiCaretLeft className="h-6 w-6" />
              </motion.button>

              <motion.button
                type="button"
                onClick={handleNext}
                disabled={!canGoNext}
                className={cn(
                  'absolute right-4 top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full transition-all',
                  canGoNext
                    ? 'bg-gray-0/10 text-gray-0 hover:bg-gray-0/20'
                    : 'cursor-not-allowed bg-gray-0/5 text-gray-600'
                )}
                aria-label={t('attachments.next')}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 20, opacity: 0 }}
                transition={{ delay: 0.15 }}
              >
                <PiCaretRight className="h-6 w-6" />
              </motion.button>
            </>
          )}

          {/* Thumbnail strip (for multiple images) */}
          {hasMultiple && images.length <= 10 && (
            <motion.div
              className="relative z-10 flex items-center justify-center gap-2 px-4 py-3"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ delay: 0.1 }}
            >
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => onNavigate?.(img)}
                  className={cn(
                    'h-14 w-14 overflow-hidden rounded-lg border-2 transition-all',
                    idx === currentIndex
                      ? 'border-primary ring-2 ring-primary/50'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  )}
                >
                  <ThumbnailImage image={img} getDownloadUrl={getDownloadUrl} />
                </button>
              ))}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Thumbnail Image component
 */
function ThumbnailImage({
  image,
  getDownloadUrl,
}: {
  image: Attachment;
  getDownloadUrl?: (id: string) => Promise<string>;
}) {
  const [url, setUrl] = useState<string | null>(image.url || null);

  useEffect(() => {
    if (image.url || !getDownloadUrl) return;

    getDownloadUrl(image.id)
      .then(setUrl)
      .catch(() => setUrl(null));
  }, [image, getDownloadUrl]);

  if (!url) {
    return <div className="h-full w-full bg-gray-700" />;
  }

  return (
    <img
      src={url}
      alt={image.filename}
      className="h-full w-full object-cover"
    />
  );
}

export default ImageLightbox;
