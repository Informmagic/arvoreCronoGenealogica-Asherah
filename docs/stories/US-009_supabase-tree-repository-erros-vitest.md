# User Story: [US-009] Cliente Supabase pinado (`@supabase/supabase-js`), `SupabaseTreeRepository`, erros padronizados e testes Vitest

**Epic:** EPIC-003 — Persistência em Nuvem (Supabase Auth + Postgres/RLS) e CI Automatizado
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub US Issue:** [#13](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/13)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 02
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** desenvolvedor frontend
**Eu quero** implementar o cliente Supabase pinado e o adaptador `SupabaseTreeRepository` aderente à interface `TreeRepository`, com mapeamento seguro de erros conforme o Contract e fallback para `LocalStorageRepository` quando não houver `.env`
**Para que** a aplicação persista dados na nuvem sem acoplar os componentes visuais ao Supabase e com plena cobertura de testes unitários no Vitest.

### Contexto Adicional

Utiliza a dependência aprovada `@supabase/supabase-js` (Regra 6) com versão exata pinada (`NFR09`), mantendo a separação limpa entre UI e camada de serviços.

**Rastreabilidade de Requirements:** `FR14`, `FR16`, `FR19`, `BR12`, `BR15`, `NFR06`, `NFR09`, `NFR11`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Criterio 1 (Dependência pinada e env — BR15, NFR09):** `@supabase/supabase-js` instalado com versão exata pinada (sem `^`/`~`) em `frontend/package.json` + `frontend/package-lock.json` atualizado; criado `frontend/.env.example` documentando apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` (nunca `service_role`, nunca `.env` commitado).
- [x] **Criterio 2 (Cliente e fallback — FR19):** `frontend/src/services/supabaseClient.ts` detecta se as variáveis Supabase estão configuradas; quando ausentes, o app opera com `LocalStorageRepository` sem quebrar build nem testes.
- [x] **Criterio 3 (`SupabaseTreeRepository` — FR14, FR16, BR12):** `frontend/src/services/supabaseTreeRepository.ts` implementa `TreeRepository` (`listAll`, `savePerson`, `saveMarriage`, `deletePerson`, `exportJson`, `importJson`) + `ensureDefaultTree()` idempotente (criando 1 árvore padrão se não existir) + `replace_user_tree` via RPC na importação JSON e validação prévia compartilhada (`validateTreeData`).
- [x] **Criterio 4 (Erros padronizados — NFR06):** `frontend/src/services/supabaseErrors.ts` traduz erros do Supabase Auth / PostgREST / rede em códigos estáveis definidos em `docs/contracts/supabase_tree_repository.yaml` e mensagens amigáveis em `pt-BR`, sem vazar SQL, stack trace ou payloads internos.
- [x] **Criterio 5 (Cobertura Vitest — NFR11):** `supabaseTreeRepository.test.ts` e `supabaseErrors.test.ts` testam criação idempotente da árvore padrão, mapeamento `snake_case ↔ camelCase`, CRUD, `importJson` atômico via RPC, rejeição de JSON inválido e mapeamento de erros — passando junto aos 31 testes da Sprint 01.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Implementa cliente do boundary governado em `docs/contracts/supabase_tree_repository.yaml`.
- **US exige Spec governada?** Nao
- **Spec prevista:** N/A
- **US exige Contract governado?** Sim
- **Contract previsto:** `docs/contracts/supabase_tree_repository.yaml`
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **BDD previsto:** N/A
- **Touch List preliminar:** `frontend/package.json`, `frontend/package-lock.json`, `frontend/.env.example`, `frontend/src/services/treeRepository.ts`, `frontend/src/services/supabaseClient.ts`, `frontend/src/services/supabaseErrors.ts`, `frontend/src/services/supabaseErrors.test.ts`, `frontend/src/services/supabaseTreeRepository.ts`, `frontend/src/services/supabaseTreeRepository.test.ts`

---

## Notas Tecnicas

### Arquitetura

- **Dependencias:** `US-007` e `US-008` concluídas; `@supabase/supabase-js` (aprovado pela Regra 6)
- **Testabilidade:** `SupabaseTreeRepository` recebe o client (ou interface estrutural mínima) por injeção no construtor para testes Vitest 100% determinísticos sem acesso à rede.

---

## Plano de Testes

### Testes Unitarios (Vitest)

- [ ] `ensureDefaultTree` reutiliza árvore padrão existente e cria automaticamente quando ausente (tratando race condition de índice único `23505`).
- [ ] `listAll`, `savePerson`, `saveMarriage` (existente e novo cônjuge), `deletePerson` e `importJson` (`rpc('replace_user_tree')`) mapeiam corretamente campos e validações.
- [ ] `mapSupabaseError` converte erros de auth (`invalid_credentials`, `email_not_confirmed`), sessão expirada (`401`), permissão RLS (`42501`), rede e JSON inválido para códigos/mensagens seguras do Contract.

---

## Definition of Done Checklist

- [ ] `@supabase/supabase-js` pinado e `frontend/.env.example` criado
- [ ] `SupabaseTreeRepository` alinhado 100% ao Contract `docs/contracts/supabase_tree_repository.yaml`
- [ ] `typecheck`, `vitest run` e `vite build` passando
- [ ] Code review aprovado
