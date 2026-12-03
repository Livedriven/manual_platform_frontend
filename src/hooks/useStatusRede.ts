import { useEffect, useState } from 'react';

/**
 * Monitora em tempo real se o navegador está conectado à internet.
 * Útil para indicar visualmente o modo offline-first no cabeçalho.
 */
export function useStatusRede(): boolean {
  const [online, setOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const marcarOnline = () => setOnline(true);
    const marcarOffline = () => setOnline(false);

    window.addEventListener('online', marcarOnline);
    window.addEventListener('offline', marcarOffline);

    return () => {
      window.removeEventListener('online', marcarOnline);
      window.removeEventListener('offline', marcarOffline);
    };
  }, []);

  return online;
}
