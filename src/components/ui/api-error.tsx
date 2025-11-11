import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import BadRequestSvg from '@/assets/errors/404.svg';
import UnauthorizedSvg from '@/assets/errors/404.svg';
import ForbiddenSvg from '@/assets/errors/403.svg';
import NotFoundSvg from '@/assets/errors/404.svg';
import TooManyRequestsSvg from '@/assets/errors/404.svg';
import ServerErrorSvg from '@/assets/errors/500.svg';
import ServiceUnavailableSvg from '@/assets/errors/500.svg';
import NetworkErrorSvg from '@/assets/errors/network.svg';
import DefaultErrorSvg from '@/assets/errors/network.svg';
import Image from 'next/image';
import { useCommonTranslation } from '@/hooks/use-translation';

interface ApiErrorProps {
  error: Error | { status: number; message?: string } | null;
  retry?: () => void;
  className?: string;
  width?: number;
  height?: number;
}

const getErrorConfig = (
  t: (key: any) => string
): Record<
  number | string,
  { title: string; message: string; svg: string }
> => ({
  400: {
    title: t('apiError.badRequest.title'),
    message: t('apiError.badRequest.message'),
    svg: BadRequestSvg,
  },
  401: {
    title: t('apiError.unauthorized.title'),
    message: t('apiError.unauthorized.message'),
    svg: UnauthorizedSvg,
  },
  403: {
    title: t('apiError.forbidden.title'),
    message: t('apiError.forbidden.message'),
    svg: ForbiddenSvg,
  },
  404: {
    title: t('apiError.notFound.title'),
    message: t('apiError.notFound.message'),
    svg: NotFoundSvg,
  },
  429: {
    title: t('apiError.tooManyRequests.title'),
    message: t('apiError.tooManyRequests.message'),
    svg: TooManyRequestsSvg,
  },
  500: {
    title: t('apiError.serverError.title'),
    message: t('apiError.serverError.message'),
    svg: ServerErrorSvg,
  },
  503: {
    title: t('apiError.serviceUnavailable.title'),
    message: t('apiError.serviceUnavailable.message'),
    svg: ServiceUnavailableSvg,
  },
  network: {
    title: t('apiError.networkError.title'),
    message: t('apiError.networkError.message'),
    svg: NetworkErrorSvg,
  },
  default: {
    title: t('apiError.defaultError.title'),
    message: t('apiError.defaultError.message'),
    svg: DefaultErrorSvg,
  },
});

const ApiError: React.FC<ApiErrorProps> = ({
  error,
  retry,
  className,
  width = 400,
  height = 400,
}) => {
  const { t } = useCommonTranslation();
  const errorConfig = getErrorConfig(t);

  const getErrorInfo = () => {
    if (!error) return errorConfig.default;
    if (error instanceof Error && error.message.includes('Network Error')) {
      return errorConfig.network;
    }
    const status = 'status' in error ? error.status : 'default';
    return errorConfig[status] || errorConfig.default;
  };

  const { title, message, svg } = getErrorInfo();

  return (
    <div
      className={cn(
        'flex h-full min-h-[200px] w-full flex-col items-center justify-center rounded-lg p-6 ',
        className
      )}
    >
      <Image
        src={svg}
        alt={title}
        className="mb-6"
        height={height}
        width={width}
        aria-hidden="true"
      />
      <h2 className="mb-2 mt-4 text-3xl font-semibold text-gray-900 dark:text-gray-800">
        {title}
      </h2>
      <p className="mb-4 text-center text-gray-600 dark:text-gray-600">
        {message}
      </p>
      {retry && (
        <Button
          onClick={retry}
          variant="solid"
          className="bg-primary text-white hover:bg-primary-dark"
        >
          {t('apiError.retryButton')}
        </Button>
      )}
    </div>
  );
};

export default ApiError;
