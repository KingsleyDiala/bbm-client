import cn from '@/utils/class-names';
import { Text } from '@/components/ui/text';
import { Avatar, AvatarProps } from '@/components/ui/avatar';

interface AvatarCardProps {
  src: string | React.ReactNode;
  name: string;
  className?: string;
  description?: string;
  avatarProps?: AvatarProps;
  badge?: React.ReactNode;
}

export default function AvatarCard({
  src,
  name,
  className,
  description,
  avatarProps,
  badge,
}: AvatarCardProps) {
  return (
    <figure className={cn('flex items-center gap-3', className)}>
      {typeof src === 'string' ? (
        <Avatar name={name} src={src} {...avatarProps} />
      ) : (
        src
      )}
      <figcaption className="grid gap-0.5">
        <Text className="font-lexend text-sm font-medium text-gray-900 dark:text-gray-700">
          <span>
            {name} {badge}
          </span>
        </Text>
        {description && (
          <Text className="text-[13px] text-gray-500">{description}</Text>
        )}
      </figcaption>
    </figure>
  );
}
