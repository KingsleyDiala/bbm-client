'use client';

import React from 'react';
import { SignatureCanvasComponent } from '@/components/signature-canvas';
import { useStackedModal } from '../../modal-views/modal-stack/use-modal-stack';

interface SignatureModalProps {
  onSave: (signature: string) => void;
  initialSignature?: string;
  title?: string;
  description?: string;
}

export function SignatureModal({
  onSave,
  initialSignature,
  title = 'School Signature',
  description = 'Sign below to add or update the school signature',
}: SignatureModalProps) {
  const { closeModal } = useStackedModal();

  const handleSave = (signatureData: string) => {
    onSave(signatureData);
    closeModal();
  };

  const handleCancel = () => {
    closeModal();
  };

  return (
    <div className="m-auto px-5 pb-8 pt-5 @lg:pt-6 @2xl:px-7">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 @3xl:text-xl">
          {title}
        </h3>
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>

      <SignatureCanvasComponent
        initialSignature={initialSignature}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}

export default SignatureModal;
