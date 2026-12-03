// ==========================================
// 1. Estrutura do Manual (src/data/produto.json)
// ==========================================

/** Item individual de verificação exibido no checklist da etapa. */
export interface ItemChecklist {
  id: string;
  texto: string;
  /** `true` bloqueia o avanço para a próxima etapa até ser marcado (RF03). */
  critico: boolean;
}

/** Etapa sequencial do guia de montagem passo a passo. */
export interface EtapaMontagem {
  id: string;
  ordem: number;
  titulo: string;
  descricao: string;
  /** Identifica qual diagrama SVG o componente `AnimacaoEtapa` deve renderizar. */
  animacaoId: string;
  /** Apoio visual estático opcional em formato de imagem. */
  imagemUrl?: string | undefined;
  checklist: ItemChecklist[];
}

/** Regras técnicas, restrições de uso e canal de suporte do produto. */
export interface NormaTecnica {
  codigo: string;
  especificacoes: string[];
  /** Proibições normativas que alimentam o prompt fechado da IA (RF04). */
  restricoes: string[];
  whatsappSuporte: string;
}

/** Desenho técnico de referência (ex.: planta baixa ou corte). */
export interface ImagemReferencia {
  id: string;
  titulo: string;
  url: string;
}

/** Estrutura completa do manual carregada do JSON de produto. */
export interface ManualProduto {
  produtoId: string;
  nome: string;
  modelo: string;
  imagensReferencia?: ImagemReferencia[] | undefined;
  normas: NormaTecnica;
  etapas: EtapaMontagem[];
}

// ==========================================
// 2. Persistência Offline — Dexie.js (RF05)
// ==========================================

/** Manual salvo no IndexedDB com data de atualização e imagens convertidas em Blob. */
export interface ManualCache extends ManualProduto {
  atualizadoEm: string;
  imagensBlob?: Record<string, Blob> | undefined;
}

/** Registro individual de marcação de um item de checklist pelo instalador. */
export interface RegistroChecklist {
  /** Chave primária auto-incrementada (`++id`) gerenciada pelo Dexie. */
  id?: number | undefined;
  sessaoId: string;
  produtoId: string;
  etapaId: string;
  itemId: string;
  concluido: boolean;
  timestamp: string;
  sincronizado: boolean;
}

// ==========================================
// 3. Assistente Técnico — Ollama (RF04)
// ==========================================

export type AutorMensagem = 'usuario' | 'assistente';

/** Mensagem exibida no histórico da gaveta do Assistente Técnico. */
export interface MensagemChat {
  id: string;
  autor: AutorMensagem;
  texto: string;
  timestamp: string;
  /** `true` exibe o botão de contato direto com o suporte técnico via WhatsApp. */
  escalonarTecnico?: boolean | undefined;
}
