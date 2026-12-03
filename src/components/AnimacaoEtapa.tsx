import { AnimacaoBaseVala } from './animacoes/AnimacaoBaseVala';
import { AnimacaoReaterroTampaVala } from './animacoes/AnimacaoReaterroTampaVala';
import { AnimacaoSeloHidricoVala } from './animacoes/AnimacaoSeloHidricoVala';
import { AnimacaoTubulacoesVala } from './animacoes/AnimacaoTubulacoesVala';

export interface AnimacaoEtapaProps {
  animacaoId: string;
}

/**
 * Seleciona e renderiza o diagrama SVG animado correspondente ao `animacaoId` da etapa.
 * Caso o ID não seja reconhecido, exibe um aviso amigável sem quebrar a tela.
 */
export function AnimacaoEtapa({ animacaoId }: AnimacaoEtapaProps) {
  switch (animacaoId) {
    case 'base-nivelamento':
      return <AnimacaoBaseVala />;
    case 'tubulacoes-fluxo':
      return <AnimacaoTubulacoesVala />;
    case 'selo-hidrico-31l':
      return <AnimacaoSeloHidricoVala />;
    case 'tampa-inspecao':
      return <AnimacaoReaterroTampaVala />;
    default:
      return (
        <div className="flex items-center justify-center bg-[#F2F2F2] p-6 rounded-2xl border border-[#C6C6C7] text-xs text-[#767777]">
          Diagrama animado indisponível para &quot;{animacaoId}&quot;.
        </div>
      );
  }
}
