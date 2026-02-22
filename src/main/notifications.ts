import { Notification, ipcMain } from 'electron';

// Keep references to prevent garbage collection
const activeNotifications: Notification[] = [];

export function setupNotifications(): void {
  ipcMain.on(
    'send-notification',
    (_event, { title, body }: { title: string; body: string }) => {
      showNotification(title, body);
    }
  );
}

export function showNotification(title: string, body: string): void {
  if (!Notification.isSupported()) return;

  const notification = new Notification({ title, body });
  activeNotifications.push(notification);
  notification.show();

  // Clean up after 30 seconds
  setTimeout(() => {
    const idx = activeNotifications.indexOf(notification);
    if (idx !== -1) activeNotifications.splice(idx, 1);
  }, 30000);
}
