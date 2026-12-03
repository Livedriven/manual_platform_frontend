import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { EtapaMontagem, ManualCache, RegistroChecklist } from '../types';

export interface ProgressoManual {
  etapasOrdenadas: EtapaMontagem[];
  etapasConcluidasSet: Set<string>;
  maiorIndiceDesbloqueado: number;
  temProgressoSalvo: boolean;
}

/**
 * Observa os registros do checklist salvos no IndexedDB (Dexie) para a sessão atual
 * e calcula quais etapas estão concluídas e até qual etapa o usuário pode avançar (RF03).
 */
export function useProgressoManual(
  manual: ManualCache | null,
  sessaoId: string
): ProgressoManual {
  // Consulta reativa no Dexie: atualiza automaticamente ao marcar/desmarcar itens
  const registrosSessao = useLiveQuery(
    () => {
      if (!manual) {
        return Promise.resolve([] as RegistroChecklist[]);
      }

      return db.registros
        .where('sessaoId')
        .equals(sessaoId)
        .filter((registro) => registro.produtoId === manual.produtoId && registro.concluido)
        .toArray();
    },
    [sessaoId, manual?.produtoId]
  );

  // Garante a exibição das etapas sempre na ordem numérica definida no JSON
  const etapasOrdenadas = useMemo(() => {
    if (!manual) return [];
    return [...manual.etapas].sort((a, b) => a.ordem - b.ordem);
  }, [manual]);

  // Verifica quais etapas tiveram todos os itens críticos marcados e libera a próxima etapa
  const { etapasConcluidasSet, maiorIndiceDesbloqueado } = useMemo(() => {
    const itensConcluidos = new Set(
      (registrosSessao ?? []).map((registro) => `${registro.etapaId}::${registro.itemId}`)
    );

    const etapasOk = new Set<string>();

    for (const etapa of etapasOrdenadas) {
      const criticosOk = etapa.checklist
        .filter((item) => item.critico)
        .every((item) => itensConcluidos.has(`${etapa.id}::${item.id}`));

      if (criticosOk) {
        etapasOk.add(etapa.id);
      }
    }

    // Desbloqueia sequencialmente até a primeira etapa ainda pendente
    let indiceDesbloqueado = 0;

    for (let i = 0; i < etapasOrdenadas.length - 1; i++) {
      const etapa = etapasOrdenadas[i];
      if (!etapa || !etapasOk.has(etapa.id)) break;
      indiceDesbloqueado = i + 1;
    }

    return {
      etapasConcluidasSet: etapasOk,
      maiorIndiceDesbloqueado: indiceDesbloqueado,
    };
  }, [etapasOrdenadas, registrosSessao]);

  return {
    etapasOrdenadas,
    etapasConcluidasSet,
    maiorIndiceDesbloqueado,
    temProgressoSalvo: (registrosSessao?.length ?? 0) > 0,
  };
}
