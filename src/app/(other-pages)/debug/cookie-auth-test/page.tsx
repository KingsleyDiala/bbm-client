'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import axios from 'axios';

export default function CookieAuthTester() {
  const { data: session } = useSession();
  const [cookies, setCookies] = useState<string[]>([]);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Get all cookies on component mount
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const allCookies = document.cookie
        .split(';')
        .map((cookie) => cookie.trim())
        .filter(
          (cookie) =>
            cookie.startsWith('next-auth') ||
            cookie.startsWith('__Secure-next-auth') ||
            cookie.startsWith('accessToken') ||
            cookie.startsWith('refreshToken')
        );
      setCookies(allCookies);
    }
  }, [session]);

  // Test function to make an authenticated API request
  const testAuthRequest = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      // First ensure session is refreshed
      await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });

      // Now make the API request
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/accounts/profile`,
        {
          withCredentials: true,
        }
      );

      setResponse(res.data);
    } catch (err: any) {
      console.error('API request failed:', err);
      setError(err?.response?.data?.message || err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Cookie Authentication Test</h1>

      <div className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Session Status</h2>
        <div className="rounded bg-gray-100 p-4">
          <p>
            <strong>Authenticated:</strong> {session ? 'Yes' : 'No'}
          </p>
          {session && (
            <pre className="mt-2 max-h-48 overflow-auto rounded bg-gray-200 p-2">
              {JSON.stringify(session, null, 2)}
            </pre>
          )}
        </div>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 text-xl font-semibold">Auth Cookies</h2>
        <div className="rounded bg-gray-100 p-4">
          {cookies.length > 0 ? (
            <ul className="list-disc pl-6">
              {cookies.map((cookie, index) => (
                <li key={index} className="mb-1">
                  {cookie}
                </li>
              ))}
            </ul>
          ) : (
            <p>No auth cookies found</p>
          )}
        </div>
      </div>

      <div className="mb-6">
        <button
          onClick={testAuthRequest}
          disabled={loading}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Testing...' : 'Test API Request with Cookies'}
        </button>
      </div>

      {response && (
        <div className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Response</h2>
          <div className="rounded bg-green-50 p-4">
            <pre className="max-h-64 overflow-auto">
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6">
          <h2 className="mb-2 text-xl font-semibold">Error</h2>
          <div className="rounded bg-red-50 p-4 text-red-700">{error}</div>
        </div>
      )}

      <div className="mt-8 text-sm text-gray-500">
        <h3 className="font-semibold">Debug Information</h3>
        <p className="mt-1">
          API URL: {process.env.NEXT_PUBLIC_API_URL || 'Not configured'}
        </p>
        <p>Environment: {process.env.NODE_ENV}</p>
      </div>
    </div>
  );
}
