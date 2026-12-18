# Requirements — Persistência em Nuvem (Supabase Auth + Postgres) e CI — Sprint 02

**Status:** REQUIREMENTS_READY
**Discovery de origem:** `docs/discovery/sprint-02-supabase-cloud.md` (`PROBLEM_READY`)
**Classificacao de Processo:** HEAVY PROCESS

## Intent Summary
Dotar a **Árvore Crono-Genealógica - Asherah** de persistência multi-dispositivo segura na nuvem (**Supabase `Asherah-DB`** com PostgreSQL, tabela leve `trees` com 1 árvore padrão automática por usuário, **Supabase Auth obrigatório** com e-mail/senha e **RLS estrito**), governança **Contract-first (Nível ScrumAIDev 2)** em `docs/contracts/supabase_tree_repository.yaml` e pipeline **CI automatizado no GitHub Actions**, mantendo 100% da área útil do canvas e dos 31 testes da Sprint 01 intactos.

## Functional Requirements
- **FR12 — Pipeline CI no GitHub Actions:** Criar workflow `.github/workflows/frontend-ci.yml` disparado em `pull_request` e `push` para `main`, executando `npm ci`, `npm run typecheck`, `npm run test` (`vitest run`) e `npm run build` em `frontend/`.
- **FR13 — Provisionamento do projeto Supabase `Asherah-DB` e migrations versionadas:** Provisionar o projeto **`Asherah-DB`** (`sa-east-1`, org `Informmagic`) e versionar em `database/migrations/` o schema completo com 3 tabelas em `public`:
  - `trees` (`id uuid PK`, `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `name text NOT NULL`, `is_default boolean NOT NULL DEFAULT false`, `created_at`, `updated_at`),
  - `people` (`id uuid PK`, `tree_id uuid NOT NULL REFERENCES public.trees(id) ON DELETE CASCADE`, `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `name`, `birth`, `death`, `color`, `parent_marriage_id uuid REFERENCES public.marriages(id) ON DELETE SET NULL DEFERRABLE INITIALLY DEFERRED`, `lateral boolean NOT NULL DEFAULT false`, `created_at`, `updated_at`),
  - `marriages` (`id uuid PK`, `tree_id uuid NOT NULL REFERENCES public.trees(id) ON DELETE CASCADE`, `user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `spouse_a_id uuid NOT NULL REFERENCES public.people(id) ON DELETE CASCADE`, `spouse_b_id uuid NOT NULL REFERENCES public.people(id) ON DELETE CASCADE`, `marriage_date date NOT NULL`, `separation_date date`, `color_override text`, `status text NOT NULL`, `created_at`, `updated_at`).
- **FR14 — Árvore padrão automática por usuário:** Ao autenticar um usuário que ainda não possua árvore em `public.trees`, criar automaticamente 1 árvore padrão (ex.: `"Minha árvore familiar"`, marcada `is_default = true`, protegida por índice único parcial `WHERE is_default = true` por `user_id`) sem exigir ação manual de setup.
- **FR15 — Tela de Login e Cadastro obrigatória (Supabase Auth E-mail/Senha):** Quando `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` estiverem configuradas e não houver sessão autenticada, exibir tela editorial limpa de **Entrar / Criar conta** (e-mail e senha, mínimo 6 caracteres, feedback claro para erro de credenciais ou confirmação de e-mail pendente) bloqueando a visualização da árvore até autenticação.
- **FR16 — Adaptador `SupabaseTreeRepository` completo:** Implementar `frontend/src/services/supabaseTreeRepository.ts` aderente à interface assíncrona `TreeRepository` (`listAll`, `savePerson`, `saveMarriage`, `deletePerson`, `exportJson`, `importJson`), operando sobre a árvore padrão do usuário autenticado, incluindo RPC transacional `replace_user_tree` (`SECURITY INVOKER`) para importação JSON / carga inicial atômica.
- **FR17 — Onboarding inicial e migração assistida (`LocalStorage → Nuvem`):** Quando o usuário autenticado abrir sua árvore padrão pela primeira vez e ela estiver vazia na nuvem, oferecer escolha explícita entre: (a) carregar a **família-exemplo de 3 gerações** na nuvem, (b) **migrar os dados existentes no `LocalStorage`** (se houver dados salvos localmente), ou (c) começar uma árvore em branco — nunca sobrescrevendo silenciosamente dados já salvos na nuvem.
- **FR18 — Controles discretos de conta autenticada e Logout:** Exibir no rodapé/cabeçalho compacto existente o status `"Sincronizado na nuvem · <email>"`, ação `"Sair"` e, quando houver dados no `LocalStorage`, acesso opcional `"Importar do navegador"` — **sem adicionar nova barra horizontal nem reduzir a área visível da árvore**.
- **FR19 — Fallback seguro em ambiente sem `.env` Supabase:** Quando `VITE_SUPABASE_URL` ou `VITE_SUPABASE_PUBLISHABLE_KEY` não estiverem definidas (ex.: execução puramente offline ou preview sem nuvem), inicializar automaticamente `LocalStorageRepository` com aviso discreto no rodapé (`"Modo local · sem nuvem configurada"`).

## Business / Domain Rules
- **BR10 — Isolamento estrito multi-usuário por RLS:** 100% das tabelas expostas (`trees`, `people`, `marriages`) devem ter `ENABLE ROW LEVEL SECURITY` e políticas explícitas para `SELECT`, `INSERT`, `UPDATE` e `DELETE` com `TO authenticated` (nunca `auth.role()` deprecado), usando `(select auth.uid()) = user_id` em `USING` **e** em `WITH CHECK`, além de validar que `tree_id` pertence ao mesmo `user_id` para impedir vínculo cruzado entre árvores de usuários distintos (anti-BOLA/IDOR).
- **BR11 — Integridade relacional e validação redundante (Frontend + Banco):** Regras já validadas no frontend (`death >= birth`, `separation_date > marriage_date`, `spouse_a_id <> spouse_b_id`, `color ~ '^#[0-9A-Fa-f]{6}$'`, `status IN ('ativo', 'separado', 'viuvo')`, `length(trim(name)) > 0`) devem existir também como `CHECK` constraints no PostgreSQL; `parent_marriage_id` é `DEFERRABLE INITIALLY DEFERRED` para permitir gravações atômicas em lote sem violar a FK circular.
- **BR12 — Atomicidade de `importJson` e integridade de `deletePerson`:** A substituição da árvore em `importJson` (ou migração inicial) deve ocorrer em **uma única transação SQL** via função PostgreSQL `public.replace_user_tree(p_tree_id uuid, p_people jsonb, p_marriages jsonb)` declarada `SECURITY INVOKER` com `SET search_path = ''` (respeitando 100% do RLS do usuário autenticado). Em `deletePerson`, casamentos associados são removidos em cascata e `parent_marriage_id` dos filhos é limpo (`ON DELETE SET NULL`) sem deixar órfãos nem apagar os filhos.
- **BR13 — Unicidade idempotente da árvore padrão:** Cada `user_id` pode ter no máximo 1 registro com `is_default = true` em `public.trees` (índice único parcial `CREATE UNIQUE INDEX trees_one_default_per_user_idx ON public.trees (user_id) WHERE is_default`), evitando duplicação em logins concorrentes ou múltiplas abas.
- **BR14 — Proteção de dados na nuvem na migração:** Migrar dados do `LocalStorage` para a nuvem nunca pode sobrescrever dados já presentes na árvore da nuvem sem confirmação explícita do usuário.
- **BR15 — Segurança de credenciais e chaves:** Frontend utiliza exclusivamente `VITE_SUPABASE_URL` e chave publicável (`VITE_SUPABASE_PUBLISHABLE_KEY`). Nunca expor `service_role` ou chaves secretas no cliente, nunca commitar `.env` (somente `frontend/.env.example`), e nunca usar `user_metadata` em decisões de autorização.

## Non-Functional Requirements
- **NFR06 — Governança Contract-First (Nível ScrumAIDev 2):** Criar `docs/contracts/supabase_tree_repository.yaml` definindo schemas (`TreeRecord`, `PersonRecord`, `MarriageRecord`, `ReplaceTreeInput`), operações do repositório/RPC e erros observáveis padronizados com `docs/contracts/error_standard.yaml` (`AUTH_REQUIRED`, `AUTH_INVALID_CREDENTIALS`, `AUTH_EMAIL_CONFIRMATION_PENDING`, `TREE_VALIDATION_ERROR`, `TREE_ACCESS_DENIED`, `TREE_SYNC_FAILED`, `TREE_IMPORT_INVALID_JSON`), sem expor SQL, stack trace ou payload interno do PostgREST ao usuário final.
- **NFR07 — Performance e índices PostgreSQL (`supabase-postgres-best-practices`):** Criar índices dedicados em todas as colunas usadas em RLS e chaves estrangeiras: `trees(user_id)`, `people(tree_id)`, `people(user_id)`, `people(parent_marriage_id)`, `marriages(tree_id)`, `marriages(user_id)`, `marriages(spouse_a_id)`, `marriages(spouse_b_id)`, e usar `(select auth.uid())` em todas as políticas RLS para cache via InitPlan.
- **NFR08 — Auditoria de segurança e performance Supabase:** Executar `supabase_mcp.get_advisors` (security e performance) após aplicar as migrations em `Asherah-DB` e garantir **zero alertas críticos ou de segurança não mitigados**.
- **NFR09 — Segurança de supply-chain:** Instalar `@supabase/supabase-js` com **versão exata pinada** (sem `^`/`~`) em `frontend/package.json` e commitar `frontend/package-lock.json`.
- **NFR10 — Preservação da ergonomia e densidade da Sprint 01:** Após o login, a tela principal da árvore mantém o cabeçalho compacto de 2 faixas, `ROW = 39px` e o rodapé único — zero redução de área visível da árvore.
- **NFR11 — Cobertura de testes unitários (Vitest):** Manter os 31 testes da Sprint 01 passando e adicionar testes unitários em `frontend/src/services/supabaseTreeRepository.test.ts` e `frontend/src/services/supabaseErrors.test.ts` cobrindo: provisionamento idempotente da árvore padrão, mapeamento `snake_case ↔ camelCase`, CRUD (`savePerson`, `saveMarriage`, `deletePerson`), RPC `replace_user_tree` (`importJson`), mapeamento seguro de erros (sem vazamento técnico) e fallback sem `.env`.
- **NFR12 — CI verde e reproduzível:** Workflow `.github/workflows/frontend-ci.yml` executa com Node 22/24 em cache npm, sem depender de segredos Supabase para `typecheck`, `test` e `build`.

## User Scenarios
### Main flow
1. O usuário abre o aplicativo (com `.env` apontando para `Asherah-DB`) e vê a tela de Login/Cadastro ("Árvore Crono-Genealógica - Asherah").
2. O usuário cria sua conta (ou faz login com e-mail e senha) via Supabase Auth.
3. O sistema garante/cria automaticamente sua árvore padrão em `public.trees` e carrega `people` e `marriages`.
4. Se for o primeiro acesso (árvore vazia na nuvem), o app oferece carregar a família-exemplo de 3 gerações, importar dados existentes do `LocalStorage` ou começar do zero.
5. O usuário adiciona pessoas, registra casamentos/separações, edita ou exclui registros — cada operação persiste no Supabase Postgres e reflete imediatamente no canvas.
6. O usuário faz login em outro navegador/dispositivo com o mesmo e-mail/senha e vê exatamente a mesma árvore sincronizada.
7. Ao clicar em `Sair`, a sessão é encerrada e a tela volta ao Login obrigatório, limpando os dados em memória.

### Alternative / Error / Edge cases
- **Credenciais inválidas no login:** Exibe mensagem clara em `pt-BR` (`"E-mail ou senha incorretos."`), sem expor detalhes internos.
- **Cadastro com confirmação de e-mail ativada:** Exibe instrução clara (`"Conta criada! Verifique seu e-mail para confirmar o cadastro antes de entrar."`).
- **Sessão expirada durante uso:** Ao receber erro de autorização (`401` / JWT expirado), exibe mensagem clara (`"Sua sessão expirou. Entre novamente para continuar salvando."`) e retorna à tela de login.
- **Erro de rede / Supabase indisponível:** Operação de escrita falha com mensagem clara em `pt-BR` sem corromper o estado exibido no canvas.
- **Tentativa de acesso cruzado (BOLA / IDOR):** `User B` tentando ler, atualizar ou inserir registro apontando para `tree_id` ou `id` de `User A` é bloqueado pelo PostgreSQL RLS (`0` linhas / permission denied).
- **Importação de JSON inválido ou falha no meio de `importJson`:** Validação client-side rejeita antes da chamada; caso falhe no banco, a transação da RPC `replace_user_tree` faz rollback automático preservando 100% da árvore anterior.
- **Execução local/CI sem `.env` Supabase:** O build e os testes funcionam normalmente sem chaves; o app abre em modo local com `LocalStorageRepository` e aviso claro no rodapé.

## Business / Domain Context
- Dados genealógicos contêm nomes, datas de nascimento/óbito e vínculos familiares (dados pessoais sensíveis sob LGPD/privacidade familiar). Por isso, **login obrigatório** e **RLS estrito no banco de dados** (não apenas filtro no frontend!) são requisitos não negociáveis.
- O modelo relacional com tabela leve `trees` prepara a fundação para evoluções futuras (múltiplas árvores por conta, renomeação da família e compartilhamento por convite) sem quebrar compatibilidade com a interface `TreeRepository`.

## Technical Context & Constraints
- **Projeto Supabase:** `Asherah-DB`, organização `Informmagic` (`yczjpfhnieuhujjfyryp`), região `sa-east-1`, Postgres 17.
- **Estrutura de pastas convencionada (Regra 7):**
  - `database/migrations/` → scripts SQL versionados (schema, índices, RLS, RPC `replace_user_tree`).
  - `docs/contracts/supabase_tree_repository.yaml` → contrato governado Nível 2.
  - `.github/workflows/frontend-ci.yml` → CI do frontend.
  - `frontend/src/services/supabaseClient.ts`, `supabaseTreeRepository.ts`, `repositoryFactory.ts`, `frontend/src/components/AuthScreen.tsx` (e testes Vitest correspondentes).
  - `frontend/.env.example` (nunca `frontend/.env` no Git).
- **Dependência aprovada (Regra 6):** `@supabase/supabase-js` (versão exata pinada).

## Quality Attributes
- **Segurança:** Defesa em profundidade (Auth obrigatório + RLS `TO authenticated` + `USING`/`WITH CHECK` + validação de propriedade de `tree_id` + `SECURITY INVOKER` + auditoria `get_advisors` + zero exposição de segredos).
- **Confiabilidade / Integridade:** Transação atômica na importação JSON, `CHECK` constraints no Postgres, FK `DEFERRABLE` e rollback automático em falha.
- **Testabilidade:** `SupabaseTreeRepository` desacoplado do cliente concreto via injeção/mock leve, permitindo testes Vitest rápidos (< 1s) e determinísticos no CI sem depender de rede.
- **Desempenho:** Índices em todas as FKs e colunas RLS + `(select auth.uid())` para evitar reavaliação por linha.

## Assumptions
- **A05** — Na Sprint 02, cada usuário trabalha sobre sua única árvore padrão (`is_default = true`); o seletor/criação de múltiplas árvores fica para a Sprint 03 (LATER), já suportado pelo schema `trees`.
- **A06** — O nome da árvore exibido no cabeçalho pode refletir `trees.name` (inicializado como `"Família Nogueira"` quando o usuário carrega a família-exemplo ou `"Minha árvore familiar"` quando começa em branco/importa).
- **A07** — A verificação de isolamento RLS entre `User A` e `User B` pode ser validada diretamente via SQL/Supabase MCP (`SET LOCAL role authenticated; SET LOCAL request.jwt.claims = ...`) durante a entrega, garantindo prova real sem poluir contas reais de produção.
- **A08** — A confirmação de e-mail no `Asherah-DB` seguirá a configuração do projeto Supabase (e a UI tratará tanto o fluxo imediato quanto o fluxo com confirmação por e-mail).

## Out of Scope
- Login OAuth social (Google/GitHub) e personalização de servidor SMTP.
- Compartilhamento colaborativo multi-usuário, papéis leitor/editor e sincronização Realtime via WebSockets.
- Criação de servidor `backend/` customizado.
- Exportação visual PNG/SVG/PDF, formato GEDCOM e upload de fotos no Storage.

## Open Questions
- Nenhuma pergunta bloqueante aberta.

## Key Decisions Proposed
1. **RPC `public.replace_user_tree` com `SECURITY INVOKER` (`BR12`):** Executa `importJson` e carga inicial de forma 100% atômica em transação única **sem** abrir brecha de `SECURITY DEFINER`, respeitando integralmente as políticas RLS do usuário autenticado.
2. **Desnormalização controlada de `user_id` em `people` e `marriages` + validação de posse de `tree_id` (`BR10` + `NFR07`):** Permite políticas RLS diretas `O(1)` (`(select auth.uid()) = user_id` indexado) combinadas com check de consistência garantindo que `tree_id` também pertence ao mesmo `user_id` no `INSERT`/`UPDATE`.
3. **Contract-first Nível 2 (`NFR06`):** Criar `docs/contracts/supabase_tree_repository.yaml` referenciando `docs/contracts/error_standard.yaml` antes da implementação do adaptador `SupabaseTreeRepository`.
4. **Onboarding explícito em conta nova (`FR17` + `BR14`):** Quando a árvore na nuvem estiver vazia no primeiro login, o usuário escolhe explicitamente entre carregar a família-exemplo de 3 gerações, migrar dados do `LocalStorage` (se existirem) ou começar vazia — evitando surpresas ou perda de dados.

## Review & Adjust

O usuario pode **aprovar, editar, adicionar, remover ou reclassificar** qualquer requisito/regra antes do gate.

- [x] Proposta completa apresentada ao usuario
- [x] Ajustes solicitados incorporados
- [x] IDs estabilizados depois da revisao
- [x] Nenhuma pergunta bloqueante aberta

### User adjustments
- Aprovado integralmente pelo Product Owner sem alterações adicionais.

## Gate G1 — REQUIREMENTS READY

**Status:** APPROVED

**Aprovado pelo usuario:** sim
