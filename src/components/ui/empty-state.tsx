import { PiTray } from 'react-icons/pi';
import cn from '@/utils/class-names';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 text-center',
        className
      )}
    >
      {icon || <PiTray className="mb-3 h-10 w-10 text-gray-300" />}
      <h4 className="text-sm font-semibold text-gray-500">{title}</h4>
      {description && (
        <p className="mt-1 text-xs text-gray-400">{description}</p>
      )}
    </div>
  );
}
