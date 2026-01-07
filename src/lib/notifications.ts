export function isNotificationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'Notification' in window && 'serviceWorker' in navigator;
}

export function isIOSDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as Window & { MSStream?: unknown }).MSStream;
}

export function isPWAInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches ||
         (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  
  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (error) {
    console.error('Failed to request notification permission:', error);
    return false;
  }
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function scheduleNotification(
  title: string,
  options: NotificationOptions,
  delayMs?: number
): Promise<void> {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return;
  
  const showNotification = () => {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SHOW_NOTIFICATION',
        payload: { title, options }
      });
    } else {
      new Notification(title, options);
    }
  };
  
  if (delayMs) {
    setTimeout(showNotification, delayMs);
  } else {
    showNotification();
  }
}

export function setReminderTime(time: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('annie-reminder-time', time);
}

export function getReminderTime(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('annie-reminder-time');
}
