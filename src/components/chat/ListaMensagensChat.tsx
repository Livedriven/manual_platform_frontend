import { FaWhatsapp } from 'react-icons/fa';
import { montarLinkWhatsappSuporte } from '../../services/ollama';
import type { EtapaMontagem, ManualProduto, MensagemChat } from '../../types';

export interface ListaMensagensChatProps {
  mensagens: MensagemChat[];
  manual: ManualProduto;
  etapaAtual?: EtapaMontagem | undefined;
}

/**
 * Renderiza o histórico de balões de conversa entre o instalador e o assistente técnico,
 * incluindo o botão de escalonamento para WhatsApp quando necessário.
 */
export function ListaMensagensChat({
  mensagens,
  manual,
  etapaAtual,
}: ListaMensagensChatProps) {
  return (
    <>
      {mensagens.map((msg) => {
        const ehUsuario = msg.autor === 'usuario';

        const alinhamento = ehUsuario ? 'self-end items-end' : 'self-start items-start';
        const estiloBalao = ehUsuario
          ? 'bg-[#E8F3E8] text-[#1F4D2B] border border-[#2D7A3E]/25 rounded-br-sm'
          : 'bg-[#F2F2F2] text-[#1F2421] border border-[#E2E2E2] rounded-bl-sm';

        return (
          <div key={msg.id} className={`eco-enter flex flex-col gap-2 max-w-[88%] ${alinhamento}`}>
            <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${estiloBalao}`}>
              <span className="block text-[11px] font-bold mb-1 text-[#1F4D2B]">
                {ehUsuario ? 'Você' : 'Técnico Ecocaixas'}
              </span>
              {msg.texto}
            </div>

            {msg.escalonarTecnico && (
              <a
                href={montarLinkWhatsappSuporte(
                  manual.normas.whatsappSuporte,
                  manual,
                  etapaAtual
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2D7A3E] hover:bg-[#1F4D2B] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition"
              >
                <FaWhatsapp className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Falar com Suporte Técnico (WhatsApp)</span>
              </a>
            )}
          </div>
        );
      })}
    </>
  );
}
