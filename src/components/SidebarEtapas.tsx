import { LuArrowLeft, LuCircleCheck, LuCircleDot, LuLock } from 'react-icons/lu';
import type { EtapaMontagem } from '../types';

export interface SidebarEtapasProps {
  etapas: EtapaMontagem[];
  indiceAtual: number;
  etapasConcluidasSet: Set<string>;
  maiorIndiceDesbloqueado: number;
  onSelecionarEtapa: (indice: number) => void;
  onVoltarCapa: () => void;
}

/**
 * Menu lateral exibido em telas grandes (desktop) listando todas as etapas,
 * seu status (concluída, disponível ou bloqueada) e o atalho para voltar à capa.
 */
export function SidebarEtapas({
  etapas,
  indiceAtual,
  etapasConcluidasSet,
  maiorIndiceDesbloqueado,
  onSelecionarEtapa,
  onVoltarCapa,
}: SidebarEtapasProps) {
  return (
    <aside className="hidden lg:flex lg:col-span-3 flex-col gap-2 rounded-2xl bg-[#F2F2F2] border border-[#C6C6C7] p-3.5">
      <div className="flex items-center justify-between px-1 pb-1">
        <span className="text-xs font-bold text-[#1F2421] uppercase tracking-wide">
          Etapas
        </span>

        <span className="text-xs font-bold text-[#767777]">
          {etapasConcluidasSet.size}/{etapas.length}
        </span>
      </div>

      {etapas.map((etapa, indice) => {
        const ativa = indice === indiceAtual;
        const acessivel = indice <= maiorIndiceDesbloqueado;
        const concluida = etapasConcluidasSet.has(etapa.id);

        let estiloBotao = 'bg-[#E2E2E2] border-transparent text-[#767777] cursor-not-allowed';
        if (ativa) {
          estiloBotao = 'bg-[#E8F3E8] border-[#1F4D2B] text-[#1F4D2B]';
        } else if (acessivel) {
          estiloBotao =
            'bg-white border-[#C6C6C7] text-[#1F2421] hover:border-[#2D7A3E] cursor-pointer';
        }

        return (
          <button
            key={etapa.id}
            type="button"
            disabled={!acessivel}
            onClick={() => onSelecionarEtapa(indice)}
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-bold border transition ${estiloBotao}`}
          >
            <span className="shrink-0" aria-hidden="true">
              {concluida ? (
                <LuCircleCheck className="w-4 h-4 text-[#2D7A3E]" />
              ) : acessivel ? (
                <LuCircleDot className="w-4 h-4 text-[#1F4D2B]" />
              ) : (
                <LuLock className="w-4 h-4 text-[#767777]" />
              )}
            </span>

            <span className="truncate">
              {etapa.ordem}. {etapa.titulo.split(',')[0]}
            </span>
          </button>
        );
      })}

      <button
        type="button"
        onClick={onVoltarCapa}
        className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#1F4D2B] hover:underline text-left px-1 cursor-pointer"
      >
        <LuArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Ver resumo do produto</span>
      </button>
    </aside>
  );
}
