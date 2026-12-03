import { useEffect, useState } from 'react';

/**
 * Gera uma ObjectURL temporária para um Blob em cache offline
 * e garante a revogação automática na desmontagem para evitar vazamento de memória.
 */
export function useBlobUrl(blob: Blob | undefined, chaveDependencia: string): string | null {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!blob) {
      setBlobUrl(null);
      return;
    }

    const urlGerada = URL.createObjectURL(blob);
    setBlobUrl(urlGerada);

    return () => {
      URL.revokeObjectURL(urlGerada);
    };
  }, [blob, chaveDependencia]);

  return blobUrl;
}
