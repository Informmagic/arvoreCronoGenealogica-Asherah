# Discovery — Persistência em Nuvem (Supabase Auth + Postgres) e CI — Sprint 02

**Status:** PROBLEM_READY
**Classificacao de Processo:** HEAVY PROCESS
**Origem:** usuario (Trilha A — evolução da Fase 2 do Roadmap + Action Items da Retrospectiva Sprint 01)

## Intent
Evoluir o aplicativo **Árvore Crono-Genealógica - Asherah** de persistência exclusivamente local (`LocalStorage`) para **persistência segura em nuvem com Supabase (PostgreSQL + Supabase Auth com E-mail/Senha + RLS estrito)**, aproveitando a interface `TreeRepository` já desacoplada na Sprint 01, e institucionalizar **CI automatizado no GitHub Actions** (`typecheck`, `vitest run` e `vite build`) elevando a governança do projeto para **Nível ScrumAIDev 2 (Contract-first documentado)**.

## Problem
Hoje os dados cadastrados na árvore existem apenas no `LocalStorage` de um único navegador:
- Trocar de dispositivo, limpar dados do navegador ou perder o equipamento causa perda dos dados familiares (salvo se o usuário lembrar de exportar JSON manualmente).
- Não existe autenticação nem isolamento de dados por conta de usuário.
- Não existe validação automática em Pull Requests (CI), deixando `typecheck`, testes Vitest e build dependentes de execução manual local.

## Users / Stakeholders relevantes
- **Mantenedor familiar (usuário autenticado):** cria conta / faz login obrigatório com e-mail e senha antes de acessar a árvore, gerencia automaticamente sua árvore padrão (`trees`) na nuvem, pode migrar dados prévios do `LocalStorage` e acessa a mesma árvore em qualquer computador desktop.
- **Desenvolvedor / mantenedor do repositório (Informmagic):** precisa de migrations SQL versionadas em `database/`, contrato documentado em `docs/contracts/`, políticas RLS auditadas (`get_advisors` / checklist Supabase), fallback claro em ambiente sem `.env` (para testes locais isolados) e CI verde em todo PR no GitHub.

## Current Situation
- MVP da Sprint 01 mergeado em `main` (`caf6648`, PR #8) com 100% da UI, motor RYB, `BR08`, `FR08`, `BR06`, modais CRUD e 31 testes Vitest passando.
- A camada de persistência já está abstraída em `frontend/src/services/treeRepository.ts` (`TreeRepository` assíncrono com `LocalStorageRepository`, modelos `Person` e `Marriage` usando UUIDs e FKs explícitas).
- Na organização **`Informmagic`** no Supabase (`yczjpfhnieuhujjfyryp`), existe apenas o projeto `Capixabear-DB`; o projeto **`Asherah-DB`** ainda será provisionado em `sa-east-1`.
- Ainda não existem pastas `database/`, `.github/workflows/` nem `docs/contracts/` específicos do domínio Asherah.

## Desired Outcome
- Projeto Supabase dedicado **`Asherah-DB`** (`sa-east-1`) provisionado com tabelas relacionais em `public` (**`trees`**, **`people`** e **`marriages`** — com 1 árvore padrão criada automaticamente para cada usuário), chaves estrangeiras, índices de performance e **Row-Level Security (RLS) obrigatório** garantindo isolamento estrito por `auth.uid()`.
- Migrations SQL versionadas em `database/migrations/` e contrato do boundary documentado em `docs/contracts/supabase_tree_repository.yaml` alinhado a `docs/contracts/error_standard.yaml` (**Nível ScrumAIDev 2**).
- **Tela de Login obrigatória** via **Supabase Auth (E-mail e senha)** quando o Supabase estiver configurado — exibindo acesso limpo (Entrar / Criar conta) antes de abrir a árvore — e, após autenticado, indicador discreto de conta/sair integrado ao cabeçalho/rodapé compacto da Sprint 01 (sem roubar espaço vertical da árvore!).
- Implementação de **`SupabaseTreeRepository`** cumprindo integralmente a interface `TreeRepository`, operando sobre a árvore padrão do usuário (`trees`), com fluxo seguro de **migração dos dados locais (`LocalStorage` → nuvem)** no primeiro login (ou sob demanda), sem sobrescrever silenciosamente dados existentes na nuvem.
- Pipeline CI em `.github/workflows/frontend-ci.yml` executando `npm ci`, `typecheck`, `test` e `build` em todo push/PR para `main`.

## Success Criteria
- Projeto **`Asherah-DB`** ativo em `sa-east-1`, com migrations aplicadas, índices em FKs/`user_id`, RLS habilitado em 100% das tabelas expostas e **zero alertas críticos** no `supabase_mcp.get_advisors` (security & performance).
- Um usuário autenticado (`User A`) cria, edita, casa, separa, exclui e importa/exporta pessoas na nuvem, recarrega a página (ou abre em outro navegador) e vê seus dados sincronizados; um segundo usuário (`User B`) **não consegue** ler nem alterar nenhum registro de `User A` via Data API (verificado por teste/consulta).
- Usuário com dados prévios no `LocalStorage` consegue migrá-los para sua conta Supabase com confirmação explícita (sem perder dados na nuvem).
- Nenhuma chave secreta (`service_role` ou `.env`) commitada no repositório — apenas `.env.example` documentado e chave publicável (`VITE_SUPABASE_PUBLISHABLE_KEY` / `VITE_SUPABASE_URL`) usada no frontend.
- Suíte Vitest cobre `SupabaseTreeRepository` (com client mockado para casos de sucesso, erro de rede/RLS, validação e migração), mantendo todos os 31 testes da Sprint 01 + novos testes verdes.
- GitHub Actions CI verde no PR da Sprint 02.

## Scope

### IN
- **CI (GitHub Actions):** `.github/workflows/frontend-ci.yml` rodando `typecheck`, `vitest run` e `vite build` em PRs e pushes para `main`.
- **Provisionamento & Banco (`database/`):**
  - Criação do projeto Supabase **`Asherah-DB`** (`sa-east-1`, org `Informmagic`).
  - Modelagem SQL com 3 tabelas em `public`: **`trees`** (`id`, `user_id`, `name`, `created_at`, `updated_at` — com 1 árvore padrão criada automaticamente por usuário), **`people`** (`tree_id`, `user_id`, `parent_marriage_id`, ...) e **`marriages`** (`tree_id`, `user_id`, `spouse_a_id`, `spouse_b_id`, ...), constraints `CHECK` (`death >= birth`, `separation > marriage_date`, `spouse_a_id <> spouse_b_id`, `status IN ('ativo','separado','viuvo')`, cores `#RRGGBB`), FKs consistentes e índices em `user_id`, `tree_id` e FKs.
  - RLS estrito em `trees`, `people` e `marriages` (`TO authenticated`, `USING ((select auth.uid()) = user_id)` e `WITH CHECK ((select auth.uid()) = user_id)` em `SELECT`, `INSERT`, `UPDATE`, `DELETE`) + auditoria via `get_advisors`.
  - Migrations SQL versionadas em `database/migrations/`.
- **Contract-First (Nível ScrumAIDev 2):**
  - `docs/contracts/supabase_tree_repository.yaml` documentando entidades (`trees`, `people`, `marriages`), operações, RPC atômica, invariantes e erros observáveis padronizados com `docs/contracts/error_standard.yaml`.
- **Frontend Auth & Persistência (`frontend/`):**
  - Dependência aprovada `@supabase/supabase-js` (versão pinada) + `frontend/.env.example`.
  - Cliente Supabase (`src/services/supabaseClient.ts`) + **tela de login/cadastro obrigatória** (e-mail e senha) quando `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` estiverem configuradas (mantendo fallback `LocalStorageRepository` apenas quando rodar sem `.env` configurado em ambiente puramente local/offline).
  - `SupabaseTreeRepository` (`src/services/supabaseTreeRepository.ts`) implementando `TreeRepository` sobre a árvore padrão do usuário (criando-a automaticamente caso ainda não exista, com validações cliente + banco e RPC atômica para `importJson`).
  - Controles discretos de conta autenticada (e-mail + botão `Sair` + opção `Importar do navegador` se houver dados no `LocalStorage`) integrados ao cabeçalho/rodapé compacto da Sprint 01 sem perder área vertical do canvas.
  - Testes unitários Vitest para `SupabaseTreeRepository`, provisionamento da árvore padrão, mapeamento DB↔Domínio e tratamento de erros.

### OUT
- Login social OAuth (Google/GitHub) ou recuperação avançada de senha customizada com templates SMTP próprios nesta sprint (usa fluxo padrão do Supabase Auth; OAuth fica em LATER).
- Compartilhamento multi-usuário colaborativo da mesma árvore (ACL/convites/permissões leitor vs editor).
- Realtime colaborativo (WebSockets ao vivo entre 2 editores simultâneos).
- Backend customizado (`backend/`) — o acesso será direto via Supabase Data API protegida por RLS e chave publicável.
- Exportação visual PNG/SVG/PDF ou GEDCOM (fica para Sprint 03 / LATER).

### LATER
- Múltiplas árvores por conta (`trees` switcher) e compartilhamento somente leitura ou colaborativo por convite/link.
- Login social (Google OAuth) e sincronização Realtime entre dispositivos abertos simultaneamente.
- Upload de fotos/avatares no Supabase Storage com RLS por pasta `user_id`.
- Exportação visual (PNG/SVG/PDF) e importação/exportação GEDCOM.

## Constraints / Feasibility
- **Segurança Supabase (Checklist obrigatório):**
  - Nunca expor `service_role` ou chaves secretas no frontend; nunca commitar `.env` (Regra 3).
  - RLS obrigatório em toda tabela de schema exposto (`public`), usando `TO authenticated` (nunca `auth.role()` deprecado) e `(select auth.uid()) = user_id` tanto em `USING` quanto em `WITH CHECK`.
  - Evitar `SECURITY DEFINER` desnecessário; se alguma RPC atômica for usada para `importJson`/`deletePerson`, validar `auth.uid()` explicitamente ou executar em `SECURITY INVOKER` respeitando RLS.
  - Pinagem de versão de `@supabase/supabase-js` e commit do `package-lock.json`.
- **Viabilidade de plano Supabase:** Organização `Informmagic` possui atualmente 1 projeto ativo (`Capixabear-DB`). O plano Free do Supabase permite até 2 projetos ativos simultâneos (portanto `Asherah-DB` cabe sem custo extra, salvo se houver projetos pausados/faturamento específico — verificaremos antes da chamada `create_project`).
- **Preservação do layout compacto da Sprint 01:** A UI de autenticação não pode adicionar uma nova faixa fixa no topo nem reduzir o número de linhas visíveis da árvore (integrar como botão discreto no cabeçalho + modal `<dialog>` seguindo exatamente o estilo de `TreePanels.tsx`).
- **Dependência externa aprovada (Regra 6):** `@supabase/supabase-js` (versão pinada) já aprovada pelo usuário.

## Assumptions
- `[ASSUMPTION]` No primeiro login de um usuário recém-cadastrado, sua árvore padrão em `trees` é criada automaticamente (se ainda não existir) e, estando vazia, o app oferece iniciar com a **família-exemplo de 3 gerações** ou **migrar os dados salvos no `LocalStorage`** (quando houver), sem sobrescrever dados já existentes na nuvem.
- `[ASSUMPTION]` Com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` configuradas, a tela de login é **obrigatória** antes de acessar a árvore (Opção B). Apenas quando o app rodar sem essas variáveis configuradas (ex.: ambiente local offline/demo sem nuvem) ele cai no `LocalStorageRepository` com aviso claro no rodapé.
- `[ASSUMPTION]` Confirmação de e-mail no Supabase Auth é tratada na tela de cadastro/login (exibindo instrução clara "Verifique seu e-mail para confirmar a conta" caso o projeto exija confirmação, ou entrando direto quando desabilitada).

## Risks
- **Risco de erro de integridade em `importJson` / `deletePerson` sem atomicidade:** Fazer `DELETE` de tudo e `INSERT` em múltiplas chamadas REST separadas pode deixar o banco parcialmente populado se a rede cair no meio. **Mitigação:** usar função PostgreSQL `SECURITY INVOKER` (respeitando RLS!) via `rpc('replace_user_tree', ...)` para importação atômica em uma única transação SQL!
- **Risco de referência circular de FK entre `people.parent_marriage_id` e `marriages.spouse_a_id/spouse_b_id`:** `people` referencia `marriages` e `marriages` referencia `people`! Em inserts em lote (`importJson`), inserir na ordem errada dispara erro de FK. **Mitigação:** declarar `parent_marriage_id` como `DEFERRABLE INITIALLY DEFERRED` (ou inserir `people` com `parent_marriage_id = NULL`, inserir `marriages`, e atualizar `parent_marriage_id` dentro da mesma transação!).
- **Risco de vazamento de dados por política RLS incompleta (BOLA/IDOR):** Esquecer `WITH CHECK` no `UPDATE` ou esquecer política em uma tabela pode expor ou corromper dados de outro usuário. **Mitigação:** política explícita para cada comando (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) + validação com `supabase_mcp.get_advisors` + teste de isolamento entre 2 usuários.
- **Risco de credenciais `.env` no Git:** `.gitignore` já ignora `.env` e `.env.*` (mantendo `!.env.example`), mas precisamos garantir que `frontend/.env` nunca seja staged.

## Open Questions
- Nenhuma pergunta bloqueante aberta (ambas as perguntas da rodada inicial foram respondidas pelo usuário).

## Review & Adjust

- [x] Usuario revisou a proposta inicial e respondeu às perguntas pendentes
- [x] Alteracoes solicitadas foram incorporadas
- [x] Aprovação explícita final do usuário para fechar `Gate G0 — PROBLEM READY`
- [x] Nao existem perguntas bloqueantes abertas

### User adjustments
- **Decisão 1 (Acesso deslogado):** Opção B — **Tela de Login obrigatória** (e-mail e senha via Supabase Auth) antes de visualizar a árvore quando o Supabase estiver configurado.
- **Decisão 2 (Schema `trees`):** Incluir tabela leve `trees` com **1 árvore padrão criada automaticamente por usuário**, preparando o modelo para múltiplas árvores e compartilhamento futuro sem migração destrutiva.

## Gate G0 — PROBLEM READY

**Status:** APPROVED

**Aprovado pelo usuario:** sim
