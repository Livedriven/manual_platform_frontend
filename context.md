## Visão Geral e Premissa Arquitetural

O projeto consiste em um **protótipo rápido ("protótipo sujo") mobile-first** de uma plataforma de manuais interativos para montagem de artefatos hidráulicos. Para priorizar velocidade de entrega e simplicidade operacional, descartou-se qualquer backend tradicional, sistema de autenticação ou banco de dados de produção (como FastAPI, PostgreSQL ou pgvector).

Toda a aplicação roda no navegador como um **PWA offline-first**, sustentada por:

* **Fonte única de dados:** Um arquivo estruturado `produto.json` por artefato hidráulico.
* **Persistência local:** IndexedDB gerenciado pelo Dexie.js diretamente no dispositivo do instalador.
* **Inteligência Artificial externa:** Servidor remoto rodando Ollama (Llama 3.1 8B) exposto via túnel seguro HTTPS com ngrok.

---

## Requisitos Funcionais e Decisões de Produto

* **RF02 — Acesso Instantâneo via QR Code:** O usuário escaneia o QR Code da peça e abre o manual diretamente no navegador móvel através de parâmetro de query string (`?produto=<id>`), sem telas de login, cadastro ou instalação obrigatória em loja de aplicativos.
* **RF03 — Checklist Guiado com Trava Crítica:** A montagem é dividida em etapas sequenciais com diagramas animados e lista de verificação. Itens sinalizados com `critico: true` bloqueiam fisicamente o botão de avanço para a etapa seguinte até que sejam marcados, gravando o timestamp de cada confirmação.
* **RF04 — Assistente Técnico Restrito (Llama 3.1):** Gaveta de chat em texto (com respostas em *streaming*) restrita exclusivamente às instruções do manual carregado e às normas técnicas aplicáveis (ex.: ABNT NBR 8160). Configurado com temperatura baixa para evitar alucinações; quando a pergunta foge do escopo do manual ou envolve risco fora de norma, a IA aciona uma flag de escalonamento (`escalonarTecnico: true`) que libera um botão de contato direto com o suporte técnico (WhatsApp).
* **RF05 — Operação Offline-First e Sincronização:** Estratégia *cache-first* no IndexedDB. No primeiro acesso com internet, o app salva o JSON do manual e converte as imagens estáticas em `Blob`s locais; todo o progresso do checklist e os registros de auditoria ficam salvos localmente para uso sem sinal e sincronização posterior.

---

## Stack Tecnológica e Configurações

A base de pacotes e ferramentas de build já está definida no projeto:

| Camada | Tecnologia / Versão | Papel no Protótipo | Decisões Técnicas Aplicadas |
| --- | --- | --- | --- |
| **Core & Build** | React `^19.3.1`, Vite `^8.4.1`, TypeScript `^7.0.2` | Interface SPA e empacotamento rápido | Uso de `verbatimModuleSyntax` e `resolveJsonModule` para importar `produto.json` tipado |
| **Estilização** | Tailwind CSS `^4.3.5` (`@tailwindcss/vite`) | Layout mobile-first responsivo | Configuração v4 integrada direto como plugin do Vite sem `tailwind.config.js` legado |
| **PWA / Offline** | `vite-plugin-pwa` `^2.0.0` | Service Worker e instalação na tela inicial | Configurado com `registerType: "autoUpdate"` |
| **Banco Local** | Dexie `^4.4.7` + `dexie-react-hooks` `^4.4.0` | Camada reativa sobre IndexedDB | Hook `useLiveQuery` usado diretamente nos componentes para reatividade instantânea sem estado global |
| **Animações** | Anime.js `^3.2.2` + `@types/animejs` | Animação de encaixe e montagem de peças | Diagramas em `<svg>` inline animados via `anime.timeline()`, desacoplados do JSON por `animacaoId` |
| **IA & Túnel** | `ollama` `^0.6.4` + Llama 3.1 8B + ngrok | Assistente técnico remoto | Importação via `'ollama/browser'`; túnel HTTPS com `--host-header="localhost:11434"` e `OLLAMA_ORIGINS="*"`

 |

### Detalhes Críticos de Configuração

* **TypeScript (`tsconfig.json`):** Estão ativas as regras estritas `"noUncheckedIndexedAccess": true` e `"exactOptionalPropertyTypes": true`. Isso exige validação ao acessar etapas por índice (`etapas[indice]`) e tipagem explícita `| undefined` em campos opcionais. Na chave `"types"`, deve constar `["vite-plugin-pwa/client", "animejs"]` (sem o prefixo `@types/`).


* **React 19 StrictMode + Anime.js:** Como o React 19 monta efeitos duas vezes em desenvolvimento, toda timeline do Anime.js deve limpar os alvos com `anime.remove()` no `return` do `useEffect`.
* **Variáveis de Ambiente:** O `.gitignore` já ignora arquivos `*.local`, permitindo salvar a URL dinâmica do ngrok em `.env.local` (ex.: `VITE_OLLAMA_URL`) sem expô-la no repositório.



---

## Arquitetura de Pastas

Adotou-se uma estrutura **plana dentro de `src/**` para evitar camadas desnecessárias e concentrar cada responsabilidade em um único arquivo:

```text
manual_platform_frontend/
├── public/
│   └── imagens/               # Imagens estáticas de apoio convertidas em Blob no Dexie
└── src/
    ├── data/
    │   └── produto.json       # Manual do artefato, etapas, travas críticas e regras da NBR
    ├── db/
    │   └── database.ts        # Instância do Dexie.js (tabelas manuais e registros) e rotina cache-first
    ├── services/
    │   └── ollama.ts          # Cliente ollama/browser (ngrok), System Prompt fechado e gatilho técnico
    ├── components/
    │   ├── EtapaViewer.tsx    # Renderiza SVG animado (Anime.js), checklist (useLiveQuery) e trava RF03
    │   └── ChatAssistente.tsx # Gaveta de chat em streaming com Llama 3.1 e botão de escalonamento RF04
    ├── types.ts               # Interfaces TypeScript únicas para JSON, Dexie e Chat
    ├── index.css              # Diretiva @import "tailwindcss";
    ├── main.tsx               # Ponto de entrada React
    └── App.tsx                # Lê ?produto= da URL e controla a navegação entre etapas (RF02)[cite: 1, 2]

```

---

## Contratos de Dados (`src/types.ts`)

O arquivo `src/types.ts` foi modelado em três blocos principais para garantir tipagem ponta a ponta:

1. **Estrutura do Manual (`ManualProduto`):** Contém `produtoId`, `nome`, `modelo`, `normas` (`NormaTecnica` com código da norma, especificações, restrições para a IA e `whatsappSuporte`) e `etapas` (`EtapaMontagem` com `ordem`, `titulo`, `descricao`, `animacaoId`, `imagemUrl` opcional e array de `ItemChecklist` com a flag `critico`).
2. **Persistência Offline (`ManualCache` e `RegistroChecklist`):** Estende o manual com `atualizadoEm` e um mapa `imagensBlob` (`Record<string, Blob>`) para armazenamento binário offline, além de registrar cada marcação de checklist com `id` auto-incrementado, `sessaoId`, `produtoId`, `etapaId`, `itemId`, `concluido`, `timestamp` e `sincronizado`.
3. **Assistente Técnico (`MensagemChat`):** Tipagem das mensagens (`id`, `autor`: `'usuario' | 'assistente'`, `texto`, `timestamp` e a flag booleana `escalonarTecnico`).

---

## Status Atual e Sequência de Implementação

### O que já está pronto

* Levantamento de requisitos (RF02 a RF05) e definição da arquitetura offline-first concluídos.
* Árvore de diretórios (`public/imagens`, `src/components`, `src/data`, `src/db`, `src/services`) criada no projeto.


* Dependências principais (`react`, `vite`, `tailwindcss` v4, `vite-plugin-pwa`, `dexie`, `dexie-react-hooks`, `ollama`) instaladas no `package.json`.


* Configurações base de `tsconfig.json` e `vite.config.ts` estruturadas.



### Ajustes Pendentes Antes de Codar

1. **Instalar Anime.js:** Rodar `npm install animejs@^3.2.2 && npm install -D @types/animejs` e garantir `"types": ["vite-plugin-pwa/client", "animejs"]` no `tsconfig.json`.
2. **Garantir CSS do Tailwind:** Criar/verificar `src/index.css` com `@import "tailwindcss";` e importá-lo em `src/main.tsx`.
3. **Limpar Manifesto PWA:** Atualizar o bloco `manifest` dentro de `vite.config.ts` (atualmente com título `"Ollama Local Chat"` e ícones ainda não criados em `public/`) para refletir o manual hidráulico sem erros de ativo ausente.



### Ordem de Criação dos Arquivos de Código

1. **`src/types.ts`:** Salvar as interfaces já definidas.
2. **`src/data/produto.json`:** Popular um produto hidráulico completo de teste (etapas ordenadas, chaves `animacaoId`, itens críticos e regras técnicas da norma).
3. **`src/db/database.ts`:** Configurar o banco Dexie com as stores `manuais` e `registros` e a função de carga *cache-first* com fetch de `Blob`s.
4. **`src/services/ollama.ts`:** Configurar o cliente `Ollama` (`ollama/browser`) com o host do ngrok, cabeçalho `ngrok-skip-browser-warning`, prompt de sistema fechado nos dados do Dexie e parser da tag de escalonamento.
5. **`src/components/EtapaViewer.tsx`:** Implementar a renderização do SVG animado com Anime.js, a lista de checklist ligada ao `useLiveQuery` e o bloqueio do botão "Próxima Etapa" quando houver item crítico pendente.
6. **`src/components/ChatAssistente.tsx`:** Implementar o modal/gaveta de chat com resposta em *streaming* e botão dinâmico para abrir o WhatsApp do suporte técnico quando escalonado.
7. **`src/App.tsx`:** Ler `new URLSearchParams(window.location.search).get('produto')`, inicializar o cache offline no Dexie e integrar `EtapaViewer` e `ChatAssistente`.

As animações devem ficar em um componente dedicado **`src/components/AnimacaoEtapa.tsx`**, importado e exibido dentro de **`src/components/EtapaViewer.tsx`** logo acima do checklist da etapa.

### Por que essa divisão funciona melhor no Antigravity

* **Isolamento de responsabilidade:** Os 4 diagramas SVG detalhados junto com as timelines do Anime.js ocupam cerca de 300 linhas. Mantendo tudo em `src/components/AnimacaoEtapa.tsx`, o agente consegue editar desenhos ou ajustar tempos de animação sem tocar na lógica reativa do checklist (`useLiveQuery` do Dexie) nem na trava de avanço crítico (RF03) que ficam em `src/components/EtapaViewer.tsx`.
* **Comunicação via prop única:** O `EtapaViewer.tsx` apenas repassa `<AnimacaoEtapa animacaoId="{etapa.animacaoId}"/>` lido diretamente de `src/data/produto.json`.



```text
src/
├── data/
│   └── produto.json              # Define o campo "animacaoId" de cada etapa
└── components/
    ├── AnimacaoEtapa.tsx         # <-- Ficam aqui os 4 SVGs + timelines do Anime.js
    └── EtapaViewer.tsx           # <-- Importa <AnimacaoEtapa /> e controla o checklist

```

---

### Mapa de Vínculo (`produto.json` → `AnimacaoEtapa.tsx`)

| Etapa | `animacaoId` no JSON | O que o SVG animado executa |
| --- | --- | --- |
| **1. Base e Vala** | `"base-nivelamento"` | Lastro assenta na vala subterrânea (58–60 cm), bolha de nível trava em `0°` e caixa de 85 kg desce com impacto (`easeOutBounce`) e poeira nas folgas de 5 cm. |
| **2. Tubulações** | `"tubulacoes-fluxo"` | Tampão do pré-furo abre, tubo PVC (DN 50/75) desliza **reto/axial** (`easeOutElastic`), anel polimérico gira 360° vedando a junta e gota escoa sem refluxo ($H_2 > H$). |
| **3. Selo Hídrico** | `"selo-hidrico-31l"` | Com a vala ainda aberta, água limpa preenche os 31L até cobrir os 20 cm do septo sifonado e acende indicadores verdes de estanqueidade nas juntas. |
| **4. Reaterro e Tampa** | `"tampa-inspecao"` | Reaterro sobe nas folgas laterais de 5 cm, tampa encaixa rente ao piso e botão interativo permite levantar a tampa pela pega central (sem chumbamento).

 |

---

### Comandos Prontos para Enviar ao Antigravity

Você pode enviar os dois comandos abaixo em sequência no chat do Antigravity:

**Comando 1 — Criar o arquivo das animações:**

> Crie o arquivo `src/components/AnimacaoEtapa.tsx` em React + TypeScript usando `animejs` (`import anime from 'animejs'`). Ele deve receber `{ animacaoId }: { animacaoId: string }` e renderizar um palco SVG responsivo (`bg-slate-900 rounded-2xl border border-slate-800`) com botão de replay/interação para cada um dos 4 valores de `animacaoId` definidos em `src/data/produto.json`:
> 1. `"base-nivelamento"`: corte de vala subterrânea (58–60 cm), lastro no fundo, bolha de nível deslizando até travar verde em `0°` e caixa pré-moldada de 85 kg descendo com `easeOutBounce` e poeira nas folgas laterais de 5 cm.
> 2. `"tubulacoes-fluxo"`: parede lateral da caixa na vala, pré-furo abrindo, tubo PVC DN 50/75 deslizando reto (encaixe axial, não giratório) com `easeOutElastic`, anel verde de vedação girando 360° na junta e gota escoando da entrada ($H_2$) para a saída ($H$).
> 3. `"selo-hidrico-31l"`: corte longitudinal da caixa na vala ainda sem reaterro lateral; botão "Encher 31L / Testar Estanqueidade" que sobe o nível de água limpa até submergir os 20 cm do septo sifonado e acende selos verdes de estanqueidade nas paredes e juntas.
> 4. `"tampa-inspecao"`: reaterro lateral subindo de baixo para cima nas folgas de 5 cm ao redor da caixa cheia, tampa removível descendo rente ao piso acabado e botão "Simular Limpeza" que ergue e abaixa a tampa pela pega central.
> Garanta `anime.remove()` na limpeza de todo `useEffect` para compatibilidade com React 19 StrictMode.
> 
> 

**Comando 2 — Conectar no visualizador da etapa:**

> Atualize `src/components/EtapaViewer.tsx` para importar `AnimacaoEtapa` de `./AnimacaoEtapa` e renderizar `<AnimacaoEtapa animacaoId="{etapa.animacaoId}"/>` no topo do card da etapa atual, antes da descrição e do checklist vinculado ao Dexie.js.