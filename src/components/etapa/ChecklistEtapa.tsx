import { LuCheck } from 'react-icons/lu';
import type { ItemChecklist, RegistroChecklist } from '../../types';

export interface ChecklistEtapaProps {
  itens: ItemChecklist[];
  mapaRegistros: Map<string, RegistroChecklist>;
  totalMarcados: number;
  onAlternarItem: (itemId: string, proximoValor: boolean) => void;
}

/**
 * Formata o horário de registro de um item confirmado para exibição de auditoria local.
 */
function formatarHorarioRegistro(timestamp?: string): string | null {
  if (!timestamp) return null;

  return new Date(timestamp).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Lista interativa de verificação da etapa (RF03).
 * Destaca itens obrigatórios e exibe o horário de confirmação salvo no IndexedDB.
 */
export function ChecklistEtapa({
  itens,
  mapaRegistros,
  totalMarcados,
  onAlternarItem,
}: ChecklistEtapaProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#1F2421] uppercase tracking-wide">
          Confirme para liberar
        </h3>
        <span className="text-xs font-bold text-[#767777]">
          {totalMarcados}/{itens.length}
        </span>
      </div>

      <ul className="flex flex-col gap-2">
        {itens.map((item) => {
          const registro = mapaRegistros.get(item.id);
          const marcado = Boolean(registro?.concluido);
          const horaFormatada = formatarHorarioRegistro(registro?.timestamp);

          const estiloLabel = marcado
            ? 'bg-[#E8F3E8] border-[#2D7A3E] text-[#1F4D2B]'
            : 'bg-[#F2F2F2] border-[#C6C6C7] hover:border-[#767777] text-[#1F2421]';

          const estiloBadgeCritico = marcado
            ? 'bg-[#2D7A3E] text-white'
            : 'bg-[#FFF3E0] text-[#B45309] border border-[#E8890C]/50';

          return (
            <li key={item.id}>
              <label
                className={`flex items-start gap-3 rounded-xl border p-3 transition cursor-pointer select-none ${estiloLabel}`}
              >
                <input
                  type="checkbox"
                  checked={marcado}
                  onChange={(e) => onAlternarItem(item.id, e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#767777] bg-white text-[#2D7A3E] accent-[#2D7A3E] focus:ring-2 focus:ring-[#2D7A3E] cursor-pointer"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-normal leading-snug">{item.texto}</p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    {item.critico && (
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${estiloBadgeCritico}`}
                      >
                        {marcado ? 'Confirmado' : 'Obrigatório'}
                      </span>
                    )}

                    {marcado && horaFormatada && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-[#2D7A3E]">
                        <LuCheck className="w-3 h-3" aria-hidden="true" />
                        <span>{horaFormatada}</span>
                      </span>
                    )}
                  </div>
                </div>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
