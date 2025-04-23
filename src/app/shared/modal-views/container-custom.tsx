'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useCustomModal } from './use-custom-modal';
import {
  Modal,
  ModalContent,
  ModalBody,
  ModalHeader,
  ModalFooter,
} from '@heroui/react';

export default function CustomGlobalModal() {
  const {
    isOpen,
    view,
    closeModal,
    size,
    isDismissible,
    backdrop = 'opaque',
    hideCloseButton,
    radius,
    shouldBlockScroll,
    isKeyboardDismissDisabled,
    placement,
    shadow,
    className,
    header,
    footer,
    scrollBehavior,
  } = useCustomModal();
  const pathname = usePathname();
  useEffect(() => {
    closeModal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <Modal
      backdrop={backdrop}
      isOpen={isOpen}
      onClose={closeModal}
      size={size}
      scrollBehavior={scrollBehavior}
      radius={radius}
      isDismissable={isDismissible}
      hideCloseButton={hideCloseButton}
      shouldBlockScroll={shouldBlockScroll}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      placement={placement}
      shadow={shadow}
      classNames={{
        ...(backdrop === 'opaque' && {
          backdrop:
            'bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20',
        }),
      }}
      className={`dark:bg-gray-100 ${className}`}
      motionProps={{
        variants: {
          enter: {
            y: 0,
            opacity: 1,
            transition: {
              duration: 0.3,
              ease: 'easeOut',
            },
          },
          exit: {
            y: -20,
            opacity: 0,
            transition: {
              duration: 0.2,
              ease: 'easeIn',
            },
          },
        },
      }}
    >
      {header && footer ? (
        <>
          <ModalContent>
            <ModalHeader>{header}</ModalHeader>
            <ModalBody>{view}</ModalBody>
            <ModalFooter>{footer}</ModalFooter>
          </ModalContent>
        </>
      ) : (
        <ModalContent className="p-6">{view}</ModalContent>
      )}
    </Modal>
  );
}
