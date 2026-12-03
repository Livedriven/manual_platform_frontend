import { useEffect, useState } from 'react';
import { carregarManualCacheFirst } from '../db/database';
import type { ManualCache } from '../types';

export interface EstadoCargaManual {
  manual: ManualCache | null;
  erroCarga: string | null;
  avisoProduto: boolean;
}

/**
 * Carrega o manual do produto indicado na URL (?produto=...) usando estratégia cache-first.
 * Caso o código não exista localmente, sinaliza o aviso e exibe o manual padrão.
 */
export function useManualOffline(): EstadoCargaManual {
  const [manual, setManual] = useState<ManualCache | null>(null);
  const [erroCarga, setErroCarga] = useState<string | null>(null);
  const [avisoProduto, setAvisoProduto] = useState(false);

  useEffect(() => {
    let ativo = true;
    const params = new URLSearchParams(window.location.search);
    const produtoQuery = params.get('produto');

    carregarManualCacheFirst(produtoQuery)
      .then((resultado) => {
        if (!ativo) return;

        setManual(resultado.manual);
        setAvisoProduto(resultado.produtoNaoEncontrado);
      })
      .catch((erro: unknown) => {
        if (!ativo) return;

        const mensagem =
          erro instanceof Error ? erro.message : 'Erro ao carregar manual offline.';
        setErroCarga(mensagem);
      });

    return () => {
      ativo = false;
    };
  }, []);

  return { manual, erroCarga, avisoProduto };
}
