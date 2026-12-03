import { useCallback, useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { LuCheck, LuRotateCcw } from 'react-icons/lu';
import {
  LastroBaseVala,
  LinhaNivelSolo,
  PadroesTecnicos,
  PalcoAnimacaoSvg,
  limparAnimacoesSvg,
} from './PalcoAnimacaoSvg';

const PONTOS_ESTANQUEIDADE = [
  { cx: 114, cy: 106 },
  { cx: 266, cy: 122 },
  { cx: 114, cy: 176 },
  { cx: 266, cy: 176 },
];

/**
 * Define os valores iniciais dos elementos do teste de estanqueidade.
 */
function prepararEstadoInicialSelo(root: SVGSVGElement, opacidadeAgua: number): void {
  anime.set(root.querySelector('.agua-31l'), { scaleY: 0, opacity: opacidadeAgua });
  anime.set(root.querySelector('.selo-ativo-label'), { opacity: 0, translateY: 6 });
  anime.set(root.querySelectorAll('.indicador-estanque'), { scale: 0.3, opacity: 0 });
  anime.set(root.querySelector('.cota-septo'), { opacity: 0.35 });
}

/**
 * ETAPA 3 (`selo-hidrico-31l`):
 * Demonstra o preenchimento com 31 litros de água limpa com a vala ainda aberta
 * (sem reaterro lateral), formando o selo hídrico de 20 cm no septo sifonado.
 */
export function AnimacaoSeloHidricoVala() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [testado, setTestado] = useState(false);

  const executarTesteEstanqueidade = useCallback(() => {
    const root = svgRef.current;
    if (!root) return;

    limparAnimacoesSvg(root);
    prepararEstadoInicialSelo(root, 0.9);
    setTestado(true);

    const tl = anime.timeline({ autoplay: true });

    // 1. Nível da água sobe até cobrir os 20 cm inferiores do septo
    tl.add({
      targets: root.querySelector('.agua-31l'),
      scaleY: [0, 1],
      duration: 1200,
      easing: 'easeInOutQuad',
    })

      // 2. Destaca a cota do selo hídrico e exibe o selo ativo de 31L
      .add(
        {
          targets: root.querySelector('.cota-septo'),
          opacity: [0.35, 1],
          duration: 350,
        },
        '-=350'
      )
      .add({
        targets: root.querySelector('.selo-ativo-label'),
        opacity: [0, 1],
        translateY: [6, 0],
        duration: 400,
        easing: 'easeOutQuad',
      })

      // 3. Confirmação visual de estanqueidade nas juntas e laterais expostas
      .add(
        {
          targets: root.querySelectorAll('.indicador-estanque'),
          scale: [0.3, 1],
          opacity: [0, 1],
          delay: anime.stagger(110),
          duration: 450,
          easing: 'easeOutBack',
        },
        '-=200'
      );
  }, []);

  const resetarTeste = () => {
    const root = svgRef.current;
    if (!root) return;

    limparAnimacoesSvg(root);
    prepararEstadoInicialSelo(root, 0.9);
    setTestado(false);
  };

  useEffect(() => {
    executarTesteEstanqueidade();
    const root = svgRef.current;

    return () => {
      limparAnimacoesSvg(root);
    };
  }, [executarTesteEstanqueidade]);

  const controles = (
    <>
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F4D2B]">
        {testado ? (
          <>
            <LuCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Estanqueidade OK (selo 20 cm)</span>
          </>
        ) : (
          <span>Aguardando enchimento de 31L</span>
        )}
      </span>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={executarTesteEstanqueidade}
          className="px-3.5 py-1.5 rounded-full bg-[#2D7A3E] hover:bg-[#1F4D2B] text-white text-xs font-bold active:scale-95 transition cursor-pointer shadow-xs"
        >
          Testar Estanqueidade (31L)
        </button>

        <button
          type="button"
          onClick={resetarTeste}
          title="Esvaziar pré-visualização"
          aria-label="Esvaziar pré-visualização"
          className="inline-flex items-center justify-center px-3 py-1.5 rounded-full bg-white border border-[#C6C6C7] hover:bg-[#E2E2E2] text-[#334155] text-xs font-bold active:scale-95 transition cursor-pointer"
        >
          <LuRotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </>
  );

  return (
    <PalcoAnimacaoSvg
      svgRef={svgRef}
      ariaLabel="Enchimento dos 31 litros com vala aberta sem reaterro lateral e teste de estanqueidade"
      controles={controles}
    >
      <PadroesTecnicos prefixo="e3" />

      <LinhaNivelSolo
        tituloEsquerda="VALA ABERTA (SEM REATERRO)"
        tituloDireita="TESTAR ANTES DE ATERRAR"
      />

      {/* Paredes de solo natural */}
      <rect
        x="15"
        y="65"
        width="90"
        height="150"
        fill="url(#e3-solo)"
        stroke="#9C7A54"
        strokeWidth="1.5"
      />
      <rect
        x="275"
        y="65"
        width="90"
        height="150"
        fill="url(#e3-solo)"
        stroke="#9C7A54"
        strokeWidth="1.5"
      />

      {/* Folgas laterais de 5 cm visivelmente abertas para inspeção */}
      <rect x="105" y="65" width="15" height="128" fill="#FFFDF7" />
      <rect x="260" y="65" width="15" height="128" fill="#FFFDF7" />
      <text x="106" y="216" fill="#B45309" fontSize="7.5" fontWeight="700" fontFamily="monospace">
        ABERTA
      </text>
      <text x="257" y="216" fill="#B45309" fontSize="7.5" fontWeight="700" fontFamily="monospace">
        ABERTA
      </text>

      <LastroBaseVala prefixoPadrao="e3" />

      {/* Tubos conectados */}
      <rect x="18" y="99" width="104" height="14" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />
      <rect x="258" y="114" width="104" height="16" fill="#FFFFFF" stroke="#475569" strokeWidth="1.2" />

      {/* Estrutura da Caixa 31L em corte */}
      <rect
        x="120"
        y="68"
        width="140"
        height="125"
        rx="3"
        fill="#F8FAFC"
        stroke="#334155"
        strokeWidth="2.2"
      />
      <rect
        x="118"
        y="64"
        width="44"
        height="8"
        rx="1.5"
        fill="#CBD5E1"
        stroke="#475569"
        strokeWidth="1"
      />

      {/* Água limpa dos 31 litros subindo com ondulação e bolhas CSS */}
      <g
        className="animavel agua-31l"
        style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
      >
        <rect x="122" y="116" width="136" height="75" fill="#0EA5E9" fillOpacity="0.28" />
        <path
          d="M122,116 Q142,113 162,116 T202,116 T242,116 T266,116"
          fill="none"
          stroke="#0284C7"
          strokeWidth="2"
          className="eco-water-surface"
        />
        <circle cx="148" cy="172" r="2.2" fill="#0284C7" className="eco-bubble-1" />
        <circle cx="176" cy="176" r="1.8" fill="#0284C7" className="eco-bubble-2" />
        <circle cx="235" cy="170" r="2" fill="#0284C7" className="eco-bubble-3" />
      </g>

      {/* Septo sifonado fixo e cota submersa de 20 cm */}
      <rect
        x="198"
        y="70"
        width="9"
        height="94"
        rx="2"
        fill="#CBD5E1"
        stroke="#334155"
        strokeWidth="1.2"
      />
      <g className="animavel cota-septo">
        <line
          x1="214"
          y1="116"
          x2="214"
          y2="164"
          stroke="#0369A1"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        <line x1="210" y1="116" x2="218" y2="116" stroke="#0369A1" strokeWidth="1.5" />
        <line x1="210" y1="164" x2="218" y2="164" stroke="#0369A1" strokeWidth="1.5" />
        <text x="220" y="144" fill="#0369A1" fontSize="9" fontWeight="bold" fontFamily="monospace">
          20 cm
        </text>
      </g>

      {/* Selo ativo */}
      <g className="animavel selo-ativo-label">
        <rect x="129" y="138" width="64" height="18" rx="4" fill="#1F4D2B" />
        <text x="136" y="150" fill="#FFFFFF" fontSize="9" fontWeight="bold" fontFamily="monospace">
          31L SELO
        </text>
      </g>

      {/* Indicadores verdes de estanqueidade */}
      {PONTOS_ESTANQUEIDADE.map((ponto, indice) => (
        <g
          key={indice}
          className="animavel indicador-estanque"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <circle
            cx={ponto.cx}
            cy={ponto.cy}
            r="10"
            fill="none"
            stroke="#2D7A3E"
            strokeWidth="1.5"
            className="eco-seal-ring"
          />
          <circle
            cx={ponto.cx}
            cy={ponto.cy}
            r="7"
            fill="#2D7A3E"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <path
            d={`M${ponto.cx - 3.2} ${ponto.cy} L${ponto.cx - 0.8} ${ponto.cy + 2.4} L${ponto.cx + 3.4} ${ponto.cy - 2.2}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </PalcoAnimacaoSvg>
  );
}
