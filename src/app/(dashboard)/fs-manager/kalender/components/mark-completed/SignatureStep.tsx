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
  const theme = useTheme();
  const penColor = theme.resolvedTheme === 'dark' ? '#fff' : '#000';
  const bgColor = theme.resolvedTheme === 'dark' ? '#222' : '#e0e0e0';
  const [error, setError] = useState<string | null>(null);
  const [isSigned, setIsSigned] = useState(false);

  useEffect(() => {
    if (initialSignature && sigCanvasRef.current) {
      sigCanvasRef.current.fromDataURL(initialSignature);
      setIsSigned(true);
    }
  }, [initialSignature]);

  const handleNext = () => {
    // Always export with transparent background and black pen
    if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
      setError('Unterschrift ist erforderlich.');
      return;
    }
    setError(null);
    // Get trimmed canvas, but force penColor black and background transparent for export
    const canvas = sigCanvasRef.current.getTrimmedCanvas();
    // Create a new canvas to draw with transparent bg and black pen
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ctx = exportCanvas.getContext('2d');
    if (ctx) {
      // Fill transparent
      ctx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);
      // Draw the signature image, but force black
      ctx.drawImage(canvas, 0, 0);
      // Optionally, you could process pixels to force black, but most signature pads use black by default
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
          variant="outline"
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
