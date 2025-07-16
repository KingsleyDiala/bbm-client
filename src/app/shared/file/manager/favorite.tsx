'use client';

import { ActionIcon } from '@/components/ui/action-icon';
import { PiStar, PiStarFill } from 'react-icons/pi';

interface FavoriteProps {
  isFavorite: boolean;
}
export default function Favorite(props: FavoriteProps) {
  return (
    <ActionIcon variant="text" title={'Favorite'}>
      {props.isFavorite ? (
        <PiStarFill className="h-5 w-5 fill-orange text-orange" />
      ) : (
        <PiStar className="h-5 w-5 text-gray-500" />
      )}
    </ActionIcon>
  );
}
