'use client';

import React, { useState, useCallback } from 'react';
import { PiCopyBold, PiCheckBold } from 'react-icons/pi';
import cn from '@/utils/class-names';

interface CopyIdButtonProps {
  id: string;
  label?: string;
  className?: string;
}

export default function CopyIdButton({
  id,
  label = 'ID',
  className,
}: CopyIdButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(id);
      setCopied(true);
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    } catch {
      // Clipboard API may fail in insecure contexts
    }
  }, [id]);

  return (
    <p className={cn('flex items-center gap-1.5', className)}>
      <span>
        {label}: {id}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center rounded p-0.5 text-gray-500 transition-colors hover:text-primary"
        aria-label={`Copy ${label}`}
      >
        <span
          className={cn(
            'inline-flex transition-all duration-200',
            copied ? 'scale-110' : 'scale-100'
          )}
        >
          {copied ? (
            <PiCheckBold className="h-3.5 w-3.5 text-green-600" />
          ) : (
            <PiCopyBold className="h-3.5 w-3.5" />
          )}
        </span>
      </button>
    </p>
  );
}
