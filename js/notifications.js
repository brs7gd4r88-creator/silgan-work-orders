import { supabase } from './supabase-client.js';
import { getCurrentUser } from './state.js';

// To enable push notifications, generate VAPID keys:
//   npx web-push generate-vapid-keys
// Then paste the public key here:
const VAPID_PUBLIC_KEY = '';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function initNotifications() {
  if (!('serviceWorker' in navigator)) {
    console.log('Service workers not supported');
    return;
  }

  try {
    const registration = await navigator.serviceWorker.register('/sw.js');
    console.log('Service worker registered');

    // Skip push subscription if no VAPID key configured
    if (!VAPID_PUBLIC_KEY || !('PushManager' in window)) {
      console.log('Push notifications not configured (no VAPID key)');
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.log('Notification permission denied');
      return;
    }

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
    });

    const user = getCurrentUser();
    if (user) {
      const subJson = subscription.toJSON();
      await supabase.from('push_subscriptions').upsert({
        person_name: user.title ? `${user.name} (${user.title})` : user.name,
        person_group: user.group,
        endpoint: subJson.endpoint,
        p256dh: subJson.keys.p256dh,
        auth: subJson.keys.auth
      }, { onConflict: 'endpoint' });

      console.log('Push subscription saved');
    }
  } catch (err) {
    console.error('Failed to init notifications:', err);
  }
}
