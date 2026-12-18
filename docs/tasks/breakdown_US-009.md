# Task Breakdown: [US-009] Cliente Supabase pinado (`@supabase/supabase-js`), `SupabaseTreeRepository`, erros padronizados e testes Vitest

**Data:** 2026-12-18
**Estimativa total:** 5 Story Points
**Nivel ScrumAIDev:** 2
**Contract governado:** `docs/contracts/supabase_tree_repository.yaml`
**Behavior change:** YES
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub Parent US Issue:** [#13](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/13)
**GitHub Sprint Container:** [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2)

## Tasks Tecnicas
- [x] **[TASK-001]** Instalar `@supabase/supabase-js` com `--save-exact` (versão pinada) e criar `frontend/.env.example`.
- [x] **[TASK-002]** Criar `supabaseClient.ts`, `supabaseErrors.ts` (alinhado ao Contract) e `supabaseTreeRepository.ts` implementando `TreeRepository` + `ensureDefaultTree` + `replace_user_tree`.
- [x] **[TASK-003]** Criar suítes Vitest `supabaseErrors.test.ts` e `supabaseTreeRepository.test.ts` e validar `typecheck` + `test` + `build`.
