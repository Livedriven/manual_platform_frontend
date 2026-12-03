import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { LuChevronDown, LuChevronUp, LuRuler } from 'react-icons/lu';
import { alternarItemChecklist, db } from '../db/database';
import { useBlobUrl } from '../hooks/useBlobUrl';
import type { EtapaMontagem, RegistroChecklist } from '../types';
import { AnimacaoEtapa } from './AnimacaoEtapa';
import { AlertaEtapa } from './etapa/AlertaEtapa';
import { ChecklistEtapa } from './etapa/ChecklistEtapa';
import { NavegacaoEtapa } from './etapa/NavegacaoEtapa';

export interface EtapaViewerProps {
  produtoId: string;
  sessaoId: string;
  etapa: EtapaMontagem;
  indiceAtual: number;
  totalEtapas: number;
  imagensBlob?: Record<string, Blob> | undefined;
  etapaFinalConcluida: boolean;
  onAnterior: () => void;
  onProxima: () => void;
}

/**
 * Exibe uma etapa completa do guia de montagem: cabeçalho explicativo,
 * diagrama animado em SVG, desenho auxiliar opcional, alerta técnico e checklist obrigatório.
 */
export function EtapaViewer({
  produtoId,
  sessaoId,
  etapa,
  indiceAtual,
  totalEtapas,
  imagensBlob,
  etapaFinalConcluida,
  onAnterior,
  onProxima,
}: EtapaViewerProps) {
  const [imagemFalhou, setImagemFalhou] = useState(false);
  const [mostrarImagem, setMostrarImagem] = useState(false);
  const [shakeLock, setShakeLock] = useState(false);

  // Busca em tempo real os registros salvos para esta etapa no IndexedDB
  const registros = useLiveQuery(
    () =>
      db.registros
        .where('sessaoId')
        .equals(sessaoId)
        .filter((r) => r.produtoId === produtoId && r.etapaId === etapa.id)
        .toArray(),
    [sessaoId, produtoId, etapa.id]
  );

  // Indexa os registros por itemId para acesso rápido na renderização
  const mapaRegistros = useMemo(() => {
    const mapa = new Map<string, RegistroChecklist>();
    for (const registro of registros ?? []) {
      mapa.set(registro.itemId, registro);
    }
    return mapa;
  }, [registros]);

  // Reinicia o estado da imagem auxiliar sempre que o usuário troca de etapa
  useEffect(() => {
    setImagemFalhou(false);
    setMostrarImagem(false);
  }, [etapa.id]);

  // Resolve a imagem da etapa priorizando o Blob salvo offline (RF05)
  const blobDaEtapa = etapa.imagemUrl ? imagensBlob?.[etapa.imagemUrl] : undefined;
  const blobUrl = useBlobUrl(blobDaEtapa, etapa.id);
  const srcImagem = blobUrl ?? etapa.imagemUrl ?? null;

  // Calcula itens críticos pendentes e total de itens já confirmados
  const pendentesCriticos = useMemo(
    () =>
      etapa.checklist.filter(
        (item) => item.critico && !mapaRegistros.get(item.id)?.concluido
      ),
    [etapa.checklist, mapaRegistros]
  );

  const totalMarcados = useMemo(
    () => etapa.checklist.filter((item) => mapaRegistros.get(item.id)?.concluido).length,
    [etapa.checklist, mapaRegistros]
  );

  const alternarItem = (itemId: string, proximoValor: boolean) => {
    void alternarItemChecklist({
      sessaoId,
      produtoId,
      etapaId: etapa.id,
      itemId,
      concluido: proximoValor,
    });
  };

  const acionarAvisoBloqueio = () => {
    setShakeLock(true);
    setTimeout(() => setShakeLock(false), 450);
  };

  return (
    <section key={etapa.id} className="eco-enter flex flex-col gap-4">
      {/* Cabeçalho da etapa */}
      <div>
        <span className="text-xs font-bold text-[#2D7A3E] uppercase tracking-wide">
          Etapa {etapa.ordem} de {totalEtapas}
        </span>

        <h2 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#1F4D2B] leading-tight">
          {etapa.titulo}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#4A4D4A]">{etapa.descricao}</p>
      </div>

      {/* Layout principal: diagrama à esquerda e checklist/ações à direita no desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <AnimacaoEtapa animacaoId={etapa.animacaoId} />

          {/* Desenho técnico auxiliar retrátil (quando disponível) */}
          {srcImagem && !imagemFalhou && (
            <div className="rounded-2xl border border-[#C6C6C7] bg-[#F2F2F2] overflow-hidden">
              <button
                type="button"
                onClick={() => setMostrarImagem((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-bold text-[#1F4D2B] hover:bg-[#E8F3E8] transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <LuRuler className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Ver desenho técnico auxiliar</span>
                </span>

                <span className="inline-flex items-center gap-1">
                  <span>{mostrarImagem ? 'Ocultar' : 'Abrir'}</span>
                  {mostrarImagem ? (
                    <LuChevronUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <LuChevronDown className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
              </button>

              {mostrarImagem && (
                <div className="p-3 border-t border-[#C6C6C7] bg-white flex justify-center">
                  <img
                    src={srcImagem}
                    alt={`Ilustração técnica da ${etapa.titulo}`}
                    onError={() => setImagemFalhou(true)}
                    className="max-h-64 w-auto rounded-lg object-contain"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Painel de alerta, checklist obrigatório e navegação */}
        <div className="lg:col-span-5 flex flex-col gap-3.5">
          <AlertaEtapa animacaoId={etapa.animacaoId} />

          <ChecklistEtapa
            itens={etapa.checklist}
            mapaRegistros={mapaRegistros}
            totalMarcados={totalMarcados}
            onAlternarItem={alternarItem}
          />

          <NavegacaoEtapa
            quantidadePendentesCriticos={pendentesCriticos.length}
            ehPrimeira={indiceAtual === 0}
            ehUltima={indiceAtual === totalEtapas - 1}
            etapaFinalConcluida={etapaFinalConcluida}
            shakeLock={shakeLock}
            onAnterior={onAnterior}
            onProxima={onProxima}
            onTentativaBloqueada={acionarAvisoBloqueio}
          />
        </div>
      </div>
    </section>
  );
}
