'use client';

import { Modal, ModalBody, ModalFooter, ModalHeader } from '@heroui/react';
import { Button } from '@/components/ui/button';
import { PiWarningCircle } from 'react-icons/pi';
import cn from '@/utils/class-names';

interface WarningModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  warnings: string[];
  description?: string;
  confirmText?: string;
}

export default function WarningModal({
  isOpen,
  onClose,
  title,
  warnings,
  description,
  confirmText = 'OK',
}: WarningModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="2xl"
      backdrop="blur"
      classNames={{
        base: 'bg-white dark:bg-gray-100',
        backdrop: 'bg-black/50',
      }}
    >
      <ModalHeader className="flex items-center gap-3 border-b border-gray-200 pb-4 dark:border-gray-800">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
          <PiWarningCircle className="h-6 w-6 text-amber-600 dark:text-amber-500" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {title}
          </h3>
          {description && (
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {description}
            </p>
          )}
        </div>
      </ModalHeader>

      <ModalBody className="py-6">
        <div className="space-y-3">
          {warnings.map((warning, index) => (
            <div
              key={index}
              className={cn(
                'flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4',
                'dark:border-amber-800/50 dark:bg-amber-900/20'
              )}
            >
              <PiWarningCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600 dark:text-amber-500" />
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {warning}
              </p>
            </div>
          ))}
        </div>
      </ModalBody>

      <ModalFooter className="border-t border-gray-200 pt-4 dark:border-gray-800">
        <Button
          onClick={onClose}
          className="w-full bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-700 sm:w-auto"
        >
          {confirmText}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
