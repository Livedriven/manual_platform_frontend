import { useCallback, useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { LuRotateCcw } from 'react-icons/lu';
import {
  LastroBaseVala,
  LinhaNivelSolo,
  PadroesTecnicos,
  PalcoAnimacaoSvg,
  limparAnimacoesSvg,
} from './PalcoAnimacaoSvg';

type FaseNivelamento = 'antes' | 'durante' | 'correto';

const FASES_NIVELAMENTO: Array<{ id: FaseNivelamento; rotulo: string }> = [
  { id: 'antes', rotulo: 'Vala' },
  { id: 'durante', rotulo: 'Nível 0°' },
  { id: 'correto', rotulo: 'Assentada' },
];

/**
 * Prepara o estado inicial dos elementos SVG antes de executar a sequência de descida.
 */
function prepararEstadoInicialBase(root: SVGSVGElement): void {
  anime.set(root.querySelector('.parede-solo-esq'), { translateX: 28 });
  anime.set(root.querySelector('.parede-solo-dir'), { translateX: -28 });
  anime.set(root.querySelector('.lastro-concreto'), { scaleX: 0, opacity: 0 });
  anime.set(root.querySelector('.grupo-nivel'), { opacity: 1 });
  anime.set(root.querySelector('.bolha-nivel'), { translateX: -16, fill: '#E8890C' });
  anime.set(root.querySelector('.caixa-85kg'), { translateY: -65, opacity: 0 });
  anime.set(root.querySelectorAll('.poeira-impacto'), { scale: 0.2, opacity: 0 });
}

/**
 * ETAPA 1 (`base-nivelamento`):
 * Demonstra a escavação da vala (30x60 cm, prof. 58-60 cm), o nivelamento do lastro
 * a 0° e o assentamento cuidadoso da caixa pré-moldada de 85 kg.
 */
export function AnimacaoBaseVala() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [fase, setFase] = useState<FaseNivelamento>('durante');

  const rodarAnimacao = useCallback(() => {
    const root = svgRef.current;
    if (!root) return;

    limparAnimacoesSvg(root);
    prepararEstadoInicialBase(root);
    setFase('antes');

    const tl = anime.timeline({ autoplay: true });

    // 1. Abertura das paredes laterais simulando a escavação da vala
    tl.add({
      targets: root.querySelector('.parede-solo-esq'),
      translateX: [28, 0],
      duration: 420,
      easing: 'easeOutQuad',
    })
      .add(
        {
          targets: root.querySelector('.parede-solo-dir'),
          translateX: [-28, 0],
          duration: 420,
          easing: 'easeOutQuad',
          complete: () => setFase('durante'),
        },
        '-=420'
      )

      // 2. Assentamento do lastro nivelado no fundo da vala
      .add({
        targets: root.querySelector('.lastro-concreto'),
        scaleX: [0, 1],
        opacity: [0, 1],
        duration: 500,
        easing: 'easeOutQuad',
      })

      // 3. Centralização da bolha do nível em 0° e ocultação do indicador
      .add({
        targets: root.querySelector('.bolha-nivel'),
        translateX: [-16, 0],
        fill: ['#E8890C', '#2D7A3E'],
        duration: 650,
        easing: 'easeOutBack',
      })
      .add({
        targets: root.querySelector('.grupo-nivel'),
        opacity: [1, 0],
        duration: 300,
        delay: 250,
      })

      // 4. Descida vertical da peça de 85 kg com leve impacto no lastro
      .add({
        targets: root.querySelector('.caixa-85kg'),
        translateY: [-65, 0],
        opacity: [0, 1],
        duration: 900,
        easing: 'easeOutBounce',
        complete: () => setFase('correto'),
      })

      // 5. Poeira lateral indicando as folgas de 5 cm livres para reaterro futuro
      .add(
        {
          targets: root.querySelectorAll('.poeira-impacto'),
          scale: [0.2, 1.5],
          opacity: [0.85, 0],
          duration: 550,
          easing: 'easeOutExpo',
        },
        '-=520'
      );
  }, []);

  useEffect(() => {
    rodarAnimacao();
    const root = svgRef.current;

    return () => {
      limparAnimacoesSvg(root);
    };
  }, [rodarAnimacao]);

  const controles = (
    <>
      <div className="flex items-center gap-1.5 text-[11px] font-bold">
        {FASES_NIVELAMENTO.map((item) => {
          const ativa = fase === item.id;
          const estiloBadge = ativa
            ? 'bg-[#2D7A3E] text-white border-[#2D7A3E]'
            : 'bg-white text-[#767777] border-[#C6C6C7]';

          return (
            <span key={item.id} className={`px-2.5 py-1 rounded-full border ${estiloBadge}`}>
              {item.rotulo}
            </span>
          );
        })}
      </div>

      <button
        type="button"
        onClick={rodarAnimacao}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2D7A3E] hover:bg-[#1F4D2B] text-white text-xs font-bold active:scale-95 transition cursor-pointer shadow-xs"
      >
        <LuRotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Repetir descida</span>
      </button>
    </>
  );

  return (
    <PalcoAnimacaoSvg
      svgRef={svgRef}
      ariaLabel="Escavação da vala, nivelamento em 0 graus e descida da caixa de 85 kg"
      controles={controles}
    >
      <PadroesTecnicos prefixo="e1" />

      <LinhaNivelSolo
        tituloEsquerda="NÍVEL DO PISO (0 cm)"
        tituloDireita="VALA 30×60 • PROF. 58-60cm"
        xDireita={242}
      />

      {/* Interior aberto da vala */}
      <rect x="105" y="65" width="170" height="150" fill="#F8FAFC" />

      {/* Paredes de solo escavado à esquerda e à direita */}
      <g className="animavel parede-solo-esq">
        <rect
          x="15"
          y="65"
          width="90"
          height="150"
          fill="url(#e1-solo)"
          stroke="#9C7A54"
          strokeWidth="1.5"
        />
        <text x="24" y="140" fill="#78532A" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          SOLO
        </text>
      </g>

      <g className="animavel parede-solo-dir">
        <rect
          x="275"
          y="65"
          width="90"
          height="150"
          fill="url(#e1-solo)"
          stroke="#9C7A54"
          strokeWidth="1.5"
        />
        <text x="290" y="140" fill="#78532A" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          58-60cm
        </text>
      </g>

      {/* Setas guias contínuas em CSS indicando o prumo da descida */}
      <g className="eco-guide-arrow">
        <line x1="112" y1="88" x2="112" y2="122" stroke="#2D7A3E" strokeWidth="2" />
        <polygon points="108,119 116,119 112,127" fill="#2D7A3E" />
        <line x1="268" y1="88" x2="268" y2="122" stroke="#2D7A3E" strokeWidth="2" />
        <polygon points="264,119 272,119 268,127" fill="#2D7A3E" />
      </g>

      {/* Cotas de folga lateral de 5 cm */}
      <text x="106" y="216" fill="#475569" fontSize="8" fontWeight="700" fontFamily="monospace">
        5cm
      </text>
      <text x="260" y="216" fill="#475569" fontSize="8" fontWeight="700" fontFamily="monospace">
        5cm
      </text>

      <LastroBaseVala prefixoPadrao="e1" className="animavel lastro-concreto" />

      {/* Indicador do nível de bolha em 0° */}
      <g className="animavel grupo-nivel eco-level-glow">
        <rect
          x="148"
          y="169"
          width="84"
          height="15"
          rx="4"
          fill="#FFFFFF"
          stroke="#2D7A3E"
          strokeWidth="1.5"
        />
        <line x1="190" y1="169" x2="190" y2="184" stroke="#94A3B8" strokeWidth="1" />
        <circle cx="190" cy="176.5" r="4.5" fill="#E8890C" className="animavel bolha-nivel" />
        <text x="167" y="162" fill="#1F4D2B" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          NÍVEL 0°
        </text>
      </g>

      {/* Poeira nas duas folgas laterais */}
      {[113, 267].map((cx) => (
        <circle
          key={cx}
          cx={cx}
          cy="189"
          r="7"
          fill="#94A3B8"
          className="animavel poeira-impacto"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}

      {/* Caixa Pré-Moldada 31L (85 kg) */}
      <g className="animavel caixa-85kg">
        <rect x="115" y="106" width="5" height="16" rx="1.5" fill="#475569" />
        <rect x="260" y="106" width="5" height="16" rx="1.5" fill="#475569" />
        <rect
          x="120"
          y="68"
          width="140"
          height="125"
          rx="3"
          fill="#F1F5F9"
          stroke="#334155"
          strokeWidth="2"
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
        <rect x="164" y="64" width="98" height="6" fill="#64748B" />
        <text x="150" y="126" fill="#1E293B" fontSize="11" fontWeight="bold" fontFamily="monospace">
          CAIXA 31L
        </text>
        <text x="167" y="143" fill="#B45309" fontSize="10" fontWeight="bold" fontFamily="monospace">
          85 kg
        </text>
      </g>
    </PalcoAnimacaoSvg>
  );
}
