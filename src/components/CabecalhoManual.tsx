import { LuBox, LuHeadphones } from 'react-icons/lu';

export interface CabecalhoManualProps {
  online: boolean;
  onVoltarCapa: () => void;
  onAbrirChat: () => void;
}

/**
 * Barra superior fixa com identidade visual da Ecocaixas,
 * indicador de disponibilidade offline e atalho rápido para o assistente técnico.
 */
export function CabecalhoManual({
  online,
  onVoltarCapa,
  onAbrirChat,
}: CabecalhoManualProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#1F4D2B] text-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Botão da marca para retornar à capa do manual */}
        <button
          type="button"
          onClick={onVoltarCapa}
          className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer group"
        >
          <span className="h-8 w-8 shrink-0 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center">
            <LuBox className="w-4 h-4" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-sm sm:text-base tracking-tight">
                Ecocaixas
              </span>
              <span className="hidden sm:inline text-xs text-[#DDE5DA]">
                Guia de Montagem
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-[#DDE5DA]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  online ? 'bg-emerald-300' : 'bg-amber-300'
                }`}
              />
              <span>{online ? 'Offline pronto (Dexie)' : 'Modo Offline ativo'}</span>
            </div>
          </div>
        </button>

        {/* Atalho superior para abrir a gaveta do chatbot */}
        <button
          type="button"
          onClick={onAbrirChat}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#E8F3E8] hover:bg-white text-[#1F4D2B] px-3.5 py-1.5 text-xs font-bold shadow-xs active:scale-95 transition cursor-pointer"
        >
          <LuHeadphones className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Preciso de ajuda</span>
        </button>
      </div>
    </header>
  );
}
