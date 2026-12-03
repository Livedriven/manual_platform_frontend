import type { EtapaMontagem } from '../types';

export interface BarraProgressoEtapasProps {
  etapas: EtapaMontagem[];
  etapaAtual: EtapaMontagem;
  indiceAtual: number;
  etapasConcluidasSet: Set<string>;
  maiorIndiceDesbloqueado: number;
  onSelecionarEtapa: (indice: number) => void;
}

/**
 * Barra de progresso segmentada exibida no topo do guia passo a passo.
 * Permite saltar rapidamente para qualquer etapa já desbloqueada.
 */
export function BarraProgressoEtapas({
  etapas,
  etapaAtual,
  indiceAtual,
  etapasConcluidasSet,
  maiorIndiceDesbloqueado,
  onSelecionarEtapa,
}: BarraProgressoEtapasProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-[#2D7A3E]">
          Passo {etapaAtual.ordem} de {etapas.length}
        </span>

        <span className="text-[#767777] font-medium truncate max-w-[65%]">
          {etapaAtual.titulo}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {etapas.map((etapa, indice) => {
          const ativa = indice === indiceAtual;
          const acessivel = indice <= maiorIndiceDesbloqueado;
          const concluida = etapasConcluidasSet.has(etapa.id);

          let estiloBarra = 'bg-[#E2E2E2] cursor-not-allowed';
          if (ativa) {
            estiloBarra = 'bg-[#1F4D2B]';
          } else if (concluida || acessivel) {
            estiloBarra = 'bg-[#2D7A3E] cursor-pointer';
          }

          return (
            <button
              key={etapa.id}
              type="button"
              disabled={!acessivel}
              onClick={() => onSelecionarEtapa(indice)}
              aria-label={`Ir para etapa ${etapa.ordem}`}
              className={`h-2 rounded-full transition-all ${estiloBarra}`}
            />
          );
        })}
      </div>
    </div>
  );
}
