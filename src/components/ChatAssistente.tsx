import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LuArrowLeft, LuLoader, LuSend } from 'react-icons/lu';
import { enviarPerguntaAssistente } from '../services/ollama';
import type { EtapaMontagem, ManualProduto, MensagemChat } from '../types';
import { DuvidasRapidas } from './chat/DuvidasRapidas';
import { ListaMensagensChat } from './chat/ListaMensagensChat';

export interface ChatAssistenteProps {
  aberto: boolean;
  onFechar: () => void;
  manual: ManualProduto;
  etapaAtual?: EtapaMontagem | undefined;
}

/**
 * Cria a mensagem inicial de boas-vindas do assistente para o produto carregado.
 */
function criarMensagemBoasVindas(nomeProduto: string): MensagemChat {
  return {
    id: 'boas-vindas',
    autor: 'assistente',
    texto: `Olá! Estou aqui para ajudar na instalação da sua ${nomeProduto}. Toque numa dúvida acima ou escreva sua pergunta abaixo.`,
    timestamp: new Date().toISOString(),
    escalonarTecnico: false,
  };
}

/**
 * Gaveta modal do Assistente Técnico (RF04).
 * Exibe atalhos de dúvidas frequentes, histórico de conversa com streaming via Ollama
 * e formulário para envio de novas perguntas.
 */
export function ChatAssistente({
  aberto,
  onFechar,
  manual,
  etapaAtual,
}: ChatAssistenteProps) {
  const [mensagens, setMensagens] = useState<MensagemChat[]>(() => [
    criarMensagemBoasVindas(manual.nome),
  ]);
  const [entrada, setEntrada] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mostrarAtalhos, setMostrarAtalhos] = useState(true);
  const fimListaRef = useRef<HTMLDivElement | null>(null);

  // Mantém a rolagem no final sempre que novas mensagens chegarem
  useEffect(() => {
    if (!aberto) return;
    fimListaRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensagens, aberto]);

  if (!aberto) return null;

  const enviar = async (textoPergunta: string) => {
    const perguntaLimpa = textoPergunta.trim();
    if (!perguntaLimpa || enviando) return;

    const agora = new Date().toISOString();
    const idAssistente = `ast-${Date.now() + 1}`;

    const msgUsuario: MensagemChat = {
      id: `usr-${Date.now()}`,
      autor: 'usuario',
      texto: perguntaLimpa,
      timestamp: agora,
    };

    const msgAssistenteInicial: MensagemChat = {
      id: idAssistente,
      autor: 'assistente',
      texto: 'Consultando manual técnico...',
      timestamp: agora,
      escalonarTecnico: false,
    };

    const historicoSnapshot = [...mensagens, msgUsuario];

    setMensagens([...historicoSnapshot, msgAssistenteInicial]);
    setEntrada('');
    setMostrarAtalhos(false);
    setEnviando(true);

    await enviarPerguntaAssistente({
      manual,
      etapaAtual,
      historico: historicoSnapshot,
      pergunta: perguntaLimpa,
      onToken: (textoAtual, escalonar) => {
        setMensagens((prev) =>
          prev.map((m) =>
            m.id === idAssistente
              ? { ...m, texto: textoAtual || '...', escalonarTecnico: escalonar }
              : m
          )
        );
      },
    });

    setEnviando(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void enviar(entrada);
  };

  const subtituloContexto = etapaAtual
    ? `Passo ${etapaAtual.ordem}`
    : manual.normas.codigo.split(' ')[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Ajuda Ecocaixas"
    >
      <div className="eco-enter flex flex-col w-full sm:w-[420px] h-[92dvh] sm:h-full bg-white text-[#1F2421] rounded-t-3xl sm:rounded-none shadow-2xl overflow-hidden">
        {/* Cabeçalho do atendimento */}
        <header className="flex items-center justify-between gap-3 px-4 py-3.5 bg-[#1F4D2B] text-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onFechar}
              aria-label="Voltar para o guia"
              className="h-9 w-9 shrink-0 rounded-full bg-[#E8F3E8] hover:bg-white text-[#1F4D2B] flex items-center justify-center transition active:scale-95 cursor-pointer"
            >
              <LuArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <h2 className="text-sm font-bold leading-tight truncate">Ajuda Ecocaixas</h2>
              <p className="text-[11px] text-[#DDE5DA] truncate">
                Atendimento para a obra • {subtituloContexto}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMostrarAtalhos((prev) => !prev)}
            className="shrink-0 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-[11px] font-bold text-white transition cursor-pointer"
          >
            {mostrarAtalhos ? 'Ocultar dúvidas' : 'Dúvidas comuns'}
          </button>
        </header>

        {/* Área de conversa com rolagem vertical única */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 flex flex-col gap-3 bg-white">
          {mostrarAtalhos && (
            <DuvidasRapidas
              desabilitado={enviando}
              onSelecionarDuvida={(duvida) => void enviar(duvida)}
            />
          )}

          <ListaMensagensChat
            mensagens={mensagens}
            manual={manual}
            etapaAtual={etapaAtual}
          />

          <div ref={fimListaRef} />
        </div>

        {/* Barra inferior de digitação */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 p-3 bg-white border-t border-[#E2E2E2] shrink-0"
        >
          <input
            type="text"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            placeholder="Escreva sua dúvida aqui..."
            disabled={enviando}
            className="flex-1 rounded-xl bg-[#F2F2F2] border border-[#C6C6C7] px-3.5 py-2.5 text-sm text-[#1F2421] placeholder:text-[#767777] focus:outline-none focus:border-[#2D7A3E] focus:bg-white transition"
          />

          <button
            type="submit"
            disabled={enviando || !entrada.trim()}
            aria-label="Enviar pergunta"
            className="h-11 w-11 shrink-0 rounded-xl bg-[#2D7A3E] hover:bg-[#1F4D2B] disabled:opacity-40 text-white flex items-center justify-center transition active:scale-95 cursor-pointer"
          >
            {enviando ? (
              <LuLoader className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <LuSend className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
