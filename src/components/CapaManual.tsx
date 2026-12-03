import type { IconType } from 'react-icons';
import {
  LuArrowRight,
  LuCircleCheck,
  LuClock,
  LuConstruction,
  LuTriangleAlert,
  LuWrench,
} from 'react-icons/lu';
import type { ManualCache } from '../types';

export interface CapaManualProps {
  manual: ManualCache;
  totalEtapas: number;
  temProgressoSalvo: boolean;
  maiorIndiceDesbloqueado: number;
  onIniciarDoComeco: () => void;
  onContinuarOndeParei: () => void;
}

interface CardResumo {
  rotulo: string;
  valor: string;
  Icone: IconType;
  destaqueAlerta?: boolean;
}

const CARDS_RESUMO: CardResumo[] = [
  { rotulo: 'Tempo estimado', valor: '~1h30', Icone: LuClock },
  { rotulo: 'Ferramentas', valor: 'Nível, pá, areia e canos', Icone: LuWrench },
  {
    rotulo: 'Peça pesada',
    valor: '85 kg (2 pessoas)',
    Icone: LuTriangleAlert,
    destaqueAlerta: true,
  },
];

/**
 * Tela inicial (capa) do guia interativo.
 * Apresenta a imagem do produto, resumo de tempo/ferramentas/peso e os botões para iniciar ou retomar.
 */
export function CapaManual({
  manual,
  totalEtapas,
  temProgressoSalvo,
  maiorIndiceDesbloqueado,
  onIniciarDoComeco,
  onContinuarOndeParei,
}: CapaManualProps) {
  const imagemPrincipal = manual.imagensReferencia?.[0]?.url ?? '/imagens/image.png';
  const normaPrincipal = manual.normas.codigo.split('/')[0]?.trim() ?? manual.normas.codigo;

  return (
    <section className="eco-enter grid grid-cols-1 md:grid-cols-12 gap-6 items-center py-2 sm:py-6">
      {/* Ilustração principal do produto */}
      <div className="md:col-span-5">
        <div className="rounded-3xl bg-[#F2F2F2] border border-[#C6C6C7] p-4 sm:p-6 flex items-center justify-center shadow-xs">
          <div className="w-full rounded-2xl bg-white border border-[#E2E2E2] p-4 flex items-center justify-center">
            <img
              src={imagemPrincipal}
              alt={manual.nome}
              className="max-h-60 w-auto object-contain"
            />
          </div>
        </div>
      </div>

      {/* Informações gerais e chamadas para ação */}
      <div className="md:col-span-7 flex flex-col gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3E8] text-[#1F4D2B] px-3 py-1 text-xs font-bold">
            <LuCircleCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Produto identificado</span>
          </span>

          <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold text-[#1F4D2B] leading-tight">
            {manual.nome}
          </h1>

          <p className="mt-1.5 text-sm text-[#767777]">
            {normaPrincipal} • Siga as {totalEtapas} etapas para instalar enterrada sem vazamentos.
          </p>
        </div>

        {/* Grade com os 3 cards de resumo técnico */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {CARDS_RESUMO.map(({ rotulo, valor, Icone, destaqueAlerta }) => {
            const estiloCard = destaqueAlerta
              ? 'bg-[#FFF3E0] border-[#E8890C]'
              : 'bg-[#F2F2F2] border-[#C6C6C7]';

            const estiloRotulo = destaqueAlerta ? 'text-[#B45309]' : 'text-[#2D7A3E]';
            const estiloValor = destaqueAlerta ? 'text-[#5C3A05]' : 'text-[#1F2421]';

            return (
              <div key={rotulo} className={`rounded-2xl border p-3.5 ${estiloCard}`}>
                <span className={`text-[11px] font-bold flex items-center gap-1.5 ${estiloRotulo}`}>
                  <Icone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{rotulo}</span>
                </span>
                <p className={`mt-1 text-sm font-bold ${estiloValor}`}>{valor}</p>
              </div>
            );
          })}
        </div>

        {/* Botões principais de início ou retomada */}
        <div className="flex flex-wrap items-center gap-4 pt-1">
          <button
            type="button"
            onClick={onIniciarDoComeco}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#2D7A3E] hover:bg-[#1F4D2B] text-white text-sm font-bold shadow-sm active:scale-[0.99] transition cursor-pointer"
          >
            <span>Começar a montagem</span>
            <LuArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {temProgressoSalvo && (
            <button
              type="button"
              onClick={onContinuarOndeParei}
              className="text-sm font-bold text-[#1F4D2B] underline underline-offset-4 hover:text-[#2D7A3E] transition cursor-pointer"
            >
              Já comecei, continuar de onde parei (Etapa {maiorIndiceDesbloqueado + 1})
            </button>
          )}
        </div>

        {/* Aviso resumido sobre as dimensões da vala */}
        <div className="rounded-2xl bg-[#F2F2F2] border border-[#C6C6C7] p-3.5 flex items-center gap-3">
          <span className="h-10 w-10 shrink-0 rounded-xl bg-white border border-[#C6C6C7] text-[#1F4D2B] flex items-center justify-center">
            <LuConstruction className="w-5 h-5" aria-hidden="true" />
          </span>

          <div className="text-xs text-[#4A4D4A] leading-snug">
            <strong className="text-[#1F2421] block">
              Instalação subterrânea (Vala 30 × 60 cm)
            </strong>
            Profundidade de 58–60 cm com folga lateral de 5 cm e teste de 31L antes do reaterro.
          </div>
        </div>
      </div>
    </section>
  );
}
