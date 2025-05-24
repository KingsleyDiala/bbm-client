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

interface ApiErrorProps {
  error: Error | { status: number; message?: string } | null;
  retry?: () => void;
  className?: string;
  width?: number;
  height?: number;
}

const errorConfig: Record<
  number | string,
  { title: string; message: string; svg: string }
> = {
  400: {
    title: 'Schlechte Anfrage',
    message:
      'Die Anfrage war ungültig. Bitte überprüfe deine Eingabe und versuche es erneut.',
    svg: BadRequestSvg,
  },
  401: {
    title: 'Nicht autorisiert',
    message:
      'Du musst dich einloggen, um auf diese Ressource zugreifen zu können. Bitte melde dich an.',
    svg: UnauthorizedSvg,
  },
  403: {
    title: 'Verboten',
    message: 'Du hast keine Berechtigung, auf diese Ressource zuzugreifen.',
    svg: ForbiddenSvg,
  },
  404: {
    title: 'Nicht gefunden',
    message: 'Die angeforderte Ressource konnte nicht gefunden werden.',
    svg: NotFoundSvg,
  },
  429: {
    title: 'Zu viele Anfragen',
    message:
      'Du hast das Tempolimit erreicht. Bitte warte einen Moment und versuche es erneut.',
    svg: TooManyRequestsSvg,
  },
  500: {
    title: 'Server-Fehler',
    message:
      'Auf unserer Seite ist etwas schief gelaufen. Bitte versuche es später noch einmal.',
    svg: ServerErrorSvg,
  },
  503: {
    title: 'Service nicht verfügbar',
    message:
      'Der Dienst ist vorübergehend nicht verfügbar. Bitte versuche es später noch einmal.',
    svg: ServiceUnavailableSvg,
  },
  network: {
    title: 'Netzwerkfehler',
    message:
      'Es kann keine Verbindung zum Server hergestellt werden. Bitte überprüfe deine Internetverbindung.',
    svg: NetworkErrorSvg,
  },
  default: {
    title: 'Unerwarteter Fehler',
    message:
      'Es ist ein unerwarteter Fehler aufgetreten. Bitte versuche es noch einmal.',
    svg: DefaultErrorSvg,
  },
};

const ApiError: React.FC<ApiErrorProps> = ({
  error,
  retry,
  className,
  width = 400,
  height = 400,
}) => {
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
          Erneute Versuche
        </Button>
      )}
    </div>
  );
};

export default ApiError;
