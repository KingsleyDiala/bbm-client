import React from 'react';
import { focusManager } from '@tanstack/react-query';

export function useReactQueryFocusManager() {
  React.useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined')
      return;

    const onFocus = () => focusManager.setFocused(true);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        focusManager.setFocused(true);
      }
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);
}
