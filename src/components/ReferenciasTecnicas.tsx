import { useState } from 'react';
import { LuChevronDown, LuChevronUp, LuClipboardList } from 'react-icons/lu';
import type { ImagemReferencia } from '../types';

export interface ReferenciasTecnicasProps {
  imagens: ImagemReferencia[];
  codigoNorma: string;
}

/**
 * Painel retrátil com os desenhos técnicos de referência (planta baixa, corte e medidas)
 * citados nas normas do produto. Oculta automaticamente imagens que falharem ao carregar.
 */
export function ReferenciasTecnicas({ imagens, codigoNorma }: ReferenciasTecnicasProps) {
  const [aberto, setAberto] = useState(false);
  const [imagensOcultas, setImagensOcultas] = useState<Record<string, boolean>>({});

  if (imagens.length === 0) return null;

  const normaCurta = codigoNorma.split('/')[0]?.trim() ?? codigoNorma;

  const ocultarImagemComErro = (id: string) => {
    setImagensOcultas((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section className="rounded-2xl bg-[#F2F2F2] border border-[#C6C6C7] overflow-hidden">
      <button
        type="button"
        onClick={() => setAberto((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold text-[#1F4D2B] hover:bg-[#E8F3E8] transition cursor-pointer"
      >
        <span className="inline-flex items-center gap-2">
          <LuClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Desenhos de Referência ({normaCurta})</span>
        </span>

        <span className="inline-flex items-center gap-1">
          <span>{aberto ? 'Ocultar' : 'Abrir'}</span>
          {aberto ? (
            <LuChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <LuChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {aberto && (
        <div className="p-4 pt-2 flex flex-col gap-3 border-t border-[#C6C6C7] bg-white">
          {imagens.map((imgRef) => {
            if (imagensOcultas[imgRef.id]) return null;

            return (
              <figure
                key={imgRef.id}
                className="rounded-xl border border-[#E2E2E2] bg-[#F8FAFC] p-3 flex flex-col gap-2"
              >
                <figcaption className="text-xs font-bold text-[#1F2421]">
                  {imgRef.titulo}
                </figcaption>

                <img
                  src={imgRef.url}
                  alt={imgRef.titulo}
                  onError={() => ocultarImagemComErro(imgRef.id)}
                  className="w-full max-h-72 object-contain rounded-lg bg-white"
                />
              </figure>
            );
          })}
        </div>
      )}
    </section>
  );
}
