'use client';

import React, { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from 'rizzui';
import { FieldError } from '@/components/ui/field-error';
import { useTranslations } from 'next-intl';

interface SignatureCanvasComponentProps {
  initialSignature?: string;
  onSave: (signature: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
  width?: number;
  height?: number;
  saveLabel?: string;
  cancelLabel?: string;
  clearLabel?: string;
  errorMessage?: string;
}

export const SignatureCanvasComponent: React.FC<
  SignatureCanvasComponentProps
> = ({
  initialSignature,
  onSave,
  onCancel,
  isLoading = false,
  width = 600,
  height = 170,
  saveLabel,
  cancelLabel,
  clearLabel,
  errorMessage,
}) => {
  const t = useTranslations('common');
  const sigCanvasRef = useRef<SignatureCanvas>(null);
  // Always use black pen and transparent background for consistency
  const penColor = '#000'; // Always black pen
  const bgColor = 'rgba(0,0,0,0)'; // Transparent background
  const [error, setError] = useState<string | null>(null);
  const [isSigned, setIsSigned] = useState(false);

  useEffect(() => {
    if (initialSignature && sigCanvasRef.current) {
      sigCanvasRef.current.fromDataURL(initialSignature);
      setIsSigned(true);
    }
  }, [initialSignature]);

  const handleSave = () => {
    if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
      setError(
        errorMessage ||
          t('signature.error_required') ||
          'Signature is required.'
      );
      return;
    }
    setError(null);

    // Get the trimmed canvas (cropped to signature)
    const trimmedCanvas = sigCanvasRef.current.getTrimmedCanvas();

    // Create export canvas with specified dimensions
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = width;
    exportCanvas.height = height;
    const exportCtx = exportCanvas.getContext('2d', {
      willReadFrequently: true,
    });

    if (exportCtx) {
      // Clear canvas
      exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Draw the trimmed signature
      exportCtx.drawImage(trimmedCanvas, 0, 0);

      // Force all pen strokes to black for consistency
      const imgData = exportCtx.getImageData(
        0,
        0,
        exportCanvas.width,
        exportCanvas.height
      );
      for (let i = 0; i < imgData.data.length; i += 4) {
        if (imgData.data[i + 3] > 0) {
          imgData.data[i] = 0;
          imgData.data[i + 1] = 0;
          imgData.data[i + 2] = 0;
        }
      }
      exportCtx.putImageData(imgData, 0, 0);
    }

    const signature = exportCanvas.toDataURL('image/png');
    onSave(signature || '');
  };

  const handleClear = () => {
    sigCanvasRef.current?.clear();
    setIsSigned(false);
    setError(null);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Light background wrapper for consistency in both light and dark modes */}
      <div className="rounded-lg border border-gray-200 bg-white p-2">
        <SignatureCanvas
          ref={sigCanvasRef}
          penColor={penColor}
          backgroundColor={bgColor}
          onEnd={() =>
            setIsSigned(
              sigCanvasRef.current ? !sigCanvasRef.current.isEmpty() : false
            )
          }
          canvasProps={{
            width,
            height,
            className: 'border border-gray-300 rounded sigCanvas bg-white',
          }}
        />
      </div>

      {error && <FieldError error={error} />}

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          {cancelLabel || t('common.cancel')}
        </Button>

        <Button
          variant="flat"
          onClick={handleClear}
          disabled={!isSigned || isLoading}
        >
          {clearLabel || t('signature.clear')}
        </Button>

        <Button
          disabled={!isSigned || isLoading}
          color="success"
          onClick={handleSave}
          isLoading={isLoading}
        >
          {saveLabel || t('signature.save')}
        </Button>
      </div>
    </div>
  );
};
