import { useCallback, useEffect, useRef, useState } from 'react';
import anime from 'animejs';
import { LuCheck, LuRotateCcw } from 'react-icons/lu';
import {
  LastroBaseVala,
  PadroesTecnicos,
  PalcoAnimacaoSvg,
  limparAnimacoesSvg,
} from './PalcoAnimacaoSvg';

/**
 * ETAPA 4 (`tampa-inspecao`):
 * Mostra o reaterro lateral das folgas de 5 cm após o teste aprovado e o encaixe
 * da tampa removível (nunca chumbada com argamassa) nivelada ao piso acabado.
 */
export function AnimacaoReaterroTampaVala() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [tampaAberta, setTampaAberta] = useState(false);

  const rodarAnimacaoInicial = useCallback(() => {
    const root = svgRef.current;
    if (!root) return;

    limparAnimacoesSvg(root);
    setTampaAberta(false);

    anime.set(root.querySelectorAll('.reaterro-lateral'), { scaleY: 0 });
    anime.set(root.querySelector('.tampa-removivel'), { translateY: -42, opacity: 0 });

    const tl = anime.timeline({ autoplay: true });

    // 1. Reaterro lateral preenche as folgas de 5 cm sem cobrir o topo da caixa
    tl.add({
      targets: root.querySelectorAll('.reaterro-lateral'),
      scaleY: [0, 1],
      duration: 950,
      easing: 'easeOutCubic',
    })

      // 2. Tampa removível assenta no rebaixo superior rente ao piso acabado
      .add(
        {
          targets: root.querySelector('.tampa-removivel'),
          translateY: [-42, 0],
          opacity: [0, 1],
          duration: 650,
          easing: 'easeOutBounce',
        },
        '-=300'
      );
  }, []);

  const alternarTampaLimpeza = () => {
    const root = svgRef.current;
    if (!root) return;

    const proximoEstado = !tampaAberta;
    setTampaAberta(proximoEstado);

    anime({
      targets: root.querySelector('.tampa-removivel'),
      translateY: proximoEstado ? -26 : 0,
      opacity: 1,
      duration: 450,
      easing: 'easeOutBack',
    });
  };

  useEffect(() => {
    rodarAnimacaoInicial();
    const root = svgRef.current;

    return () => {
      limparAnimacoesSvg(root);
    };
  }, [rodarAnimacaoInicial]);

  const controles = (
    <>
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F4D2B]">
        {tampaAberta ? (
          <>
            <LuCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Acesso livre para limpeza!</span>
          </>
        ) : (
          <span>Tampa solta rente ao piso</span>
        )}
      </span>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={alternarTampaLimpeza}
          className="px-3.5 py-1.5 rounded-full bg-[#2D7A3E] hover:bg-[#1F4D2B] text-white text-xs font-bold active:scale-95 transition cursor-pointer shadow-xs"
        >
          {tampaAberta ? 'Fechar tampa' : 'Simular Limpeza (Abrir Tampa)'}
        </button>

        <button
          type="button"
          onClick={rodarAnimacaoInicial}
          title="Repetir reaterro e encaixe da tampa"
          aria-label="Repetir reaterro e encaixe da tampa"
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
      ariaLabel="Reaterro lateral da vala e encaixe da tampa removível rente ao piso"
      controles={controles}
    >
      <PadroesTecnicos prefixo="e4" />

      {/* Piso acabado nas laterais da tampa */}
      <rect x="15" y="57" width="102" height="10" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
      <rect x="263" y="57" width="102" height="10" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
      <text x="18" y="48" fill="#334155" fontSize="9.5" fontWeight="700" fontFamily="monospace">
        PISO ACABADO
      </text>
      <text x="234" y="48" fill="#1F4D2B" fontSize="9" fontWeight="700" fontFamily="monospace">
        TAMPA SEM ARGAMASSA
      </text>

      {/* Solo natural ao redor da vala */}
      <rect
        x="15"
        y="67"
        width="90"
        height="148"
        fill="url(#e4-solo)"
        stroke="#9C7A54"
        strokeWidth="1.5"
      />
      <rect
        x="275"
        y="67"
        width="90"
        height="148"
        fill="url(#e4-solo)"
        stroke="#9C7A54"
        strokeWidth="1.5"
      />

      <LastroBaseVala prefixoPadrao="e4" />

      {/* Reaterro lateral compacto nas folgas de 5 cm */}
      {[105, 260].map((x) => (
        <rect
          key={x}
          x={x}
          y="67"
          width="15"
          height="126"
          fill="url(#e4-reaterro)"
          stroke="#B68D5C"
          strokeWidth="1"
          className="animavel reaterro-lateral"
          style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
        />
      ))}

      {/* Caixa enterrada com os 31L de selo hídrico ativos */}
      <rect
        x="120"
        y="68"
        width="140"
        height="125"
        rx="3"
        fill="#F8FAFC"
        stroke="#334155"
        strokeWidth="2"
      />
      <rect x="124" y="114" width="132" height="75" fill="#0EA5E9" fillOpacity="0.28" />
      <path
        d="M124,114 Q144,111 164,114 T204,114 T256,114"
        fill="none"
        stroke="#0284C7"
        strokeWidth="1.8"
        className="eco-water-surface"
      />
      <rect
        x="118"
        y="63"
        width="44"
        height="8"
        rx="1.5"
        fill="#CBD5E1"
        stroke="#475569"
        strokeWidth="1"
      />

      {/* Tampa removível de inspeção com pega central animada */}
      <g className="animavel tampa-removivel">
        <rect
          x="163"
          y="57"
          width="98"
          height="10"
          rx="2"
          fill="#FFFFFF"
          stroke="#2D7A3E"
          strokeWidth="2"
        />
        <rect
          x="205"
          y="52"
          width="14"
          height="5"
          rx="1.5"
          fill="#2D7A3E"
          className="eco-handle-float"
        />
      </g>

      <text x="150" y="155" fill="#0369A1" fontSize="10" fontWeight="bold" fontFamily="monospace">
        31L ATIVOS
      </text>
    </PalcoAnimacaoSvg>
  );
}
