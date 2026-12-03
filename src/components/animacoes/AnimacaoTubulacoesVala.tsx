import { useCallback, useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { LuCheck, LuPlus, LuRotateCcw } from 'react-icons/lu';
import {
  LastroBaseVala,
  LinhaNivelSolo,
  PadroesTecnicos,
  PalcoAnimacaoSvg,
  limparAnimacoesSvg,
} from './PalcoAnimacaoSvg';

/**
 * Reseta as posições dos tubos, tampão, colares e prolongador antes da animação.
 */
function prepararEstadoInicialTubulacoes(root: SVGSVGElement): void {
  anime.set(root.querySelector('.tampao-prefuro'), {
    translateX: 0,
    translateY: 0,
    opacity: 1,
    rotate: 0,
  });
  anime.set(root.querySelector('.tubo-entrada'), { translateX: -52, opacity: 0.4 });
  anime.set(root.querySelector('.tubo-saida'), { translateX: 48, opacity: 0.4 });
  anime.set(root.querySelectorAll('.colar-vedacao'), { rotate: 0, scale: 0.85, opacity: 0 });
  anime.set(root.querySelector('.gota-fluxo'), { translateX: 0, translateY: 0, opacity: 0 });
  anime.set(root.querySelector('.prolongador-grupo'), { translateY: -24, opacity: 0 });
}

/**
 * ETAPA 2 (`tubulacoes-fluxo`):
 * Ilustra o encaixe reto dos tubos de entrada (DN 50/75) e saída (DN 75/100),
 * a vedação com colar polimérico, a diferença de altura H2 > H e o uso opcional do prolongador.
 */
export function AnimacaoTubulacoesVala() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [usarProlongador, setUsarProlongador] = useState(false);

  const rodarAnimacao = useCallback((comProlongador: boolean) => {
    const root = svgRef.current;
    if (!root) return;

    limparAnimacoesSvg(root);
    prepararEstadoInicialTubulacoes(root);

    const tl = anime.timeline({ autoplay: true });

    // 1. Remoção do tampão do pré-furo de entrada
    tl.add({
      targets: root.querySelector('.tampao-prefuro'),
      translateX: -14,
      translateY: -14,
      rotate: -25,
      opacity: [1, 0],
      duration: 420,
      easing: 'easeInBack',
    })

      // 2. Encaixe axial (sem torção) dos tubos de entrada e saída
      .add({
        targets: root.querySelector('.tubo-entrada'),
        translateX: [-52, 0],
        opacity: [0.4, 1],
        duration: 750,
        easing: 'easeOutElastic(1, 0.7)',
      })
      .add(
        {
          targets: root.querySelector('.tubo-saida'),
          translateX: [48, 0],
          opacity: [0.4, 1],
          duration: 750,
          easing: 'easeOutElastic(1, 0.7)',
        },
        '-=600'
      )

      // 3. Giro de 360° dos anéis/colares poliméricos selando as juntas
      .add({
        targets: root.querySelectorAll('.colar-vedacao'),
        rotate: [0, 360],
        scale: [0.85, 1],
        opacity: [0, 1],
        duration: 680,
        easing: 'easeOutCubic',
      });

    // 4. Prolongador superior aparece apenas quando simulado para valas > 53 cm
    if (comProlongador) {
      tl.add({
        targets: root.querySelector('.prolongador-grupo'),
        translateY: [-24, 0],
        opacity: [0, 1],
        duration: 550,
        easing: 'easeOutBounce',
      });
    }

    // 5. Gota percorre da entrada (H2) até a saída (H), provando ausência de refluxo
    tl.add({
      targets: root.querySelector('.gota-fluxo'),
      opacity: [0, 1, 1, 0],
      translateX: [0, 82, 165, 250],
      translateY: [0, 16, 16, 22],
      duration: 1350,
      easing: 'easeInOutSine',
    });
  }, []);

  const alternarProlongador = () => {
    const proximo = !usarProlongador;
    setUsarProlongador(proximo);
    rodarAnimacao(proximo);
  };

  useEffect(() => {
    rodarAnimacao(false);
    const root = svgRef.current;

    return () => {
      limparAnimacoesSvg(root);
    };
  }, [rodarAnimacao]);

  // Quando o prolongador está ativo, a caixa desce proporcionalmente no corte da vala
  const deslocamentoY = usarProlongador ? 9 : 0;

  const controles = (
    <>
      <button
        type="button"
        onClick={alternarProlongador}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold transition cursor-pointer ${
          usarProlongador
            ? 'bg-[#E8F3E8] border-[#1F4D2B] text-[#1F4D2B]'
            : 'bg-white border-[#C6C6C7] text-[#334155] hover:bg-[#DDE5DA]'
        }`}
      >
        {usarProlongador ? (
          <>
            <LuCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Com Prolongador (&gt;53 cm)</span>
          </>
        ) : (
          <>
            <LuPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Simular Prolongador</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => rodarAnimacao(usarProlongador)}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2D7A3E] hover:bg-[#1F4D2B] text-white text-xs font-bold active:scale-95 transition cursor-pointer shadow-xs"
      >
        <LuRotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Repetir encaixe</span>
      </button>
    </>
  );

  return (
    <PalcoAnimacaoSvg
      svgRef={svgRef}
      ariaLabel="Encaixe axial das tubulações dentro da vala com entrada H2 acima da saída H"
      controles={controles}
    >
      <PadroesTecnicos prefixo="e2" />

      <LinhaNivelSolo
        tituloEsquerda="NÍVEL DO PISO (0 cm)"
        tituloDireita={usarProlongador ? 'VALA >53 cm (+PROLONGADOR)' : 'H₂ > H (SEM REFLUXO)'}
        xDireita={218}
      />

      {/* Interior aberto da vala e paredes de solo */}
      <rect x="105" y="65" width="170" height="150" fill="#F8FAFC" />
      <path d="M15,65 H105 V215 H15 Z" fill="url(#e2-solo)" stroke="#9C7A54" strokeWidth="1.5" />
      <path d="M275,65 H365 V215 H275 Z" fill="url(#e2-solo)" stroke="#9C7A54" strokeWidth="1.5" />

      {/* Canais escavados no solo para passagem dos tubos */}
      <rect x="15" y={93 + deslocamentoY} width="90" height="22" fill="#F1F5F9" />
      <rect x="275" y={108 + deslocamentoY} width="90" height="26" fill="#F1F5F9" />

      {/* Rótulos de entrada e saída */}
      <text
        x="18"
        y={87 + deslocamentoY}
        fill="#B45309"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="monospace"
      >
        PIA/TANQUE (H₂)
      </text>
      <text
        x="282"
        y={102 + deslocamentoY}
        fill="#1F4D2B"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="monospace"
      >
        PARA CI (H)
      </text>

      <LastroBaseVala prefixoPadrao="e2" y={193 + deslocamentoY} />

      {/* Caixa 31L com septo interno e pré-furos laterais */}
      <g transform={`translate(0, ${deslocamentoY})`}>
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
        <rect
          x="202"
          y="72"
          width="8"
          height="88"
          rx="2"
          fill="#94A3B8"
          stroke="#475569"
          strokeWidth="1"
        />
        <rect x="119" y="96" width="8" height="18" fill="#1E293B" />
        <rect x="253" y="111" width="8" height="22" fill="#1E293B" />
        <text x="135" y="176" fill="#334155" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
          SEPTO 20cm
        </text>
      </g>

      {/* Prolongador pré-moldado no topo (vala > 53 cm) */}
      <g
        className="animavel prolongador-grupo"
        style={{ display: usarProlongador ? 'block' : 'none' }}
      >
        <rect
          x="120"
          y="56"
          width="140"
          height="22"
          rx="2"
          fill="#E8F3E8"
          stroke="#2D7A3E"
          strokeWidth="1.5"
        />
        <text x="142" y="70" fill="#1F4D2B" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
          PROLONGADOR TOPO
        </text>
      </g>

      {/* Tampão do pré-furo que se solta antes do encaixe */}
      <rect
        x="114"
        y={96 + deslocamentoY}
        width="7"
        height="18"
        rx="1.5"
        fill="#E8890C"
        className="animavel tampao-prefuro"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      />

      {/* Tubo PVC de Entrada (DN 50/75 com caimento de 2%) */}
      <g className="animavel tubo-entrada">
        <path
          d={`M18,${97 + deslocamentoY} L124,${99 + deslocamentoY} L124,${113 + deslocamentoY} L18,${111 + deslocamentoY} Z`}
          fill="#FFFFFF"
          stroke="#475569"
          strokeWidth="1.5"
        />
        <line
          x1="24"
          y1={105 + deslocamentoY}
          x2="118"
          y2={106 + deslocamentoY}
          stroke="#2D7A3E"
          strokeWidth="2"
          className="eco-pipe-stream"
        />
        <text
          x="24"
          y={125 + deslocamentoY}
          fill="#334155"
          fontSize="8"
          fontWeight="bold"
          fontFamily="monospace"
        >
          DN 50/75 (2%)
        </text>
      </g>

      {/* Tubo PVC de Saída (DN 75/100 com caimento de 1%) */}
      <g className="animavel tubo-saida">
        <path
          d={`M256,${112 + deslocamentoY} L362,${116 + deslocamentoY} L362,${134 + deslocamentoY} L256,${130 + deslocamentoY} Z`}
          fill="#FFFFFF"
          stroke="#475569"
          strokeWidth="1.5"
        />
        <line
          x1="262"
          y1={121 + deslocamentoY}
          x2="356"
          y2={125 + deslocamentoY}
          stroke="#2D7A3E"
          strokeWidth="2"
          className="eco-pipe-stream"
        />
        <text
          x="278"
          y={146 + deslocamentoY}
          fill="#334155"
          fontSize="8"
          fontWeight="bold"
          fontFamily="monospace"
        >
          DN 100 (1%)
        </text>
      </g>

      {/* Anéis pulsantes e colares poliméricos nas juntas */}
      {[
        { cx: 120, cy: 105 + deslocamentoY, rectY: 94 + deslocamentoY, altura: 22 },
        { cx: 260, cy: 122 + deslocamentoY, rectY: 110 + deslocamentoY, altura: 24 },
      ].map((junta) => (
        <g key={junta.cx}>
          <circle
            cx={junta.cx}
            cy={junta.cy}
            r="12"
            fill="none"
            stroke="#2D7A3E"
            strokeWidth="1.5"
            className="eco-seal-ring"
          />
          <g
            className="animavel colar-vedacao"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <rect
              x={junta.cx - 5}
              y={junta.rectY}
              width="10"
              height={junta.altura}
              rx="3"
              fill="#2D7A3E"
              stroke="#FFFFFF"
              strokeWidth="1.2"
            />
            <line
              x1={junta.cx}
              y1={junta.rectY + 1}
              x2={junta.cx}
              y2={junta.rectY + junta.altura - 1}
              stroke="#E8F3E8"
              strokeWidth="1.5"
            />
          </g>
        </g>
      ))}

      {/* Gota ilustrando o sentido de escoamento H2 -> H */}
      <circle
        cx="70"
        cy={105 + deslocamentoY}
        r="5"
        fill="#0284C7"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        className="animavel gota-fluxo"
      />
    </PalcoAnimacaoSvg>
  );
}
