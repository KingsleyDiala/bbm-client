'use client';

import type { TUser } from '@/data/api/helper/user';
import UserRegistrationForm from './user-registration';

interface CreateUserProps {
  user?: TUser;
  onClose?: () => void;
}

export default function CreateUser({ user, onClose }: CreateUserProps) {
  return (
    <div className="flex max-h-[85vh] min-h-[600px] flex-col">
      <UserRegistrationForm
        user={user}
        onSuccess={onClose}
        onCancel={onClose}
      />
    </div>
  );
}
