import Dexie, { type Table } from 'dexie';
import produtoData from '../data/produto.json';
import type { ManualCache, ManualProduto, RegistroChecklist } from '../types';

/**
 * Banco local IndexedDB gerenciado pelo Dexie para armazenar o manual
 * e o progresso do checklist com suporte completo a funcionamento offline (RF05).
 */
class ManualPlatformDB extends Dexie {
  manuais!: Table<ManualCache, string>;
  registros!: Table<RegistroChecklist, number>;

  constructor() {
    super('ManualPlatformDB');

    this.version(1).stores({
      manuais: 'produtoId',
      registros:
        '++id, sessaoId, produtoId, etapaId, itemId, [sessaoId+produtoId+etapaId+itemId], sincronizado',
    });
  }
}

export const db = new ManualPlatformDB();

const SESSAO_STORAGE_KEY = 'ecocaixas_manual_sessao_id';

/**
 * Retorna um identificador persistente de sessão do instalador no dispositivo.
 * Caso o `localStorage` esteja bloqueado, gera um ID temporário em memória.
 */
export function obterOuCriarSessaoId(): string {
  try {
    const existente = localStorage.getItem(SESSAO_STORAGE_KEY);
    if (existente) return existente;

    const novoId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sessao-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    localStorage.setItem(SESSAO_STORAGE_KEY, novoId);
    return novoId;
  } catch {
    return `sessao-mem-${Date.now()}`;
  }
}

/**
 * Reúne todas as URLs de imagens citadas no manual (referências gerais e etapas).
 */
function coletarUrlsImagens(manual: ManualProduto): string[] {
  const urls = new Set<string>();

  for (const ref of manual.imagensReferencia ?? []) {
    if (ref.url) urls.add(ref.url);
  }

  for (const etapa of manual.etapas) {
    if (etapa.imagemUrl) urls.add(etapa.imagemUrl);
  }

  return Array.from(urls);
}

/**
 * Baixa e converte imagens estáticas do manual em Blobs para disponibilidade offline (RF05).
 * Ignora falhas de rede ou respostas HTML de fallback da SPA.
 */
async function baixarImagensParaBlob(
  manual: ManualProduto,
  blobsExistentes: Record<string, Blob>
): Promise<Record<string, Blob>> {
  const resultado: Record<string, Blob> = { ...blobsExistentes };
  const urls = coletarUrlsImagens(manual);

  await Promise.all(
    urls.map(async (url) => {
      if (resultado[url]) return;

      try {
        const resposta = await fetch(url);
        if (!resposta.ok) return;

        // Evita salvar página HTML de fallback como se fosse imagem válida
        const contentType = resposta.headers.get('content-type') ?? '';
        if (!contentType.startsWith('image/')) return;

        resultado[url] = await resposta.blob();
      } catch {
        // Sem conexão ou ativo ainda não publicado: segue usando o cache existente
      }
    })
  );

  return resultado;
}

export interface ResultadoCargaManual {
  manual: ManualCache;
  fonte: 'cache' | 'local-json';
  produtoNaoEncontrado: boolean;
}

/**
 * Carrega o manual identificado por `?produto=<id>` com estratégia cache-first no IndexedDB (RF02 / RF05).
 */
export async function carregarManualCacheFirst(
  produtoIdQuery: string | null
): Promise<ResultadoCargaManual> {
  const manualLocal = produtoData as ManualProduto;
  const idAlvo = produtoIdQuery?.trim() || manualLocal.produtoId;

  const emCache = await db.manuais.get(idAlvo);
  const correspondeAoJsonLocal = idAlvo === manualLocal.produtoId;

  // Se o produto vier de um registro já cacheado diferente do JSON embutido, devolve direto
  if (!correspondeAoJsonLocal && emCache) {
    return {
      manual: emCache,
      fonte: 'cache',
      produtoNaoEncontrado: false,
    };
  }

  const produtoNaoEncontrado = !correspondeAoJsonLocal && !emCache;
  const cacheAtual = emCache ?? (await db.manuais.get(manualLocal.produtoId));

  let imagensBlob: Record<string, Blob> = cacheAtual?.imagensBlob ?? {};

  if (typeof navigator === 'undefined' || navigator.onLine) {
    imagensBlob = await baixarImagensParaBlob(manualLocal, imagensBlob);
  }

  const manualAtualizado: ManualCache = {
    ...manualLocal,
    atualizadoEm: new Date().toISOString(),
    imagensBlob,
  };

  await db.manuais.put(manualAtualizado);

  return {
    manual: manualAtualizado,
    fonte: cacheAtual ? 'cache' : 'local-json',
    produtoNaoEncontrado,
  };
}

export interface AlternarItemParams {
  sessaoId: string;
  produtoId: string;
  etapaId: string;
  itemId: string;
  concluido: boolean;
}

/**
 * Grava ou atualiza a marcação de um item do checklist com timestamp para auditoria (RF03 / RF05).
 */
export async function alternarItemChecklist({
  sessaoId,
  produtoId,
  etapaId,
  itemId,
  concluido,
}: AlternarItemParams): Promise<void> {
  const existente = await db.registros
    .where('[sessaoId+produtoId+etapaId+itemId]')
    .equals([sessaoId, produtoId, etapaId, itemId])
    .first();

  const timestamp = new Date().toISOString();

  if (existente?.id !== undefined) {
    await db.registros.update(existente.id, {
      concluido,
      timestamp,
      sincronizado: false,
    });
    return;
  }

  await db.registros.add({
    sessaoId,
    produtoId,
    etapaId,
    itemId,
    concluido,
    timestamp,
    sincronizado: false,
  });
}
