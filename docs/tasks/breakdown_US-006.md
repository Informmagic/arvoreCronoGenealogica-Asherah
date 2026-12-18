# Task Breakdown: [US-006] Pipeline CI automatizado no GitHub Actions para `frontend/`

**Data:** 2026-12-18
**Estimativa total:** 2 Story Points
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A
**Contract governado:** N/A
**Behavior change:** NO
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub Parent US Issue:** [#10](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/10)
**GitHub Sprint Container:** [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2)

## Pre-Flight de Governanca
- **US exige Spec / Contract?** Nao (pipeline operacional de CI sem boundary de dados).
- **Touch List:** `.github/workflows/frontend-ci.yml`, `docs/context.md`, `docs/tasks/breakdown_US-006.md`, `docs/stories/US-006_*.md`, `docs/product_backlog.md`

## Tasks Tecnicas
- [x] **[TASK-001]** Criar `.github/workflows/frontend-ci.yml` com `permissions: contents: read`, cache npm e steps `npm ci`, `typecheck`, `test`, `build` independentes de segredos Supabase.
- [x] **[TASK-002]** Documentar CI em `docs/context.md` e atualizar status da US-006.
