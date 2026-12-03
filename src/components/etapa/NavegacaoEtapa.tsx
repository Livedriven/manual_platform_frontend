import { LuArrowLeft, LuArrowRight, LuCheck, LuLock } from 'react-icons/lu';

export interface NavegacaoEtapaProps {
  quantidadePendentesCriticos: number;
  ehPrimeira: boolean;
  ehUltima: boolean;
  etapaFinalConcluida: boolean;
  shakeLock: boolean;
  onAnterior: () => void;
  onProxima: () => void;
  onTentativaBloqueada: () => void;
}

/**
 * Faixa de status da trava crítica (RF03) acompanhada dos botões Voltar / Próximo passo.
 */
export function NavegacaoEtapa({
  quantidadePendentesCriticos,
  ehPrimeira,
  ehUltima,
  etapaFinalConcluida,
  shakeLock,
  onAnterior,
  onProxima,
  onTentativaBloqueada,
}: NavegacaoEtapaProps) {
  const bloqueado = quantidadePendentesCriticos > 0;
  const textoItem = quantidadePendentesCriticos === 1 ? 'item obrigatório' : 'itens obrigatórios';

  let rotuloBotaoAvancar = 'Próximo passo';
  if (ehUltima) {
    rotuloBotaoAvancar = etapaFinalConcluida ? 'Montagem concluída' : 'Concluir montagem';
  }

  return (
    <>
      {/* Indicador de bloqueio ou liberação da etapa */}
      {bloqueado ? (
        <div
          className={`rounded-xl border border-[#B33A3A]/40 bg-[#FFEDEA] px-3.5 py-2.5 text-xs text-[#8C2424] flex items-center gap-2 ${
            shakeLock ? 'eco-lock-shake' : ''
          }`}
        >
          <LuLock className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Marque {quantidadePendentesCriticos} {textoItem} para liberar o próximo passo.
          </span>
        </div>
      ) : (
        <div className="rounded-xl border border-[#2D7A3E]/40 bg-[#E8F3E8] px-3.5 py-2.5 text-xs text-[#1F4D2B] font-bold flex items-center gap-2">
          <LuCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {ehUltima && etapaFinalConcluida
              ? 'Instalação concluída e registrada offline neste aparelho!'
              : 'Etapa validada! Pronto para avançar.'}
          </span>
        </div>
      )}

      {/* Botões de navegação inferior */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onAnterior}
          disabled={ehPrimeira}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-[#C6C6C7] bg-[#F2F2F2] hover:bg-[#E2E2E2] text-sm font-bold text-[#334155] disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
        >
          <LuArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar</span>
        </button>

        {bloqueado ? (
          <button
            type="button"
            onClick={onTentativaBloqueada}
            className="flex-1 px-4 py-3 rounded-xl bg-[#E2E2E2] border border-[#C6C6C7] text-sm font-bold text-[#767777] cursor-not-allowed transition"
          >
            Marque os itens para continuar
          </button>
        ) : (
          <button
            type="button"
            onClick={onProxima}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#2D7A3E] hover:bg-[#1F4D2B] text-white text-sm font-bold shadow-sm active:scale-[0.99] transition cursor-pointer"
          >
            {ehUltima && <LuCheck className="w-4 h-4" aria-hidden="true" />}
            <span>{rotuloBotaoAvancar}</span>
            {!ehUltima && <LuArrowRight className="w-4 h-4" aria-hidden="true" />}
          </button>
        )}
      </div>
    </>
  );
}
