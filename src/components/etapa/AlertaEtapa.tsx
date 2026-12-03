import { LuInfo, LuTriangleAlert } from 'react-icons/lu';

interface DadosAlertaEtapa {
  titulo: string;
  texto: string;
  critico?: boolean;
}

const ALERTAS_POR_ANIMACAO: Record<string, DadosAlertaEtapa> = {
  'base-nivelamento': {
    titulo: 'Atenção — Peça de 85 kg',
    texto: 'A caixa pesa cerca de 85 kg. Não levante sozinho e confira o nível 0° no fundo da vala.',
  },
  'tubulacoes-fluxo': {
    titulo: 'Atenção — Vedação e Declividade',
    texto: 'Faça o encaixe reto até o fim e mantenha a entrada (H₂) mais alta que a saída (H).',
  },
  'selo-hidrico-31l': {
    titulo: 'Viu algum vazamento?',
    texto: 'Não jogue terra ainda! Encha os 31L e valide todas as juntas com a vala aberta.',
    critico: true,
  },
  'tampa-inspecao': {
    titulo: 'Atenção — Nunca chumbada',
    texto: 'Deixe a tampa removível nivelada com o piso acabado para permitir limpeza periódica.',
  },
};

export interface AlertaEtapaProps {
  animacaoId: string;
}

/**
 * Exibe o card de atenção específico da etapa atual (aviso padrão em âmbar ou alerta crítico em vermelho).
 */
export function AlertaEtapa({ animacaoId }: AlertaEtapaProps) {
  const alerta = ALERTAS_POR_ANIMACAO[animacaoId];
  if (!alerta) return null;

  const estiloCaixa = alerta.critico
    ? 'bg-[#FFEDEA] border-[#B33A3A]/60 text-[#7F1D1D]'
    : 'bg-[#FFF3E0] border-[#E8890C] text-[#5C3A05]';

  const estiloIcone = alerta.critico ? 'text-[#B33A3A]' : 'text-[#E8890C]';

  return (
    <div className={`rounded-2xl border px-4 py-3 text-xs leading-relaxed ${estiloCaixa}`}>
      <div className="flex items-center gap-2 font-bold text-[13px] mb-1">
        <span aria-hidden="true" className={estiloIcone}>
          {alerta.critico ? (
            <LuInfo className="w-4 h-4 shrink-0" />
          ) : (
            <LuTriangleAlert className="w-4 h-4 shrink-0" />
          )}
        </span>
        <span>{alerta.titulo}</span>
      </div>

      <p>{alerta.texto}</p>
    </div>
  );
}
