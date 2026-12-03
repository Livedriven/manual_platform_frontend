import { Ollama } from 'ollama/browser';
import type { EtapaMontagem, ManualProduto, MensagemChat } from '../types';

const TAG_ESCALONAMENTO = '[ESCALONAR_TECNICO]';

const TERMOS_CRITICOS_ESCALONAMENTO = [
  'restaurante',
  'comercial',
  'lanchonete',
  'trinca',
  'trincad',
  'rachad',
  'quebrad',
  'veiculo',
  'veículo',
  'carro',
  'caminhao',
  'caminhão',
  '3 cozinha',
  'três cozinha',
  '4 cozinha',
  'quatro cozinha',
  'mais de 2',
];

function getOllamaUrl(): string {
  const envUrl = import.meta.env.VITE_OLLAMA_URL as string | undefined;
  return envUrl?.trim() || 'http://localhost:11434';
}

function getOllamaModel(): string {
  const envModel = import.meta.env.VITE_OLLAMA_MODEL as string | undefined;
  return envModel?.trim() || 'llama3.1:8b';
}

function criarClienteOllama(): Ollama {
  return new Ollama({
    host: getOllamaUrl(),
    headers: {
      // Evita página intermediária de aviso ao usar túnel ngrok em testes
      'ngrok-skip-browser-warning': 'true',
    },
  });
}

/**
 * Monta o System Prompt fechado estritamente nos dados do manual e normas (RF04).
 * Impede que o modelo invente medidas ou soluções fora da ABNT NBR 8160.
 */
export function construirSystemPrompt(
  manual: ManualProduto,
  etapaAtual?: EtapaMontagem | undefined
): string {
  const especificacoes = manual.normas.especificacoes.map((item) => `- ${item}`).join('\n');
  const restricoes = manual.normas.restricoes.map((item) => `- ${item}`).join('\n');

  const resumoEtapas = manual.etapas
    .map((etapa) => {
      const checklistTexto = etapa.checklist
        .map((item) => `${item.critico ? '[CRÍTICO] ' : ''}${item.texto}`)
        .join(' | ');

      return `Etapa ${etapa.ordem} (${etapa.titulo}): ${etapa.descricao}\n  Checklist: ${checklistTexto}`;
    })
    .join('\n');

  const focoEtapa = etapaAtual
    ? `\nETAPA EM EXECUÇÃO NO MOMENTO:\nEtapa ${etapaAtual.ordem} — ${etapaAtual.titulo}\n${etapaAtual.descricao}`
    : '';

  return [
    'Você é o Assistente Técnico Oficial da EcoCaixas Pré-Moldados.',
    'Responda em português do Brasil de forma objetiva, prática e segura para o instalador em obra.',
    'REGRAS ESTRITAS:',
    '1. Baseie-se EXCLUSIVAMENTE nas especificações, etapas e restrições deste manual e na norma citada. NÃO invente medidas, materiais, produtos ou soluções fora do manual.',
    `2. Se a dúvida fugir do escopo deste manual, envolver risco fora da norma (${manual.normas.codigo}), trinca na peça, passagem de veículos sobre a tampa, uso comercial/restaurante, mais de 2 cozinhas/pontos ou qualquer adaptação não prevista, oriente a NÃO prosseguir com improvisos e inclua exatamente a tag ${TAG_ESCALONAMENTO} ao final da resposta para liberar o contato direto com a engenharia.`,
    '',
    `PRODUTO: ${manual.nome} — ${manual.modelo}`,
    `NORMA APLICÁVEL: ${manual.normas.codigo}`,
    '',
    'ESPECIFICAÇÕES TÉCNICAS:',
    especificacoes,
    '',
    'PROIBIÇÕES E GATILHOS DE ESCALONAMENTO:',
    restricoes,
    '',
    'ETAPAS DO MANUAL:',
    resumoEtapas,
    focoEtapa,
  ].join('\n');
}

/**
 * Remove a tag interna `[ESCALONAR_TECNICO]` do texto exibido ao usuário
 * e informa se o botão de contato técnico deve ser liberado.
 */
export function processarRespostaAssistente(textoBruto: string): {
  textoLimpo: string;
  escalonarTecnico: boolean;
} {
  const temTag = textoBruto.includes(TAG_ESCALONAMENTO);
  const textoLimpo = textoBruto.replaceAll(TAG_ESCALONAMENTO, '').trim();

  return {
    textoLimpo,
    escalonarTecnico: temTag,
  };
}

/**
 * Verifica localmente se a pergunta menciona cenários críticos (trinca, veículo, uso comercial)
 * que exigem escalonamento imediato para a engenharia, mesmo antes da resposta da IA.
 */
function detectarGatilhoCriticoNaPergunta(pergunta: string): boolean {
  const perguntaNormalizada = pergunta.toLowerCase();
  return TERMOS_CRITICOS_ESCALONAMENTO.some((termo) =>
    perguntaNormalizada.includes(termo)
  );
}

export interface EnviarPerguntaParams {
  manual: ManualProduto;
  etapaAtual?: EtapaMontagem | undefined;
  historico: MensagemChat[];
  pergunta: string;
  onToken: (textoAtual: string, escalonar: boolean) => void;
}

/**
 * Envia a pergunta do instalador ao servidor Ollama em modo streaming,
 * atualizando a interface token a token e tratando fallback caso esteja offline.
 */
export async function enviarPerguntaAssistente({
  manual,
  etapaAtual,
  historico,
  pergunta,
  onToken,
}: EnviarPerguntaParams): Promise<{ texto: string; escalonarTecnico: boolean }> {
  const cliente = criarClienteOllama();
  const systemPrompt = construirSystemPrompt(manual, etapaAtual);
  const gatilhoLocal = detectarGatilhoCriticoNaPergunta(pergunta);

  // Limita o histórico às últimas 6 mensagens para manter o contexto rápido e focado
  const mensagens = [
    { role: 'system', content: systemPrompt },
    ...historico.slice(-6).map((msg) => ({
      role: msg.autor === 'usuario' ? 'user' : 'assistant',
      content: msg.texto,
    })),
    { role: 'user', content: pergunta },
  ];

  let acumulado = '';

  try {
    const stream = await cliente.chat({
      model: getOllamaModel(),
      messages: mensagens,
      stream: true,
      options: {
        temperature: 0.1,
      },
    });

    for await (const parte of stream) {
      acumulado += parte.message.content;
      const { textoLimpo, escalonarTecnico } = processarRespostaAssistente(acumulado);
      onToken(textoLimpo, escalonarTecnico || gatilhoLocal);
    }

    const resultadoFinal = processarRespostaAssistente(acumulado);
    return {
      texto: resultadoFinal.textoLimpo,
      escalonarTecnico: resultadoFinal.escalonarTecnico || gatilhoLocal,
    };
  } catch (erro) {
    const semInternet = typeof navigator !== 'undefined' && !navigator.onLine;
    const mensagemOffline = semInternet
      ? 'Você está offline no momento. O manual e o checklist continuam funcionando normalmente no dispositivo, mas o assistente de IA requer conexão com o servidor.'
      : 'Não foi possível conectar ao servidor do Assistente Técnico (Ollama). Confira as instruções da etapa acima ou acione diretamente o suporte técnico pelo WhatsApp.';

    console.warn('Falha ao consultar Ollama:', erro);
    onToken(mensagemOffline, true);

    return {
      texto: mensagemOffline,
      escalonarTecnico: true,
    };
  }
}

/**
 * Monta o link `wa.me` preenchido com o modelo do produto e a etapa atual da instalação.
 */
export function montarLinkWhatsappSuporte(
  whatsappSuporte: string,
  manual: ManualProduto,
  etapaAtual?: EtapaMontagem | undefined
): string {
  const numeroLimpo = whatsappSuporte.replace(/\D/g, '');
  const contextoEtapa = etapaAtual
    ? ` na Etapa ${etapaAtual.ordem} (${etapaAtual.titulo})`
    : '';

  const mensagem = encodeURIComponent(
    `Olá! Preciso de suporte técnico para a instalação do produto "${manual.nome}" (${manual.modelo})${contextoEtapa}.`
  );

  return `https://wa.me/${numeroLimpo}?text=${mensagem}`;
}
