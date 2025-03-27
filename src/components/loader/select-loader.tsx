import cn from '@/utils/class-names';
import { Skeleton } from '@/components/ui/skeleton';

interface SelectLoaderProps {
  className?: string;
  label?: string;
}

export default function SelectLoader({ className, label }: SelectLoaderProps) {
  return (
    <div className={cn(className)}>
      {label ? (
        <p className="mb-1.5">{label}</p>
      ) : (
        <Skeleton className="mb-1.5 h-4 w-28 rounded" />
      )}
      <Skeleton className="h-10 w-full rounded" />
    </div>
  );
}
