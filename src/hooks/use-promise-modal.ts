import { useCustomModal } from '@/app/shared/modal-views/use-custom-modal';

export function usePromiseModal() {
  const { openModal, closeModal } = useCustomModal();

  function openModalPromise(modalProps: any) {
    return new Promise<void>((resolve) => {
      openModal({
        ...modalProps,
        onClose: () => {
          closeModal();
          resolve();
        },
      });
    });
  }

  return { openModalPromise, closeModal };
}
