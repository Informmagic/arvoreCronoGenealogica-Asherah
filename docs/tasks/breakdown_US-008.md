# Task Breakdown: [US-008] Políticas RLS estritas, RPC transacional `replace_user_tree` (`SECURITY INVOKER`) e auditoria `get_advisors`

**Data:** 2026-12-18
**Estimativa total:** 3 Story Points
**Nivel ScrumAIDev:** 2
**Contract governado:** `docs/contracts/supabase_tree_repository.yaml`
**Behavior change:** YES
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub Parent US Issue:** [#12](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/12)
**GitHub Sprint Container:** [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2)

## Tasks Tecnicas
- [x] **[TASK-001]** Aplicar `database/migrations/002_rls_and_rpc.sql` (políticas RLS explícitas + `public.replace_user_tree` `SECURITY INVOKER`).
- [x] **[TASK-002]** Executar teste SQL de isolamento `User A` vs `User B` e rollback atômico de `replace_user_tree` em `Asherah-DB` (`RLS_AND_RPC_VERIFIED_OK`).
- [x] **[TASK-003]** Executar `supabase_mcp.get_advisors` (`security` e `performance`) — `0` alertas de segurança, `0` avisos de FK sem índice ou InitPlan.
