export interface BotaoAjudaFlutuanteProps {
  onClick: () => void;
}

/**
 * Botão flutuante fixo no canto inferior direito para abrir o Assistente Técnico
 * a qualquer momento durante a leitura do manual.
 */
export function BotaoAjudaFlutuante({ onClick }: BotaoAjudaFlutuanteProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Abrir Assistente Técnico Ecocaixas"
      className="eco-fab-floating fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-[#1F4D2B] hover:bg-[#2D7A3E] text-white px-4 py-3 text-xs sm:text-sm font-bold border-2 border-white active:scale-95 transition cursor-pointer"
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
      </span>

      <span>Ajuda Técnico</span>
    </button>
  );
}
