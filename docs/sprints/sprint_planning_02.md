# Sprint Planning - Sprint 02

**Data:** 2026-12-18  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Sprint Duration:** 2 semanas (execução contínua Fase 2 — Nuvem & CI)  
**Sprint Goal:** Evoluir a Árvore Crono-Genealógica - Asherah para persistência segura em nuvem no Supabase (`Asherah-DB`, Postgres 17 + tabela `trees` com 1 árvore padrão automática por usuário + Supabase Auth obrigatório com e-mail/senha + RLS estrito + RPC transacional `replace_user_tree`), governada por Contract Nível 2 (`docs/contracts/supabase_tree_repository.yaml`) e protegida por CI automatizado no GitHub Actions.  
**GitHub Project:** - (Nível 1 - Base)  
**GitHub Sprint Iteration:** -  
**GitHub Sprint Milestone:** [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2)  

---

## Sprint Capacity

- **Velocity anterior (Sprint 01):** 23 story points (`5/5` USs concluídas, 100%)
- **Capacidade estimada (Sprint 02):** 20 story points (`5` USs ≤ 5 pts cada — reservando ~13% de margem frente à velocity baseline para provisionamento em nuvem e auditoria RLS)
- **Dias uteis disponiveis:** 10 dias úteis (execução assistida por IA)
- **Action items incorporados da Retrospectiva Sprint 01:**
  - CI no GitHub Actions (`US-006`)
  - Migração de `TreeRepository` para Supabase/PostgreSQL com `database/` e Contract Nível 2 (`US-007`..`US-010`)
  - Ancestralidade Git alinhada com `origin/main` desde o início (já partindo de `main` sincronizado em `caf6648`)
- **Impedimentos conhecidos:** Projeto `Asherah-DB` levará ~1–3 minutos para provisionar via Supabase MCP (`ACTIVE_HEALTHY`); verificar confirmação de e-mail no Supabase Auth durante teste manual de `US-010`.

---

## Sprint Goal

> Entregar a **Fase 2 — Nuvem Segura e CI** da **Árvore Crono-Genealógica - Asherah**, com GitHub Actions validando todo PR, banco dedicado **`Asherah-DB`** (`sa-east-1`) com schema `trees`/`people`/`marriages`, RLS anti-BOLA/IDOR auditado pelo `get_advisors`, contrato **Nível ScrumAIDev 2**, adaptador **`SupabaseTreeRepository`** testado no Vitest e **tela de Login obrigatória (Supabase Auth)** com onboarding e migração segura do `LocalStorage` sem reduzir a área útil da árvore.

---

## User Stories Selecionadas

### Ordem de Execução Recomendada
`US-006` *(CI imediato)* → `US-007` *(Contract + `Asherah-DB` + Schema)* → `US-008` *(RLS + RPC + Advisors)* → `US-009` *(`SupabaseTreeRepository` + Vitest)* → `US-010` *(Login obrigatório + Onboarding + Migração)*

---

### [US-006] Pipeline CI automatizado no GitHub Actions para `frontend/`

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
- **GitHub US Issue:** [#10](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/10)
- **Story Points:** 2
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** NO
- **Criterios de Aceitacao:**
  - [ ] `.github/workflows/frontend-ci.yml` disparado em `pull_request` e `push` na `main`.
  - [ ] Executa `npm ci`, `typecheck`, `vitest run` e `vite build` em `frontend/` com cache npm e sem depender de segredos Supabase.
  - [ ] Permissões mínimas (`contents: read`).

---

### [US-007] Contract Nível 2, provisionamento `Asherah-DB` e migrations relacionais (`trees`, `people`, `marriages`)

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
- **GitHub US Issue:** [#11](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/11)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Sim
- **Contract:** `docs/contracts/supabase_tree_repository.yaml`
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] `docs/contracts/supabase_tree_repository.yaml` criado antes do adaptador e alinhado a `docs/contracts/error_standard.yaml`.
  - [ ] Projeto Supabase `Asherah-DB` provisionado (`sa-east-1`, org `Informmagic`, `ACTIVE_HEALTHY`).
  - [ ] Migration em `database/migrations/` cria `trees` (índice único parcial `WHERE is_default`), `people` (`parent_marriage_id DEFERRABLE INITIALLY DEFERRED`) e `marriages`, `CHECK` constraints (`BR11`) e índices em `user_id`, `tree_id` e todas as FKs (`NFR07`).
  - [ ] Constraints e índices validados via SQL em `Asherah-DB`.

---

### [US-008] Políticas RLS estritas, RPC transacional `replace_user_tree` (`SECURITY INVOKER`) e auditoria `get_advisors`

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
- **GitHub US Issue:** [#12](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/12)
- **Story Points:** 3
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Sim
- **Contract:** `docs/contracts/supabase_tree_repository.yaml`
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] RLS habilitado nas 3 tabelas com políticas explícitas `SELECT`/`INSERT`/`UPDATE`/`DELETE` usando `TO authenticated`, `(select auth.uid()) = user_id` em `USING` + `WITH CHECK` e verificação de posse de `tree_id` (`BR10`).
  - [ ] RPC `public.replace_user_tree` em `SECURITY INVOKER` com `SET search_path = ''` executando substituição atômica em transação única (`BR12`).
  - [ ] Teste SQL `User A` vs `User B` comprova isolamento total (anti-BOLA/IDOR) e rollback atômico.
  - [ ] `supabase_mcp.get_advisors` (security & performance) com zero alertas críticos (`NFR08`).

---

### [US-009] Cliente Supabase pinado (`@supabase/supabase-js`), `SupabaseTreeRepository`, erros padronizados e testes Vitest

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
- **GitHub US Issue:** [#13](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/13)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Sim
- **Contract:** `docs/contracts/supabase_tree_repository.yaml`
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] `@supabase/supabase-js` pinado em `frontend/package.json` + `package-lock.json` commitado + `frontend/.env.example` (apenas chave publicável; sem `service_role`, sem `.env` no Git).
  - [ ] `SupabaseTreeRepository` implementa `TreeRepository` + `ensureDefaultTree()` idempotente + RPC `replace_user_tree` + fallback para `LocalStorageRepository` sem `.env`.
  - [ ] `supabaseErrors.ts` mapeia erros para os códigos estáveis do Contract sem expor SQL/stack trace.
  - [ ] Testes Vitest (`supabaseTreeRepository.test.ts`, `supabaseErrors.test.ts`) + 31 testes da Sprint 01 passando.

---

### [US-010] Tela de Login/Cadastro obrigatória (Supabase Auth), onboarding de conta nova, migração `LocalStorage → Nuvem` e controles de conta

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
- **GitHub US Issue:** [#14](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/14)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Sim
- **Contract:** `docs/contracts/supabase_tree_repository.yaml`
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Tela editorial de Login/Cadastro (e-mail/senha) obrigatória quando o Supabase estiver configurado.
  - [ ] Onboarding explícito em árvore vazia na nuvem (carregar família-exemplo / migrar do `LocalStorage` / começar vazia — nunca sobrescrevendo dados na nuvem silenciosamente).
  - [ ] Controles discretos de conta autenticada (`Sincronizado na nuvem · <email>`, `Importar do navegador`, `Sair`) preservando integralmente o cabeçalho compacto e `ROW = 39px` da Sprint 01 (`NFR10`).
  - [ ] `typecheck`, `vitest run` e `vite build` passando + teste manual ponta a ponta com `Asherah-DB`.

---

## Rastreabilidade da Sprint

- **Backlog fonte:** `docs/product_backlog.md` (`EPIC-003`)
- **Discovery / Requirements:** `docs/discovery/sprint-02-supabase-cloud.md` (`PROBLEM_READY`) · `docs/requirements/sprint-02-supabase-cloud.md` (`REQUIREMENTS_READY`)
- **GitHub Sprint Container em uso:** Milestone (`Nivel 1 - Base`: [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2))
- **Specs a criar/atualizar:** N/A
- **Contracts a criar/atualizar:** `docs/contracts/supabase_tree_repository.yaml` (alinhado a `docs/contracts/error_standard.yaml`)
- **BDD a criar/atualizar:** N/A (coberto por testes Vitest + testes SQL de isolamento RLS)
- **Gates opcionais da sprint:** revisão documental do Contract Nível 2 + `supabase_mcp.get_advisors` + CI GitHub Actions (`typecheck`, `test`, `build`)

---

## Definition of Done

- [x] Codigo e migrations implementados conforme criterios de aceitacao de `US-006` a `US-010`
- [x] Contract `docs/contracts/supabase_tree_repository.yaml` criado e alinhado a `error_standard.yaml`
- [x] Nivel ScrumAIDev 2 registrado e justificado nas stories/PR
- [x] RLS testado com isolamento `User A` vs `User B` (`RLS_AND_RPC_VERIFIED_OK`) e `get_advisors` sem alertas críticos (`lints: []`)
- [x] Nenhuma chave `service_role` nem `.env` commitados no repositório
- [x] `@supabase/supabase-js` com versão exata pinada + lockfile commitado
- [x] Suíte Vitest (39/39 testes), `tsc --noEmit` e `vite build` verdes localmente e no CI GitHub Actions
- [x] Área útil do canvas (`ROW = 39px` + cabeçalho compacto) preservada após login
- [x] Documentacao (`docs/context.md`, `README.md`, `frontend/.env.example`, `docs/retrospectives/sprint_02_retro.md`) atualizada
- [x] Validacao final do Product Owner (testado em `http://localhost:8443/` com aprovação sem ajustes pendentes)

---

## Riscos e Dependencias

| Risco/Dependencia | Impacto | Mitigacao |
|-------------------|---------|-----------|
| Referência circular de FK (`people.parent_marriage_id` ↔ `marriages`) em lotes de `importJson` | Alto | `DEFERRABLE INITIALLY DEFERRED` na FK + RPC transacional `replace_user_tree` inserindo `people` → `marriages` → update `parent_marriage_id` na mesma transação |
| Brecha de segurança BOLA/IDOR por política RLS incompleta | Alto | Políticas explícitas `SELECT`/`INSERT`/`UPDATE`/`DELETE` com `TO authenticated`, `(select auth.uid()) = user_id` em `USING` + `WITH CHECK`, validação de posse de `tree_id`, teste SQL `User A` vs `User B` e `get_advisors` |
| Vazamento de segredos ou `.env` no Git | Alto | Apenas chave publicável (`VITE_SUPABASE_PUBLISHABLE_KEY`), `.gitignore` verificando `.env`, apenas `frontend/.env.example` versionado |
| Perda de dados na nuvem durante migração do `LocalStorage` | Médio | Onboarding explícito apenas quando árvore na nuvem estiver vazia + confirmação explícita no botão `Importar do navegador` |
| Limite de projetos ou tempo de provisionamento do `Asherah-DB` | Baixo | Verificar status via `get_project` até `ACTIVE_HEALTHY` antes de rodar migrations |

---

## Notas e Decisoes

- **Work Classification:** `HEAVY PROCESS` aprovado pelo Product Owner.
- **Projeto Supabase:** `Asherah-DB` (`sa-east-1`, org `Informmagic`).
- **Acesso deslogado:** Tela de Login obrigatória (Opção B) quando o Supabase estiver configurado; fallback `LocalStorageRepository` apenas quando `.env` estiver ausente.
- **Schema `trees`:** Tabela leve com 1 árvore padrão automática por usuário (`is_default = true`), já preparada para multi-árvores/compartilhamento futuro.
- **Dependência externa aprovada (Regra 6):** `@supabase/supabase-js` (versão exata pinada).

---

## Assistencia IA Utilizada

- [x] Refinamento de user stories (`US-006`..`US-010`)
- [x] Estimativa de complexidade (20 pts vs baseline 23 pts)
- [x] Identificacao de riscos tecnicos e de segurança (RLS/BOLA/FK circular/atomicidade)
- [x] Sugestoes de arquitetura (tabela `trees`, RPC `SECURITY INVOKER`)
- [x] Definicao de Contract Nível 2 (`docs/contracts/supabase_tree_repository.yaml`)
