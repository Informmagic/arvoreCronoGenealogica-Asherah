# Árvore Crono-Genealógica - Asherah

Aplicativo web interativo em português do Brasil (`DD/MM/AAAA`) que combina uma árvore genealógica horizontal com uma linha do tempo proporcional em escala cronológica (estilo gráfico de Gantt genealógico).

## Principais Recursos (MVP — Sprint 01)

- **Canvas crono-genealógico bidirecional:** cabeçalho superior fixo compacto, régua cronológica sticky sincronizada com linha "Hoje", zoom temporal (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`) e arraste do canvas (drag-to-pan).
- **Motor cromático subtrativo RYB (`src/utils/colorMix.ts`):**
  - Mistura estilo pigmento (`Azul + Amarelo = Verde`, `Vermelho + Amarelo = Laranja`, `Azul + Vermelho = Roxo`).
  - Transições em `linear-gradient` curtas e nítidas nas datas de casamento, viuvez/separação (cor individual original desbotada em HSL) e recasamento (nova mistura a partir da cor base original).
  - Contraste automático (`getReadableTextColor`) por luminância relativa (`#0F172A` / `#FFFFFF`).
- **Conectores SVG e diferenciação em cruzamentos (`BR08`):**
  - Linhas coloridas por união específica + borda esquerda espessa (`7px`) para filhos (e `2px` neutra para raiz).
  - Detecção geométrica de cruzamentos entre linhas de linhagens distintas garantindo cores visivelmente diferentes no conector, borda esquerda dos filhos, barras e legenda.
- **Ramos recolhíveis e modo foco geracional (`FR08`):**
  - Sogros/ascendentes laterais recolhidos por padrão (`+ Ver pais de [Nome]`).
  - Modo foco destacando toda a linhagem vertical direta (pais, avós, cônjuge(s) da pessoa focada, filhos e netos) e atenuando ramos colaterais e genros/noras em `opacity: 0.22`.
- **Marcos estritamente nucleares (`BR06`) e Drawer lateral:** apenas eventos do núcleo familiar imediato dentro da barra, com tooltips e ficha detalhada ao clicar.
- **CRUD em tempo real, JSON e persistência desacoplada (`src/services/treeRepository.ts`):** interface assíncrona `TreeRepository` com `LocalStorageRepository`, modelos com UUIDs e FKs explícitas preparados para futura migração para PostgreSQL/Supabase, além de Importar/Exportar JSON e família-exemplo de 3 gerações pré-carregada.

## Como Executar Localmente

Pré-requisitos: Node.js 20+ e npm.

```bash
npm --prefix frontend install
# Opcional — para conectar à nuvem (Supabase Asherah-DB):
# copie frontend/.env.example para frontend/.env e preencha VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY
# (sem .env, o aplicativo roda automaticamente em Modo Local via LocalStorage)
npm --prefix frontend run dev        # http://localhost:8443/
```

## Persistência em Nuvem (Supabase — Sprint 02)

- **Banco:** Supabase PostgreSQL 17 (`Asherah-DB`, `sa-east-1`), migrations em `database/migrations/` (`001_initial_schema.sql`, `002_rls_and_rpc.sql`).
- **Segurança:** Login obrigatório via Supabase Auth (E-mail/Senha), RLS estrito (`TO authenticated`, `(select auth.uid()) = user_id`) em `trees`, `people` e `marriages`, e RPC transacional `public.replace_user_tree` (`SECURITY INVOKER`).
- **Contract governado (Nível 2):** `docs/contracts/supabase_tree_repository.yaml`.
- **CI:** `.github/workflows/frontend-ci.yml` (`npm ci`, `typecheck`, `test`, `build`).

## Validação e Testes

```bash
npm --prefix frontend run typecheck  # tsc --noEmit
npm --prefix frontend run test       # vitest run (39 testes unitários)
npm --prefix frontend run build      # vite build
```

## Documentação do Processo (ScrumAIDev)

- Manifesto do projeto: `docs/project_manifest.md`
- Discovery & Requirements: `docs/discovery/arvore-crono-genealogica-asherah.md` · `docs/requirements/arvore-crono-genealogica-asherah.md`
- Backlog e Sprint 01: `docs/product_backlog.md` · `docs/sprints/sprint_planning_01.md`
- Retrospectiva Sprint 01: `docs/retrospectives/sprint_01_retro.md`
