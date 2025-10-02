'use client';

import React, { memo } from 'react';
import { useModalStack } from './modal-stack-context';
import {
  Modal,
  ModalContent,
  ModalBody,
  ModalHeader,
  ModalFooter,
} from '@heroui/react';
import cn from '@/utils/class-names';

// Memoized modal content for performance
const MemoModalContent = memo(function MemoModalContent({
  header,
  footer,
  noPadding,
  view,
}: {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  noPadding?: boolean;
  view: React.ReactNode;
}) {
  return header || footer ? (
    <ModalContent
      className={cn(!noPadding && 'border-1 border-gray-500 p-6')}
      style={{ willChange: 'transform, opacity, filter' }}
    >
      {header && (
        <ModalHeader className="border-b border-gray-200">{header}</ModalHeader>
      )}
      <ModalBody>{view}</ModalBody>
      {footer && (
        <ModalFooter className="border-t border-gray-200">{footer}</ModalFooter>
      )}
    </ModalContent>
  ) : (
    <ModalContent
      className={cn(!noPadding && 'border-1 border-gray-500 p-6')}
      style={{ willChange: 'transform, opacity, filter' }}
    >
      {view}
    </ModalContent>
  );
});

export default function ModalStackContainer() {
  const { stack, popModal } = useModalStack();

  return (
    <>
      {stack.map((modal, idx) => {
        const isTop = idx === stack.length - 1;
        const { view, options = {}, isClosing } = modal;
        const {
          backdrop = 'opaque',
          zIndex = 50 + idx * 10,
          className,
          header,
          footer,
          noPadding,
          ...rest
        } = options;
        // Remove non-standard DOM props from rest to avoid React warning
        const {
          isDismissible,
          customSize,
          customsize,
          onCustomAction,
          onCustomClose,
          ...modalRest
        } = rest;
        return (
          <Modal
            key={modal.key}
            isOpen={!isClosing}
            onClose={isTop ? popModal : undefined}
            backdrop={backdrop}
            isDismissable={
              typeof options.isDismissible === 'boolean'
                ? options.isDismissible
                : false
            }
            className={cn(
              `z-[${zIndex}] border-1 p-0 dark:border-gray-200 dark:bg-gray-30`,
              className
            )}
            hideCloseButton={!isTop}
            {...modalRest}
            classNames={{
              ...(backdrop === 'opaque' && {
                backdrop:
                  'bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20',
              }),
              ...(backdrop === 'blur' && {
                backdrop: ' dark:bg-[#292f46]/50 dark:backdrop-opacity-40',
              }),
            }}
            motionProps={{
              variants: {
                enter: {
                  y: 0,
                  scale: 1,
                  opacity: 1,
                  filter: 'blur(0px)',
                  transition: {
                    duration: 0.4,
                    ease: [0.22, 1, 0.36, 1], // springy
                  },
                },
                exit: {
                  y: 40,
                  scale: 0.96,
                  opacity: 0,
                  filter: 'blur(8px)',
                  transition: {
                    duration: 0.25,
                    ease: [0.55, 0, 0.55, 0.2],
                  },
                },
              },
              initial: 'exit',
              animate: 'enter',
              exit: 'exit',
            }}
          >
            <MemoModalContent
              header={header}
              footer={footer}
              noPadding={noPadding}
              view={view}
            />
          </Modal>
        );
      })}
    </>
  );
}
