# Task Breakdown: [US-002] Motor de mistura subtrativa RYB, segmentação conjugal e contraste automático

**Data:** 2026-12-18
**Participantes:** Usuário (Product Owner) + Antigravity (ScrumAIDev Agent)
**Estimativa total:** 5 Story Points (~3h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (dispensada — Nível 1)
**Contract governado:** N/A (dispensado — sem boundary externo)
**Padrao de erro:** N/A
**BDD associado:** N/A
**Behavior change:** YES
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
**GitHub Parent US Issue:** [#4](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/4)
**GitHub Sprint Container:** [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1)

---

## Pre-Flight de Governanca

- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Justificativa do Nivel ScrumAIDev:** Regras puras de cor e segmentação cronológica local (`BR01–BR04`, `BR07`).
- **Touch List aplicavel:** `frontend/src/utils/colorMix.ts`, `frontend/src/utils/colorMix.test.ts`, `frontend/src/utils/timelineLayout.ts`, `docs/tasks/breakdown_US-002.md`, `docs/stories/US-002_*.md`, `docs/product_backlog.md`

## Checagem de Principios (condicional)

- [x] Abordagem mais simples que atende a US (mantém motor RYB determinístico do Figma e adiciona validação rigorosa em Vitest).
- [x] Alinhada com `docs/definition_of_done.md` e `AGENTS.md`.
- [x] Nenhuma nova dependência externa introduzida.

---

## Tasks Tecnicas

### Frontend & Testing Tasks

#### [TASK-001] Auditar `colorMix.ts` e segmentação conjugal em `timelineLayout.ts`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] Confirmar `mixPigmentColors` (RYB), `fadeColor` (HSL S 25–35%, L 72–78%), `getReadableTextColor` e `suggestColor`
  - [x] Confirmar recasamento a partir da cor base original em `personHistory`

#### [TASK-002] Criar suíte Vitest `frontend/src/utils/colorMix.test.ts`
- **Status:** Done
- **Criterios de conclusao:**
  - [x] Testar pares canônicos RYB (Azul+Amarelo=Verde, Vermelho+Amarelo=Laranja, Azul+Vermelho=Roxo)
  - [x] Testar `fadeColor`, `getReadableTextColor`, segmentação de solteiro/casamento/viuvez/separação/recasamento e `suggestColor`
  - [x] `typecheck`, `test` e `build` passando sem erros
