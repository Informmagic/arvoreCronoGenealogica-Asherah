# Task Breakdown: [US-005] Modais CRUD em tempo real, TreeRepository desacoplado e Importar/Exportar JSON

**Data:** 2026-12-18
**Participantes:** Usuário (Product Owner) + Antigravity (ScrumAIDev Agent)
**Estimativa total:** 5 Story Points (~3h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (dispensada — Nível 1)
**Contract governado:** N/A (dispensado — local-first, sem API HTTP)
**Padrao de erro:** N/A
**BDD associado:** N/A
**Behavior change:** YES
**GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)
**GitHub Parent US Issue:** [#7](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/7)
**GitHub Sprint Container:** [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1)

---

## Pre-Flight de Governanca

- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Justificativa do Nivel ScrumAIDev:** Repositório local assíncrono (`TreeRepository` / `LocalStorageRepository`) e modais CRUD locais.
- **Touch List aplicavel:** `frontend/src/services/treeRepository.ts`, `frontend/src/services/treeRepository.test.ts`, `frontend/src/components/TreePanels.tsx`, `docs/tasks/breakdown_US-005.md`, `docs/stories/US-005_*.md`, `docs/product_backlog.md`

## Checagem de Principios (condicional)

- [x] Abordagem mais simples: injeção opcional de `Storage` em `LocalStorageRepository` para testabilidade isolada, pré-seleção automática em `Registrar Separação` quando houver 1 união ativa e suíte completa Vitest.
- [x] Nenhuma nova dependência externa.

---

## Tasks Tecnicas

#### [TASK-001] Refinar testabilidade de `LocalStorageRepository` e UX de `EditorPanel`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] `LocalStorageRepository` aceita `storage` injetável (com default `globalThis.localStorage`)
  - [x] Modal `Registrar Separação` pré-seleciona o casamento quando houver apenas uma união ativa

#### [TASK-002] Criar suíte Vitest `frontend/src/services/treeRepository.test.ts`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] Cobrir `listAll`, `savePerson`, `saveMarriage` (existente e novo cônjuge + `colorOverride`), separação, `deletePerson` sem órfãos, `exportJson`/`importJson` (sucesso e erro sem perda de dados) e validações de datas/unicidade
  - [x] `typecheck`, `test` e `build` passando
