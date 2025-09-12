'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';

export default function ProtectedPage() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    router.push('/auth/simple-login');
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.push('/auth/simple-login');
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md rounded-lg bg-white p-6 shadow-md">
        <h1 className="mb-4 text-2xl font-bold text-gray-900">
          Protected Page
        </h1>

        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-medium text-gray-700">User Info:</h2>
            <div className="mt-2 text-sm text-gray-600">
              <p>
                <strong>Email:</strong> {user?.email}
              </p>
              <p>
                <strong>Name:</strong> {user?.name}
              </p>
              <p>
                <strong>Entity Type:</strong> {user?.entityType}
              </p>
              <p>
                <strong>Entity ID:</strong> {user?.entityId}
              </p>
              <p>
                <strong>Permissions:</strong> {user?.permissions?.length || 0}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
