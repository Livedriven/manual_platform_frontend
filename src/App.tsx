import { useMemo, useState } from 'react';
import { BarraProgressoEtapas } from './components/BarraProgressoEtapas';
import { BotaoAjudaFlutuante } from './components/BotaoAjudaFlutuante';
import { CabecalhoManual } from './components/CabecalhoManual';
import { CapaManual } from './components/CapaManual';
import { ChatAssistente } from './components/ChatAssistente';
import { EtapaViewer } from './components/EtapaViewer';
import { ReferenciasTecnicas } from './components/ReferenciasTecnicas';
import { SidebarEtapas } from './components/SidebarEtapas';
import { obterOuCriarSessaoId } from './db/database';
import { useManualOffline } from './hooks/useManualOffline';
import { useProgressoManual } from './hooks/useProgressoManual';
import { useStatusRede } from './hooks/useStatusRede';

type TelaAtiva = 'capa' | 'etapas';

/**
 * Rola suavemente a página para o topo após trocas de tela ou de etapa.
 */
function rolarParaTopo(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Componente raiz do Guia Interativo Ecocaixas.
 * Orquestra o estado da tela ativa (capa ou etapas), o progresso salvo no Dexie
 * e a abertura do assistente técnico.
 */
export function App() {
  const [tela, setTela] = useState<TelaAtiva>('capa');
  const [indiceEtapa, setIndiceEtapa] = useState(0);
  const [etapaFinalConcluida, setEtapaFinalConcluida] = useState(false);
  const [chatAberto, setChatAberto] = useState(false);

  const online = useStatusRede();
  const sessaoId = useMemo(() => obterOuCriarSessaoId(), []);
  const { manual, erroCarga, avisoProduto } = useManualOffline();
  const {
    etapasOrdenadas,
    etapasConcluidasSet,
    maiorIndiceDesbloqueado,
    temProgressoSalvo,
  } = useProgressoManual(manual, sessaoId);

  const etapaAtual = etapasOrdenadas[indiceEtapa];

  // Estado de erro ao carregar o manual offline
  if (erroCarga) {
    return (
      <main className="min-h-screen bg-white text-[#1F2421] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[#FFEDEA] border border-[#B33A3A] p-5 text-sm text-[#8C2424]">
          <h1 className="font-bold text-base mb-1">Falha ao abrir manual</h1>
          <p>{erroCarga}</p>
        </div>
      </main>
    );
  }

  // Estado de carregamento inicial enquanto o IndexedDB/JSON é lido
  if (!manual || !etapaAtual) {
    return (
      <main className="min-h-screen bg-white text-[#767777] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-sm">
          <div className="h-8 w-8 rounded-full border-2 border-[#2D7A3E] border-t-transparent animate-spin" />
          <span>Carregando manual offline-first...</span>
        </div>
      </main>
    );
  }

  // Abre uma etapa específica limpando o estado de conclusão final e opcionalmente rolando ao topo
  const irParaEtapa = (indice: number, comScroll = false) => {
    setEtapaFinalConcluida(false);
    setIndiceEtapa(indice);
    setTela('etapas');

    if (comScroll) {
      rolarParaTopo();
    }
  };

  const handleAnterior = () => {
    irParaEtapa(Math.max(0, indiceEtapa - 1), true);
  };

  const handleProxima = () => {
    if (indiceEtapa < etapasOrdenadas.length - 1) {
      irParaEtapa(indiceEtapa + 1, true);
      return;
    }

    setEtapaFinalConcluida(true);
  };

  return (
    <div className="min-h-screen bg-white text-[#1F2421] pb-24">
      <CabecalhoManual
        online={online}
        onVoltarCapa={() => setTela('capa')}
        onAbrirChat={() => setChatAberto(true)}
      />

      <main className="max-w-6xl mx-auto px-4 pt-5 sm:pt-7 flex flex-col gap-6">
        {avisoProduto && (
          <div className="rounded-2xl border border-[#E8890C] bg-[#FFF3E0] px-4 py-3 text-xs text-[#5C3A05]">
            Código de produto da URL não encontrado localmente; exibindo o guia padrão{' '}
            <code className="font-mono font-bold">{manual.produtoId}</code>.
          </div>
        )}

        {tela === 'capa' && (
          <CapaManual
            manual={manual}
            totalEtapas={etapasOrdenadas.length}
            temProgressoSalvo={temProgressoSalvo}
            maiorIndiceDesbloqueado={maiorIndiceDesbloqueado}
            onIniciarDoComeco={() => irParaEtapa(0, true)}
            onContinuarOndeParei={() => irParaEtapa(maiorIndiceDesbloqueado, true)}
          />
        )}

        {tela === 'etapas' && (
          <div className="flex flex-col gap-5">
            <BarraProgressoEtapas
              etapas={etapasOrdenadas}
              etapaAtual={etapaAtual}
              indiceAtual={indiceEtapa}
              etapasConcluidasSet={etapasConcluidasSet}
              maiorIndiceDesbloqueado={maiorIndiceDesbloqueado}
              onSelecionarEtapa={(indice) => irParaEtapa(indice)}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <SidebarEtapas
                etapas={etapasOrdenadas}
                indiceAtual={indiceEtapa}
                etapasConcluidasSet={etapasConcluidasSet}
                maiorIndiceDesbloqueado={maiorIndiceDesbloqueado}
                onSelecionarEtapa={(indice) => irParaEtapa(indice)}
                onVoltarCapa={() => setTela('capa')}
              />

              <div className="lg:col-span-9 flex flex-col gap-5">
                <EtapaViewer
                  produtoId={manual.produtoId}
                  sessaoId={sessaoId}
                  etapa={etapaAtual}
                  indiceAtual={indiceEtapa}
                  totalEtapas={etapasOrdenadas.length}
                  imagensBlob={manual.imagensBlob}
                  etapaFinalConcluida={etapaFinalConcluida}
                  onAnterior={handleAnterior}
                  onProxima={handleProxima}
                />

                <ReferenciasTecnicas
                  imagens={manual.imagensReferencia ?? []}
                  codigoNorma={manual.normas.codigo}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <BotaoAjudaFlutuante onClick={() => setChatAberto(true)} />

      <ChatAssistente
        aberto={chatAberto}
        onFechar={() => setChatAberto(false)}
        manual={manual}
        etapaAtual={tela === 'etapas' ? etapaAtual : undefined}
      />
    </div>
  );
}

export default App;
