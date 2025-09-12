# Token Refresh Manager Implementation

## Overview

This document outlines the implementation of a robust, production-ready token refresh mechanism for the BBM Next.js application. The solution prevents race conditions during concurrent API requests and ensures seamless authentication token management.

## Architecture

### Core Components

1. **TokenRefreshManager** (`src/utils/token-refresh-manager.ts`)

   - Singleton pattern for centralized token management
   - Race condition prevention through queue system
   - Cookie-based token extraction from backend responses
   - Integration with NextAuth session management

2. **Updated API Core** (`src/utils/api-core.ts`)

   - Simplified token handling using TokenRefreshManager
   - Automatic token refresh on 401 errors
   - Consistent Authorization header management across all API calls

3. **Simplified NextAuth Configuration** (`src/app/api/auth/[...nextauth]/auth-options.ts`)

   - **JWT Callback made read-only** - no longer handles token refresh
   - **Removed duplicate refresh logic** that caused race conditions
   - Clean separation of concerns: NextAuth handles session, TokenRefreshManager handles refresh

4. **Enhanced NextAuth Types** (`types/next-auth.d.ts`)
   - Added `expiresAt` property to Session interface
   - Type safety for token expiration handling

## Key Features

### Race Condition Prevention

- **Queue System**: When multiple concurrent requests encounter expired tokens, only one refresh operation executes
- **Promise Sharing**: Subsequent requests wait for the ongoing refresh to complete
- **Request Queuing**: Failed requests are queued and retried with new tokens

### Cookie-Based Authentication

- **Backend Integration**: Tokens are extracted from `Set-Cookie` headers (not response body)
- **HttpOnly Cookies**: Secure token storage that can't be accessed by client-side JavaScript
- **Automatic Header Management**: Bearer tokens automatically added to Authorization headers

### Session Management

- **NextAuth Integration**: Works seamlessly with existing NextAuth setup
- **Read-Only JWT Callback**: NextAuth JWT callback is now read-only, preventing race conditions
- **Single Source of Truth**: TokenRefreshManager is the only place where token refresh happens
- **Automatic Logout**: Redirects to sign-in page when refresh fails

## Architectural Decision: Simplified NextAuth JWT Callback

**Problem Solved**: The original implementation had duplicate token refresh logic in both the NextAuth JWT callback and the API interceptors, causing:

- Race conditions between concurrent refresh attempts
- Inconsistent token state between NextAuth session and API layer
- Complex debugging scenarios

**Solution**: Made the NextAuth JWT callback **read-only**:

```typescript
async jwt({ token, user, account }) {
  if (account && user) {
    // First-time login only - store initial tokens
    return { ...token, accessToken, refreshToken, expiresAt, user };
  }

  // For subsequent requests, return token as-is
  // Token refresh is now handled by TokenRefreshManager in the API layer
  return token;
}
```

**Benefits**:

- **Single Responsibility**: NextAuth manages sessions, TokenRefreshManager handles refresh
- **No Race Conditions**: Only one system can refresh tokens
- **Simplified Debugging**: Clear flow of token refresh in API layer only

## Implementation Details

### TokenRefreshManager Class

```typescript
class TokenRefreshManager {
  private static instance: TokenRefreshManager;
  private refreshPromise: Promise<TokenData | null> | null = null;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: TokenData | null) => void;
    reject: (error?: any) => void;
  }> = [];

  // Main entry point for getting valid tokens
  async getValidToken(): Promise<string | null>;

  // Handles the refresh process with queue management
  async refreshToken(): Promise<TokenData | null>;

  // Actual token refresh implementation
  private async performTokenRefresh(): Promise<TokenData | null>;
}
```

### API Integration

The axios interceptors have been simplified:

**Request Interceptor:**

```typescript
// Use TokenRefreshManager to get valid token (handles refresh if needed)
const token = await tokenRefreshManager.getValidToken();
if (token) {
  config.headers['Authorization'] = `Bearer ${token}`;
}
```

**Response Interceptor:**

```typescript
// Handle 401 errors with automatic retry
if (error.response?.status === 401 && !originalRequest._retry) {
  const newToken = await tokenRefreshManager.getValidToken();
  if (newToken) {
    originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
    return this.api(originalRequest);
  }
}
```

## Benefits

### Production Readiness

- **Scalable**: Handles high-concurrency scenarios without duplicate refresh requests
- **Robust**: Graceful error handling with fallback to logout
- **Secure**: Cookie-based token storage prevents XSS attacks
- **Performance**: Minimizes API calls through intelligent queueing

### Developer Experience

- **Transparent**: No changes required to existing API helper files
- **Consistent**: All API calls use the same authentication pattern
- **Type Safe**: Full TypeScript support with proper interfaces
- **Maintainable**: Clean separation of concerns between auth and API logic

### Race Condition Solution

- **Single Source of Truth**: Only one refresh operation can run at a time
- **Request Synchronization**: Multiple concurrent requests share the same refresh promise
- **Queue Processing**: Failed requests are automatically retried with fresh tokens
- **State Management**: Proper cleanup after successful/failed refresh operations

## Usage

The TokenRefreshManager works automatically behind the scenes. All existing API calls continue to work without changes:

```typescript
// Existing API calls work unchanged
const response = await accountApi.students.getStudents();

// TokenRefreshManager automatically:
// 1. Checks if token is expired
// 2. Refreshes token if needed (only once for concurrent requests)
// 3. Adds Authorization header
// 4. Retries failed requests with new token
```

## Configuration

### Environment Variables

- `NEXT_PUBLIC_API_URL`: Backend API base URL (required)
- Backend must support `/accounts/refresh-token` endpoint

### Backend Requirements

- Refresh endpoint must return tokens in `Set-Cookie` headers
- Tokens should be named `accessToken` and `refreshToken`
- Response format: `Set-Cookie: accessToken=...; refreshToken=...`

## Testing Strategy

The implementation has been designed for testability:

- Singleton pattern allows state reset in tests
- Mock-friendly interface for unit testing
- Race condition scenarios can be simulated with concurrent calls

## Migration Notes

### Changes Made

1. **Removed session caching** from ApiCore (now handled by TokenRefreshManager)
2. **Simplified interceptors** to use centralized token management
3. **Enhanced type safety** with proper Session interface
4. **Maintained backward compatibility** - all existing API calls continue to work

### No Breaking Changes

- All existing API helper files continue to work unchanged
- NextAuth configuration remains the same
- Component-level code requires no modifications
- Environment variables remain the same

## Monitoring and Debugging

The implementation includes comprehensive logging:

- Token refresh attempts and results
- Queue processing status
- Error scenarios and fallbacks
- Session update notifications

Console logs help with debugging:

```text
🔄 Token refresh failed, redirecting to login
❌ Authentication refresh failed: [error details]
Updating NextAuth session with new tokens: { expiresAt: ... }
```

## Future Enhancements

Potential improvements:

1. **Metrics Collection**: Track refresh frequency and success rates
2. **Progressive Backoff**: Add retry logic with exponential backoff
3. **Token Preemptive Refresh**: Refresh tokens before they expire
4. **Multiple Token Support**: Handle different token types (admin, user, etc.)

This implementation provides a solid foundation for production deployment while maintaining simplicity and developer productivity.
