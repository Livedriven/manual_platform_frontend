import type { ReactNode, RefObject } from 'react';
import anime from 'animejs';

export interface PalcoAnimacaoSvgProps {
  svgRef: RefObject<SVGSVGElement | null>;
  ariaLabel: string;
  children: ReactNode;
  controles: ReactNode;
}

/**
 * Container padrão para os diagramas técnicos animados das etapas.
 * Centraliza a moldura visual, o viewport SVG (380x230) e a barra de controles inferior.
 */
export function PalcoAnimacaoSvg({
  svgRef,
  ariaLabel,
  children,
  controles,
}: PalcoAnimacaoSvgProps) {
  return (
    <div className="flex flex-col gap-2.5 bg-[#F2F2F2] p-3 rounded-2xl border border-[#C6C6C7]">
      <div className="w-full rounded-xl bg-white border border-[#E2E2E2] p-2">
        <svg
          ref={svgRef}
          viewBox="0 0 380 230"
          className="w-full h-auto overflow-hidden rounded-lg bg-white"
          role="img"
          aria-label={ariaLabel}
        >
          {children}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        {controles}
      </div>
    </div>
  );
}

/**
 * Remove todas as animações ativas do Anime.js associadas aos elementos `.animavel`
 * de um SVG antes de reiniciar a linha do tempo ou desmontar o componente.
 */
export function limparAnimacoesSvg(svg: SVGSVGElement | null): void {
  if (!svg) return;
  anime.remove(svg.querySelectorAll('.animavel'));
}

/**
 * Padrões SVG reutilizáveis de hachura para solo natural, concreto magro e reaterro.
 * Cada etapa informa um prefixo único para evitar conflito de IDs no DOM.
 */
export function PadroesTecnicos({ prefixo }: { prefixo: string }) {
  return (
    <defs>
      {/* Solo natural escavado */}
      <pattern
        id={`${prefixo}-solo`}
        width="10"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="10" height="10" fill="#F5EFE6" />
        <line x1="0" y1="0" x2="0" y2="10" stroke="#D6C3A5" strokeWidth="1.5" />
      </pattern>

      {/* Lastro de concreto magro / brita compactada */}
      <pattern id={`${prefixo}-concreto`} width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="#E2E8F0" />
        <circle cx="3" cy="4" r="0.9" fill="#94A3B8" />
        <circle cx="9" cy="8" r="0.8" fill="#64748B" />
        <polygon points="6,2 8,5 5,5" fill="#CBD5E1" />
      </pattern>

      {/* Solo de reaterro lateral compactado */}
      <pattern
        id={`${prefixo}-reaterro`}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-35)"
      >
        <rect width="8" height="8" fill="#EAD7BD" />
        <line x1="0" y1="0" x2="0" y2="8" stroke="#B68D5C" strokeWidth="1.3" />
      </pattern>
    </defs>
  );
}

export interface LinhaNivelSoloProps {
  tituloEsquerda: string;
  tituloDireita: string;
  xDireita?: number;
}

/**
 * Linha tracejada de referência do nível do piso (cota 0 cm) no topo do corte da vala.
 */
export function LinhaNivelSolo({
  tituloEsquerda,
  tituloDireita,
  xDireita = 228,
}: LinhaNivelSoloProps) {
  return (
    <g>
      <line
        x1="10"
        y1="65"
        x2="370"
        y2="65"
        stroke="#767777"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text x="16" y="56" fill="#475569" fontSize="9.5" fontWeight="700" fontFamily="monospace">
        {tituloEsquerda}
      </text>
      <text x={xDireita} y="56" fill="#1F4D2B" fontSize="9" fontWeight="700" fontFamily="monospace">
        {tituloDireita}
      </text>
    </g>
  );
}

export interface LastroBaseValaProps {
  prefixoPadrao: string;
  y?: number;
  className?: string;
}

/**
 * Representação do lastro nivelado no fundo da vala onde a caixa é assentada.
 */
export function LastroBaseVala({
  prefixoPadrao,
  y = 193,
  className,
}: LastroBaseValaProps) {
  return (
    <rect
      x="105"
      y={y}
      width="170"
      height="12"
      fill={`url(#${prefixoPadrao}-concreto)`}
      stroke="#64748B"
      strokeWidth="1.2"
      className={className}
      style={className ? { transformBox: 'fill-box', transformOrigin: 'center' } : undefined}
    />
  );
}
