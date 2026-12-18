# Task Breakdown: [US-003] Conectores SVG por união, distinção cromática em cruzamentos, sogros recolhíveis e modo foco

**Data:** 2026-12-18
**Participantes:** Usuário (Product Owner) + Antigravity (ScrumAIDev Agent)
**Estimativa total:** 5 Story Points (~4h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (dispensada — Nível 1)
**Contract governado:** N/A (dispensado — sem boundary externo)
**Padrao de erro:** N/A
**BDD associado:** N/A
**Behavior change:** YES
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
**GitHub Parent US Issue:** [#5](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/5)
**GitHub Sprint Container:** [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1)

---

## Pre-Flight de Governanca

- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Justificativa do Nivel ScrumAIDev:** Geometria SVG, distância cromática (`BR08`), expansão de sogros e foco geracional (`FR08`) locais.
- **Touch List aplicavel:** `frontend/src/utils/colorMix.ts`, `frontend/src/utils/timelineLayout.ts`, `frontend/src/utils/timelineLayout.lineage.test.ts`, `frontend/src/App.tsx`, `frontend/src/components/TreePanels.tsx`, `docs/tasks/breakdown_US-003.md`, `docs/stories/US-003_*.md`, `docs/product_backlog.md`

## Checagem de Principios (condicional)

- [x] Abordagem mais simples: centralizar `marriageColors` (com detecção de cruzamento ortogonal `BR08`) dentro de `makeLayout()` para consistência automática entre conectores SVG, bordas esquerdas dos filhos, segmentos de barras e legenda.
- [x] Alinhada com `docs/definition_of_done.md` e `AGENTS.md`.
- [x] Nenhuma nova dependência externa introduzida.

---

## Tasks Tecnicas

#### [TASK-001] Implementar distância cromática e `distinctLineageColor` em `colorMix.ts`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] `colorDistance(hexA, hexB)` detecta colisão entre cores próximas (ex.: dois verdes ou dois roxos)
  - [x] `distinctLineageColor` preserva a cor base quando já distinta e escolhe cor de alto contraste quando há colisão

#### [TASK-002] Implementar detecção de cruzamentos SVG (`BR08`) e mapa `marriageColors` em `timelineLayout.ts`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] `segmentsIntersect` detecta cruzamentos e sobreposições de segmentos ortogonais
  - [x] `makeLayout()` calcula `marriageColors` diferenciando linhagens distintas cujos conectores se cruzam
  - [x] `personHistory` aceita `marriageColors` para consistência entre barra, borda herdada e conectores

#### [TASK-003] Integrar `marriageColors` em `App.tsx` e `TreePanels.tsx` e criar testes Vitest (`BR08`, sogros, `FR08`)
- **Status:** Done
- **Criterios de conclusao:**
  - [x] Conectores SVG, bordas esquerdas (`7px`/`2px`), segmentos, legenda de casais e `PersonDrawer` usam a mesma cor resolvida
  - [x] Testes Vitest cobrindo cruzamentos, não-cruzamentos, expansão de sogros de Beatriz e `lineage()` com avós/netos sem genros/noras
  - [x] `typecheck`, `test` e `build` passando
