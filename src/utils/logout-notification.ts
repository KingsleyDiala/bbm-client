// Logout notification service
// This service provides a way to show logout notifications without directly coupling
// the API core to React hooks

type LogoutNotificationCallback = () => void;

class LogoutNotificationService {
  private callback: LogoutNotificationCallback | null = null;

  // Register the notification callback (should be called once in the app)
  registerCallback(callback: LogoutNotificationCallback) {
    this.callback = callback;
  }

  // Trigger the logout notification
  showLogoutNotification() {
    if (this.callback) {
      this.callback();
    } else {
      console.warn('Logout notification callback not registered');
    }
  }

  // Clear the callback
  clearCallback() {
    this.callback = null;
  }
}

// Export a singleton instance
export const logoutNotificationService = new LogoutNotificationService();
