import { signOut } from 'next-auth/react';
import toast from 'react-hot-toast';
import { ApiCore } from '@/utils/api-core';
import { Button } from '@/components/ui/button';

const api = new ApiCore();

const SignOut = () => {
  const handleSignOut = async () => {
    try {
      const res = await api.create('/auth/logout', {});
      res.status === 200 && await signOut({ redirect: true });

    } catch (error:any) {
      // Handle sign-out error
      console.error('Error signing out:', error);
      toast.error(error?.response?.data?.message || error.message);
    }
  };

  return (
    <Button
      className="h-auto w-full justify-start p-0 font-medium text-gray-700 outline-none focus-within:text-gray-600 hover:text-gray-900 focus-visible:ring-0"
      variant="text"
      onClick={() => handleSignOut()}
    >
      Sign Out
    </Button>
  );
};

export default SignOut;
