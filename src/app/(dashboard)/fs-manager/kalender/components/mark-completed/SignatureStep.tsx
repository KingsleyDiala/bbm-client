import React, { useRef, useState, useEffect } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { Button } from 'rizzui';
import { useTheme } from 'next-themes';
import { FieldError } from '@/components/ui/field-error';

interface SignatureStepProps {
  initialSignature?: string;
  onNext: (signature: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const SignatureStep: React.FC<SignatureStepProps> = ({
  initialSignature,
  onNext,
  onCancel,
  isLoading = false,
}) => {
  const sigCanvasRef = useRef<SignatureCanvas>(null);
  const { resolvedTheme } = useTheme();
  const penColor = resolvedTheme === 'dark' ? '#fff' : '#000'; // White pen for dark mode, black for light
  const bgColor = 'rgba(0,0,0,0)'; // Always transparent background
  const [error, setError] = useState<string | null>(null);
  const [isSigned, setIsSigned] = useState(false);

  useEffect(() => {
    if (initialSignature && sigCanvasRef.current) {
      sigCanvasRef.current.fromDataURL(initialSignature);
      setIsSigned(true);
    }
  }, [initialSignature]);

  const handleNext = () => {
    if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
      setError('Unterschrift ist erforderlich.');
      return;
    }
    setError(null);
    // Get the trimmed canvas (cropped to signature)
    const trimmedCanvas = sigCanvasRef.current.getTrimmedCanvas();
    // Always export as 600x200
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 600;
    exportCanvas.height = 170;
    const exportCtx = exportCanvas.getContext('2d', {
      willReadFrequently: true,
    });
    if (exportCtx) {
      // Fill with transparent
      exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);
      // Draw the trimmed signature at the same position as on the pad (top-left)
      exportCtx.drawImage(trimmedCanvas, 0, 0);
      // Now force all pen strokes to black (as before)
      exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);
      // Draw the trimmed signature at the same position as on the pad (top-left)
      exportCtx.drawImage(trimmedCanvas, 0, 0);
      // Now force all pen strokes to black (as before)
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
          // alpha unchanged
        }
      }
      exportCtx.putImageData(imgData, 0, 0);
    }
    const signature = exportCanvas.toDataURL('image/png');
    onNext(signature || '');
  };

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-lg font-semibold">
        Unterschrift des Schülers (Pflichtfeld)
      </h3>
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
          width: 600,
          height: 170,
          className: 'border rounded sigCanvas',
        }}
      />
      <FieldError error={error} />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Abbrechen
        </Button>
        <Button
          variant="flat"
          onClick={() => {
            sigCanvasRef.current?.clear();
            setIsSigned(false);
          }}
          disabled={!isSigned}
        >
          Löschen
        </Button>
        <Button
          disabled={!isSigned || isLoading}
          color="success"
          onClick={handleNext}
          isLoading={isLoading}
        >
          Abschließen
        </Button>
      </div>
    </div>
  );
};

export default SignatureStep;
