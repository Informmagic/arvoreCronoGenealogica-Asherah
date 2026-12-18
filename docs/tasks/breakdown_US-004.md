# Task Breakdown: [US-004] Marcos exclusivamente nucleares na barra e painel lateral (drawer) de detalhes

**Data:** 2026-12-18
**Participantes:** Usuário (Product Owner) + Antigravity (ScrumAIDev Agent)
**Estimativa total:** 3 Story Points (~2h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (dispensada — Nível 1)
**Contract governado:** N/A (dispensado — sem boundary externo)
**Padrao de erro:** N/A
**BDD associado:** N/A
**Behavior change:** YES
**GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)
**GitHub Parent US Issue:** [#6](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/6)
**GitHub Sprint Container:** [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1)

---

## Pre-Flight de Governanca

- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Justificativa do Nivel ScrumAIDev:** Restrição estrita de eventos nucleares (`BR06`) e drawer lateral acessível (`FR05`, `FR06`, `NFR05`).
- **Touch List aplicavel:** `frontend/src/utils/timelineLayout.nuclearEvents.test.ts`, `docs/tasks/breakdown_US-004.md`, `docs/stories/US-004_*.md`, `docs/product_backlog.md`

## Checagem de Principios (condicional)

- [x] Abordagem mais simples: auditar `personHistory()` + `PersonDrawer` (nativo `<dialog>` com `Escape` e foco restaurado) e cobrir `BR06` nas 3 gerações com testes Vitest.
- [x] Nenhuma nova dependência externa.

---

## Tasks Tecnicas

#### [TASK-001] Auditar `personHistory` (`BR06`), pins clicáveis e acessibilidade do `PersonDrawer`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] Confirmar que `PersonDrawer` usa `<dialog>` modal com `Escape`, foco restaurado, scroll no evento selecionado e ações rápidas completas

#### [TASK-002] Criar suíte Vitest `frontend/src/utils/timelineLayout.nuclearEvents.test.ts`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] Validar 100% da restrição `BR06` em Antônio, Helena, Carlos, Mariana, Eduardo, Lucas e Rafael (zero avós, tios, irmãos, primos, netos ou cunhados)
  - [x] Validar exclusão de eventos posteriores ao óbito da pessoa
  - [x] `typecheck`, `test` e `build` passando
