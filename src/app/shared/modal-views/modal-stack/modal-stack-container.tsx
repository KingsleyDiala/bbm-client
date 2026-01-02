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
      className={cn(
        'flex max-h-[95vh] flex-col',
        !noPadding && 'border-1 border-gray-500 p-6'
      )}
      style={{ willChange: 'transform, opacity, filter' }}
    >
      {header && (
        <ModalHeader className="flex-shrink-0 border-b border-gray-200">
          {header}
        </ModalHeader>
      )}
      <ModalBody className="flex-1 overflow-y-auto">{view}</ModalBody>
      {footer && (
        <ModalFooter className="flex-shrink-0 border-t border-gray-200">
          {footer}
        </ModalFooter>
      )}
    </ModalContent>
  ) : (
    <ModalContent
      className={cn(
        'flex max-h-[95vh] flex-col overflow-hidden',
        !noPadding && 'border-1 border-gray-500 p-6'
      )}
      style={{ willChange: 'transform, opacity, filter' }}
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden">
        {view}
      </div>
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
            scrollBehavior="normal"
            isDismissable={
              typeof options.isDismissible === 'boolean'
                ? options.isDismissible
                : false
            }
            className={cn(
              `z-[${zIndex}] border-1 p-0 dark:border-gray-200 dark:bg-gray-0`,
              'max-h-[95vh] overflow-hidden',
              className
            )}
            hideCloseButton={!isTop}
            {...modalRest}
            classNames={{
              wrapper: 'overflow-hidden',
              base: 'overflow-hidden',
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
