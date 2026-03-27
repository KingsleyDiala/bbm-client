'use client';

import { useCallback, useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Title } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { useTranslations } from 'next-intl';

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface ImageCropModalProps {
  imageSrc: string;
  onCrop: (croppedFile: File) => void;
  onClose: () => void;
  fileName?: string;
  /** Suggested aspect ratio (width/height). E.g. 4/5 = 0.8, 1 = square, 3/4 = 0.75. Pass undefined for free crop. */
  aspectRatio?: number;
  /** Output width in pixels (optional — defaults to original resolution) */
  outputWidth?: number;
  /** Original file MIME type — used to preserve format (especially transparency for PNG/WebP) */
  mimeType?: string;
}

export default function ImageCropModal({
  imageSrc,
  onCrop,
  onClose,
  fileName = 'cropped-image.png',
  mimeType,
  aspectRatio,
  outputWidth,
}: ImageCropModalProps) {
  const t = useTranslations('common');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const [imageLoaded, setImageLoaded] = useState(false);
  const [crop, setCrop] = useState<CropArea>({
    x: 50,
    y: 50,
    width: 200,
    height: 200,
  });
  const [dragging, setDragging] = useState<'move' | 'resize' | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });

  // Load image
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      setImageSize({ width: img.width, height: img.height });
      setImageLoaded(true);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Calculate display dimensions
  useEffect(() => {
    if (!imageLoaded || !containerRef.current) return;

    const container = containerRef.current;
    const maxW = container.clientWidth;
    const maxH = 400;

    const img = imageRef.current!;
    const scale = Math.min(maxW / img.width, maxH / img.height, 1);

    const displayW = img.width * scale;
    const displayH = img.height * scale;

    setContainerSize({ width: displayW, height: displayH });

    // Initial crop — center, respecting aspect ratio if provided
    if (aspectRatio) {
      // Fit the aspect ratio within the display area at 60% scale
      let cropW = displayW * 0.6;
      let cropH = cropW / aspectRatio;
      if (cropH > displayH * 0.6) {
        cropH = displayH * 0.6;
        cropW = cropH * aspectRatio;
      }
      setCrop({
        x: (displayW - cropW) / 2,
        y: (displayH - cropH) / 2,
        width: cropW,
        height: cropH,
      });
    } else {
      const cropSize = Math.min(displayW, displayH) * 0.6;
      setCrop({
        x: (displayW - cropSize) / 2,
        y: (displayH - cropSize) / 2,
        width: cropSize,
        height: cropSize,
      });
    }
  }, [imageLoaded, aspectRatio]);

  // Draw canvas
  useEffect(() => {
    if (!imageLoaded || !canvasRef.current || !imageRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = containerSize.width;
    canvas.height = containerSize.height;

    // Draw full image
    ctx.drawImage(
      imageRef.current,
      0,
      0,
      containerSize.width,
      containerSize.height
    );

    // Draw dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Clear crop area (show bright)
    ctx.clearRect(crop.x, crop.y, crop.width, crop.height);
    ctx.drawImage(
      imageRef.current,
      (crop.x / containerSize.width) * imageRef.current.width,
      (crop.y / containerSize.height) * imageRef.current.height,
      (crop.width / containerSize.width) * imageRef.current.width,
      (crop.height / containerSize.height) * imageRef.current.height,
      crop.x,
      crop.y,
      crop.width,
      crop.height
    );

    // Draw crop border
    ctx.strokeStyle = '#32508f';
    ctx.lineWidth = 2;
    ctx.strokeRect(crop.x, crop.y, crop.width, crop.height);

    // Draw resize handle (bottom-right corner)
    const handleSize = 12;
    ctx.fillStyle = '#32508f';
    ctx.fillRect(
      crop.x + crop.width - handleSize / 2,
      crop.y + crop.height - handleSize / 2,
      handleSize,
      handleSize
    );

    // Draw corner handles
    const corners = [
      { x: crop.x - handleSize / 2, y: crop.y - handleSize / 2 },
      { x: crop.x + crop.width - handleSize / 2, y: crop.y - handleSize / 2 },
      { x: crop.x - handleSize / 2, y: crop.y + crop.height - handleSize / 2 },
    ];
    corners.forEach((c) => {
      ctx.fillStyle = 'white';
      ctx.fillRect(c.x, c.y, handleSize, handleSize);
      ctx.strokeStyle = '#32508f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c.x, c.y, handleSize, handleSize);
    });
  }, [imageLoaded, crop, containerSize]);

  const getMousePos = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0]?.clientX ?? (e as React.TouchEvent).changedTouches[0]?.clientX ?? 0 : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0]?.clientY ?? (e as React.TouchEvent).changedTouches[0]?.clientY ?? 0 : (e as React.MouseEvent).clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const isNearHandle = useCallback(
    (pos: { x: number; y: number }) => {
      const hx = crop.x + crop.width;
      const hy = crop.y + crop.height;
      return Math.abs(pos.x - hx) < 15 && Math.abs(pos.y - hy) < 15;
    },
    [crop]
  );

  const isInsideCrop = useCallback(
    (pos: { x: number; y: number }) => {
      return (
        pos.x >= crop.x &&
        pos.x <= crop.x + crop.width &&
        pos.y >= crop.y &&
        pos.y <= crop.y + crop.height
      );
    },
    [crop]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      const pos = getMousePos(e);
      if (isNearHandle(pos)) {
        setDragging('resize');
        setDragStart(pos);
      } else if (isInsideCrop(pos)) {
        setDragging('move');
        setDragStart({ x: pos.x - crop.x, y: pos.y - crop.y });
      }
    },
    [getMousePos, isNearHandle, isInsideCrop, crop]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      // Prevent scrolling while dragging on touch devices
      if ('touches' in e && dragging) {
        e.preventDefault();
      }

      if (!dragging) {
        // Update cursor (only for mouse events)
        if (!('touches' in e)) {
          const pos = getMousePos(e);
          const canvas = canvasRef.current;
          if (canvas) {
            if (isNearHandle(pos)) {
              canvas.style.cursor = 'nwse-resize';
            } else if (isInsideCrop(pos)) {
              canvas.style.cursor = 'move';
            } else {
              canvas.style.cursor = 'crosshair';
            }
          }
        }
        return;
      }

      const pos = getMousePos(e);

      if (dragging === 'move') {
        const newX = Math.max(
          0,
          Math.min(containerSize.width - crop.width, pos.x - dragStart.x)
        );
        const newY = Math.max(
          0,
          Math.min(containerSize.height - crop.height, pos.y - dragStart.y)
        );
        setCrop((prev) => ({ ...prev, x: newX, y: newY }));
      } else if (dragging === 'resize') {
        let newW = Math.max(
          40,
          Math.min(containerSize.width - crop.x, pos.x - crop.x)
        );
        let newH = Math.max(
          40,
          Math.min(containerSize.height - crop.y, pos.y - crop.y)
        );

        // Enforce aspect ratio if provided
        if (aspectRatio) {
          newH = newW / aspectRatio;
          // Clamp to container bounds
          if (newH > containerSize.height - crop.y) {
            newH = containerSize.height - crop.y;
            newW = newH * aspectRatio;
          }
        }

        setCrop((prev) => ({ ...prev, width: newW, height: newH }));
      }
    },
    [
      dragging,
      dragStart,
      getMousePos,
      isNearHandle,
      isInsideCrop,
      crop,
      containerSize,
      aspectRatio,
    ]
  );

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  const handleCrop = useCallback(() => {
    if (!imageRef.current) return;

    const img = imageRef.current;

    // Map crop coordinates back to original image dimensions
    const scaleX = img.width / containerSize.width;
    const scaleY = img.height / containerSize.height;

    const sx = crop.x * scaleX;
    const sy = crop.y * scaleY;
    const sw = crop.width * scaleX;
    const sh = crop.height * scaleY;

    // Create output canvas — optionally scale to target width
    const outputCanvas = document.createElement('canvas');
    let outW = sw;
    let outH = sh;
    if (outputWidth && outputWidth < sw) {
      const outputScale = outputWidth / sw;
      outW = outputWidth;
      outH = sh * outputScale;
    }
    outputCanvas.width = outW;
    outputCanvas.height = outH;
    const ctx = outputCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);

    // Detect output format — preserve transparency for PNG/WebP
    const supportsTransparency = mimeType === 'image/png' || mimeType === 'image/webp';
    const outputType = supportsTransparency ? mimeType : 'image/jpeg';
    const quality = outputType === 'image/png' ? undefined : 0.9;

    // Derive correct file extension
    const extMap: Record<string, string> = { 'image/png': '.png', 'image/webp': '.webp', 'image/jpeg': '.jpg' };
    const ext = extMap[outputType] || '.jpg';
    const outputFileName = fileName.replace(/\.[^.]+$/, ext);

    outputCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], outputFileName, { type: outputType });
        onCrop(file);
      },
      outputType,
      quality
    );
  }, [crop, containerSize, fileName, onCrop, mimeType, outputWidth]);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <Title as="h4">{t('imageCrop.title')}</Title>
        <span className="text-xs text-gray-400">
          {Math.round(crop.width)} × {Math.round(crop.height)}
        </span>
      </div>

      <div
        ref={containerRef}
        className="flex items-center justify-center rounded-lg"
        style={{ backgroundImage: 'repeating-conic-gradient(#e5e7eb 0% 25%, transparent 0% 50%)', backgroundSize: '16px 16px' }}
      >
        {imageLoaded ? (
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
            className="rounded-lg touch-none"
            style={{
              width: containerSize.width,
              height: containerSize.height,
            }}
          />
        ) : (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-primary" />
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          {t('imageCrop.cancel')}
        </Button>
        <Button color="primary" onClick={handleCrop}>
          {t('imageCrop.confirm')}
        </Button>
      </div>
    </div>
  );
}
