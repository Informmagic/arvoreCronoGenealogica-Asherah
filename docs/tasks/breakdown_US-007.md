# Task Breakdown: [US-007] Contract Nível 2, provisionamento `Asherah-DB` e migrations relacionais (`trees`, `people`, `marriages`)

**Data:** 2026-12-18
**Estimativa total:** 5 Story Points
**Nivel ScrumAIDev:** 2
**Spec governada:** N/A
**Contract governado:** `docs/contracts/supabase_tree_repository.yaml`
**Padrao de erro:** `docs/contracts/error_standard.yaml`
**Behavior change:** YES
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub Parent US Issue:** [#11](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/11)
**GitHub Sprint Container:** [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2)

## Pre-Flight de Governanca
- **US exige Contract governado?** Sim (`docs/contracts/supabase_tree_repository.yaml`).
- **Checagem de Princípios:** FK composta `(tree_id, user_id)` garante impossibilidade física de referência cruzada entre árvores de usuários distintos, complementando o RLS sem custo extra; `parent_marriage_id DEFERRABLE INITIALLY DEFERRED` resolve a FK circular com `marriages` nativamente no Postgres.

## Tasks Tecnicas
- [x] **[TASK-001]** Criar `docs/contracts/supabase_tree_repository.yaml` alinhado a `docs/contracts/error_standard.yaml`.
- [x] **[TASK-002]** Provisionar `Asherah-DB` (`xdjeqwxcxyitjcdhjqee`, `sa-east-1`, `ACTIVE_HEALTHY`).
- [x] **[TASK-003]** Aplicar e versionar `database/migrations/001_initial_schema.sql` em `Asherah-DB` e verificar tabelas, índices e `CHECK` constraints via SQL.
