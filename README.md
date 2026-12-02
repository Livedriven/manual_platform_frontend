# Manuais Web | EcoCaixas Pré-moldados (`manual_platform_frontend`)

Protótipo de aplicação **PWA (Progressive Web App) Mobile-First e Offline-First** para consulta guiada de manuais de instalação de produtos hidráulicos pré-moldados em canteiro de obras, com checklist de etapas bloqueante, persistência reativa local e assistente técnico por IA restrito às normas aplicáveis.

---

## 🎯 Objetivos do Projeto

- **Acesso imediato em campo (RF02):** Abrir o manual diretamente via leitura de QR Code ou parâmetro na URL (`?produto=...`), sem etapas de login, cadastro ou navegação manual.
- **Prevenção de erros de montagem (RF03):** Apresentar etapas curtas e sequenciais com imagens/diagramas e checklist objetivo, bloqueando o avanço de etapa enquanto houver qualquer item marcado como crítico (`critico: true`) pendente.
- **Assistente técnico com escopo fechado (RF04):** Responder dúvidas em campo via LLM local (`llama3.1:8b` via `ollama-js` + túnel HTTPS `ngrok`), utilizando exclusivamente os dados do manual e das normas técnicas (como a ABNT NBR 8160) armazenados no dispositivo. Caso a dúvida fuja da norma ou envolva danos/adaptações, acionar um gatilho de escalonamento direto para a equipe técnica (ex.: WhatsApp já preenchido com produto e etapa).
- **Operação offline confiável (RF05):** Garantir funcionamento contínuo em locais sem sinal por meio de cache estático (Service Worker via `vite-plugin-pwa`) e armazenamento local *Cache-First* do manual, imagens (`Blob`) e auditoria de marcações no IndexedDB (Dexie.js).

---

## 🏗️ Arquitetura do Projeto

O projeto adota uma combinação de:

1. **Offline-First / Local-First PWA (Client-Side SPA):** Toda a experiência do manual, validação de checklist e auditoria roda diretamente no navegador do dispositivo, usando IndexedDB (via Dexie.js) como fonte local reativa e Service Worker (`vite-plugin-pwa`) para disponibilidade offline da interface.
2. **Arquitetura Plana Orientada a Responsabilidades (*Flat Architecture*):** Estrutura enxuta e direta dentro de `src/`, evitando camadas corporativas excessivas (`domain/`, `repositories/`, `contexts/`, hooks customizados intermediários). Cada responsabilidade fica concentrada em um único arquivo/módulo para acelerar manutenção e validação em campo — mantendo, por exemplo, o `useLiveQuery` conectado diretamente no componente `EtapaViewer.tsx`.
3. **Cache-First Data & Asset Strategy:** Na abertura inicial com rede, o manual estruturado em JSON e as imagens das etapas são gravados localmente (incluindo conversão das imagens para `Blob`), evitando dependência de rede nas aberturas seguintes.
4. **Closed-Context AI Assistant (Prompt Restrito ao Manual):** O cliente `ollama-js` consome o conteúdo já persistido no Dexie para montar o *System Prompt* fechado em *streaming* e detectar palavras-chave de encaminhamento técnico.

```text
QR Code (?produto=...)
        │
        ▼
   [ App.tsx ] ──► Carga Cache-First ──► [ Dexie.js / IndexedDB ]
        │                                  ├─ store: manuais (produtoId + imagens Blob)
        │                                  └─ store: registros ([produtoId+etapaId])
        │
        ├──► [ EtapaViewer.tsx ] ◄── useLiveQuery (tempo real)
        │      └─ Trava de avanço enquanto houver item crítico desmarcado
        │
        └──► [ ChatAssistente.tsx ] ──► [ services/ollama.ts ] ──► Túnel HTTPS (ngrok) ──► Ollama (llama3.1:8b)
               └─ Gatilho fora de escopo ──► Botão de escalonamento técnico (WhatsApp)
```

---

## 📁 Estrutura de Diretórios

Estrutura plana definida para o projeto:

```text
manual_platform_frontend/
├── public/
│   └── imagens/               # Imagens e diagramas estáticos das etapas (ex.: etapa1.webp)
├── src/
│   ├── data/
│   │   └── produto.json       # Manual único: etapas, travas críticas e regras da norma (ex.: NBR 8160)
│   ├── db/
│   │   └── database.ts        # Instância do Dexie.js (manuais, registros) e rotina cache-first (RF05)
│   ├── services/
│   │   └── ollama.ts          # Cliente ollama-js (ngrok HTTPS), System Prompt fechado e gatilho (RF04)
│   ├── components/
│   │   ├── EtapaViewer.tsx    # Visualização da etapa, checklist com useLiveQuery e trava de avanço (RF03)
│   │   └── ChatAssistente.tsx # Gaveta de chat em streaming e botão de contato técnico (RF04)
│   ├── types.ts               # Interfaces TypeScript centralizadas
│   ├── App.tsx                # Leitura de ?produto= na URL e controle da etapa atual (RF02)
│   ├── main.tsx               # Ponto de entrada da aplicação React
│   └── style.css              # Estilos globais (Tailwind CSS)
├── index.html                 # Documento base ("Manuais Web | EcoCaixas Pre-moldados")
├── tsconfig.json              # Configuração estrita do TypeScript
├── vite.config.ts             # Configuração Vite + React + Tailwind v4 + VitePWA
└── package.json               # Dependências e scripts
```

### Papel de cada módulo

- **`public/imagens/`**: Armazena as imagens e diagramas das etapas para acesso via `fetch` no primeiro carregamento e conversão em `Blob` no Dexie.
- **`src/data/produto.json`**: Artefato único com especificações do produto hidráulico, 4 a 6 etapas curtas, itens de checklist (indicando `critico: true` quando aplicável) e bloco fechado de normas técnicas.
- **`src/db/database.ts`**: Configura o banco no Dexie.js com duas *stores*:
  - `manuais` (chave primária `produtoId`)
  - `registros` (chave auto-incrementada e índice composto `[produtoId+etapaId]`) para auditoria de confirmações (sessão, produto, etapa, item, `timestamp` e status de sincronização).
- **`src/services/ollama.ts`**: Isola o cliente `Ollama` apontando para o endpoint HTTPS do ngrok, aplica o cabeçalho `ngrok-skip-browser-warning: true`, define temperatura baixa para respostas objetivas, constrói o *System Prompt* fechado com dados do Dexie e identifica o gatilho de escalonamento técnico.
- **`src/components/EtapaViewer.tsx`**: Renderiza a interface mobile-first adaptada para canteiro de obras (alta legibilidade e alvos de toque amplos), exibindo barra de progresso, imagem em destaque e checkboxes ligados ao Dexie via `useLiveQuery`, mantendo o botão de avanço desabilitado enquanto houver pendência crítica.
- **`src/components/ChatAssistente.tsx`**: Exibe a interface de perguntas e respostas em *streaming* e renderiza o botão de encaminhamento para a engenharia quando a resposta sinaliza situação fora da norma.
- **`src/types.ts` e `src/App.tsx`**: Tipagem compartilhada sem aninhamento profundo e inicialização direta via `?produto=...` sem telas intermediárias.

---

## 🛠️ Stack Tecnológica

Baseada nas dependências configuradas em `package.json` e `vite.config.ts`:

- **Frontend:** React (`^19.3.1`), React DOM (`^19.3.1`), TypeScript (`^7.0.2`, modo `strict`)
- **Build & Dev Server:** Vite (`^8.4.1`) com `@vitejs/plugin-react` (`^6.3.1`)
- **Estilização:** Tailwind CSS v4 (`^4.3.5` + `@tailwindcss/vite`)
- **Offline & Persistência Local:** Dexie.js (`^4.4.7`), `dexie-react-hooks` (`^4.4.0`), `vite-plugin-pwa` (`^2.0.0`)
- **IA Generativa:** `ollama` / `ollama-js` (`^0.6.4`) conectado ao modelo `llama3.1:8b` exposto via túnel HTTPS (`ngrok`)

---

## 🚀 Como Executar o Projeto

### 1. Instalar dependências e iniciar em desenvolvimento

```bash
npm install
npm run dev
```

### 2. Build e pré-visualização de produção

```bash
npm run build
npm run preview
```

> O script `build` executa `tsc -b && vite build`.

### 3. Configuração do Servidor Ollama + Túnel HTTPS (RF04)

Para que o frontend PWA (em HTTPS no dispositivo móvel) acesse o Ollama sem bloqueio de *Mixed Content* nem erro de CORS:

1. Instale o Ollama no servidor e baixe o modelo:
   ```bash
   ollama pull llama3.1:8b
   ```
2. Inicie o serviço liberando origens externas:
   ```bash
   OLLAMA_ORIGINS="*" ollama serve
   ```
3. Exponha a porta `11434` em HTTPS com o ngrok:
   ```bash
   ngrok http 11434 --host-header="localhost:11434"
   ```
4. No cliente `ollama-js` (`src/services/ollama.ts`), aponte para a URL HTTPS gerada pelo ngrok e envie o cabeçalho `ngrok-skip-browser-warning: true` para evitar o bloqueio da tela intermediária do plano gratuito.

---

## 📋 Estado Atual e Roteiro de Implementação

### Estado atual do repositório
- **Configurado:** `package.json` com todas as dependências principais (`react`, `dexie`, `dexie-react-hooks`, `ollama`, `vite-plugin-pwa`, `tailwindcss`), `tsconfig.json` estrito, `index.html`, `vite.config.ts` e esqueleto de diretórios (`public/imagens/`, `src/components/`, `src/data/`, `src/db/`, `src/services/`).
- **Em preparação / pendente de implementação:** os arquivos em `src/` (`App.tsx`, `main.tsx`, `style.css` e módulos das camadas planas) e os assets em `public/imagens/` ainda aguardam implementação; o bloco `manifest` em `vite.config.ts` ainda contém metadados de template a serem atualizados para o contexto do manual.

### Roteiro consolidado (Fases 1 a 5)
- **Fase 1 — Preparação e Modelagem:** Dependências base instaladas; modelar `src/data/produto.json` com etapas, imagens, travas críticas (`critico: true`) e bloco fechado de normas técnicas (RF03/RF04).
- **Fase 2 — Persistência Offline (RF05):** Implementar `src/types.ts` e `src/db/database.ts` (`manuais`, `registros`, carga *Cache-First* com imagens em `Blob`, auditoria de confirmações) e ajustar o manifesto PWA em `vite.config.ts`.
- **Fase 3 — Interface Mobile-First e Bloqueio (RF02/RF03):** Implementar `App.tsx` (leitura de `?produto=`) e `EtapaViewer.tsx` (layout para canteiro de obras + `useLiveQuery` bloqueando avanço por item crítico).
- **Fase 4 — Assistente IA e Escalonamento (RF04):** Configurar Ollama (`llama3.1:8b`), túnel HTTPS ngrok, `src/services/ollama.ts` e `src/components/ChatAssistente.tsx` com *streaming* e botão de acionamento técnico.
- **Fase 5 — Publicação e Validação em Smartphone:** Publicar build HTTPS, gerar QR Code com `?produto=...` e validar carga inicial, modo avião (reabertura sem rede preservando imagens e marcações) e retorno da conexão para testes do chat dentro e fora de escopo.
