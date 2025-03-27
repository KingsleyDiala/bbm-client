'use client';

import { useRouter } from 'next/navigation';

export const useSafeBack = () => {
  const router = useRouter();

  const safeBack = () => {
    const isInternalReferrer = document.referrer.includes(
      window.location.origin
    );

    if (isInternalReferrer) {
      router.back(); // Go back to the previous page if it's internal
      return;
    }

    // If no valid internal referrer, calculate the fallback URL
    const currentUrl = new URL(window.location.href);
    const basePath = currentUrl.origin; // e.g., http://localhost:3000
    const pathSegments = currentUrl.pathname.split('/').filter(Boolean);

    // If query exists, remove it and navigate to the clean path
    if (currentUrl.search) {
      const cleanUrl = `${basePath}${currentUrl.pathname}`;
      router.push(cleanUrl);
      return;
    }

    // If on a child path, navigate to the parent
    if (pathSegments.length > 1) {
      const parentPath = `${basePath}/${pathSegments.slice(0, -1).join('/')}`;
      router.push(parentPath);
      return;
    }

    // If no parent, navigate to the base application route
    router.push(basePath);
  };

  return safeBack;
};
