import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

/** Fire `onSync` when the app returns to the foreground (or the web tab becomes visible). */
export function useForegroundSync(onSync: () => void): void {
  useEffect(() => {
    const appSub = AppState.addEventListener('change', (next) => {
      if (next === 'active') onSync();
    });

    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return () => appSub.remove();
    }

    const onVisible = () => {
      if (document.visibilityState === 'visible') onSync();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      appSub.remove();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [onSync]);
}
