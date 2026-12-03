import { LuChevronRight } from 'react-icons/lu';

const DUVIDAS_RAPIDAS = [
  'O cano não encaixa no furo ou está desalinhado',
  'Posso ligar máquina de lavar ou água da chuva?',
  'Qual a declividade dos tubos e lado da entrada?',
  'Posso chumbar a tampa com argamassa?',
  'Tenho 3 cozinhas na obra, essa caixa atende?',
];

export interface DuvidasRapidasProps {
  desabilitado: boolean;
  onSelecionarDuvida: (duvida: string) => void;
}

/**
 * Lista vertical de perguntas frequentes em obra para envio com um toque.
 */
export function DuvidasRapidas({ desabilitado, onSelecionarDuvida }: DuvidasRapidasProps) {
  return (
    <div className="eco-enter flex flex-col gap-2 pb-2 border-b border-[#E2E2E2]">
      <p className="text-sm font-bold text-[#1F2421] font-heading">
        Qual é a dúvida na obra?
      </p>

      <div className="flex flex-col gap-2">
        {DUVIDAS_RAPIDAS.map((duvida) => (
          <button
            key={duvida}
            type="button"
            disabled={desabilitado}
            onClick={() => onSelecionarDuvida(duvida)}
            className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[#C6C6C7] bg-[#F2F2F2] hover:bg-[#E8F3E8] hover:border-[#2D7A3E] px-4 py-3 text-left text-xs sm:text-sm font-bold text-[#1F2421] transition disabled:opacity-50 cursor-pointer"
          >
            <span className="leading-snug">{duvida}</span>
            <LuChevronRight
              className="w-4 h-4 text-[#767777] shrink-0"
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
