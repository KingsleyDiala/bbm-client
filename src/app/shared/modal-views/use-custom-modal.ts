'use client';

import { atom, useAtomValue, useSetAtom } from 'jotai';
import { useTheme } from 'next-themes';

type ModalTypes = {
  view: React.ReactNode;
  isOpen?: boolean;
  backdrop?: 'opaque' | 'blur' | 'transparent' | undefined;
  isDismissible?: boolean;
  hideCloseButton?: boolean;
  radius?: 'lg' | 'sm' | 'md' | 'none' | undefined;
  shouldBlockScroll?: boolean;
  isKeyboardDismissDisabled?: boolean;
  shadow?: 'lg' | 'sm' | 'md' | undefined;
  className?: string;
  scrollBehavior?: 'normal' | 'inside' | 'outside' | undefined;
  header?: JSX.Element;
  footer?: JSX.Element;
  noPadding?: boolean;
  size?:
    | 'lg'
    | 'sm'
    | 'md'
    | 'xl'
    | '2xl'
    | 'full'
    | 'xs'
    | '3xl'
    | '4xl'
    | '5xl'
    | undefined;
  placement?:
    | 'center'
    | 'top'
    | 'bottom'
    | 'auto'
    | 'top-center'
    | 'bottom-center'
    | undefined;
};

const modalAtom = atom<ModalTypes>({
  isOpen: false,
  view: null,
  backdrop: 'opaque',
  size: 'lg',
  isDismissible: false,
  hideCloseButton: true,
  radius: 'lg',
  shouldBlockScroll: true,
  isKeyboardDismissDisabled: true,
  placement: 'auto',
  shadow: 'lg',
  className: '',
  scrollBehavior: 'normal',
});

export function useCustomModal() {
  const state = useAtomValue(modalAtom);
  const setState = useSetAtom(modalAtom);
  const theme = useTheme();

  const openModal = ({
    view,
    size = 'lg',
    backdrop = theme.resolvedTheme === 'dark' ? 'blur' : 'opaque',
    isDismissible = false,
    hideCloseButton = true,
    radius = 'lg',
    shouldBlockScroll = true,
    isKeyboardDismissDisabled = true,
    placement = 'auto',
    shadow = 'sm',
    className,
    header,
    footer,
    scrollBehavior = 'normal',
    noPadding,
  }: ModalTypes) => {
    setState({
      ...state,
      isOpen: true,
      view,
      size,
      backdrop,
      isDismissible,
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
      noPadding,
    });
  };

  const closeModal = () => {
    setState((prev: any) => ({ ...prev, isOpen: false }));
  };

  return {
    ...state,
    openModal,
    closeModal,
  };
}
