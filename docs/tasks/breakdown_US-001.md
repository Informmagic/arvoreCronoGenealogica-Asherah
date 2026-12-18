# Task Breakdown: [US-001] Adoção integral do frontend Figma Make, régua sticky, navegação e massa inicial de 3 gerações

**Data:** 2026-12-18
**Participantes:** Usuário (Product Owner) + Antigravity (ScrumAIDev Agent)
**Estimativa total:** 5 Story Points (~4h)
**Nivel ScrumAIDev:** 1
**Spec governada:** N/A (dispensada — Nível 1)
**Contract governado:** N/A (dispensado — local-first, sem API HTTP)
**Padrao de erro:** N/A
**BDD associado:** N/A
**Behavior change:** YES
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
**GitHub Parent US Issue:** [#3](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/3)
**GitHub Sprint Container:** [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1)

---

## Pre-Flight de Governanca

- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Justificativa do Nivel ScrumAIDev:** Comportamento observável de frontend/domínio sem API HTTP externa; Nível 1 é o menor nível suficiente.
- **Justificativa:** Requirements (`FR01–FR03`, `FR11`, `NFR01`, `NFR02`, `NFR04`, `NFR05`) aprovados e protótipo navegável presente em `examples/figma/arvoreCronoGenealogica.zip`.
- **Touch List aplicavel:** `frontend/**`, `docs/context.md`, `docs/tasks/breakdown_US-001.md`, `docs/stories/US-001_*.md`, `docs/product_backlog.md`
- **Runner BDD a executar:** N/A
- **Validacao de contrato a executar:** N/A
- **Teste de contrato a executar:** N/A
- **Teste de mock a executar:** N/A

---

## Checagem de Principios (condicional)

Preenchida porque `Behavior change = YES`:

- [x] Esta e a abordagem mais simples que atende a User Story? Sim — cópia integral (`copia_integral_frontend`) do app funcional do Figma Make com ajustes cirúrgicos.
- [x] A abordagem esta alinhada com `docs/definition_of_done.md` e com as regras de `AGENTS.md`? Sim (Regra 2, 6, 7, 12, 13, 14).
- [x] Nenhuma dependencia externa nova esta sendo introduzida sem aprovacao (regra 6 do `AGENTS.md`)? Sim — apenas `vitest` em `devDependencies`, explicitamente aprovado pelo usuário.
- [x] O escopo respeita a Touch List quando houver Spec governada? Sim.

**Complexidade Aceita:** Nenhuma exceção arquitetural necessária.

---

## Tasks Tecnicas

### Frontend Tasks

#### [TASK-001] Cópia integral do frontend Figma Make para `frontend/`

- **Descricao:** Extrair `examples/figma/arvoreCronoGenealogica.zip` integralmente para `frontend/`, preservando a arquitetura modular (`src/utils/colorMix.ts`, `src/utils/timelineLayout.ts`, `src/services/treeRepository.ts`, `src/components/`, `src/App.tsx`, `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`).
- **GitHub Task Issue:** -
- **Estimativa:** 0.5h
- **Assignee:** Antigravity
- **Status:** Done
- **Dependencias:** Branch `feat/US-001-frontend-figma-base` criada
- **Criterios de conclusao:**
  - [x] Todos os arquivos-fonte do ZIP extraídos para `frontend/` sem recriação manual da UI
  - [x] Metadados internos desnecessários do ambiente hospedado Figma Make avaliados (sem quebrar build local)

#### [TASK-002] Auditar paleta editorial (`#F8FAFC`/`#E2E8F0`), título, `pt-BR`/`DD/MM/AAAA` e `vite.config.ts` local

- **Descricao:** Inspecionar `frontend/index.html`, `frontend/vite.config.ts`, `frontend/src/App.tsx` e `frontend/src/index.css`; ajustar `vite.config.ts` apenas se contiver plugin/hook específico do ambiente remoto Figma Make que quebre execução local, e aplicar ajustes pontuais de hexadecimais (`#F8FAFC` no fundo claro editorial e `#E2E8F0` nas linhas de grade verticais) preservando integralmente o layout e ergonomia do Figma.
- **GitHub Task Issue:** -
- **Estimativa:** 1h
- **Assignee:** Antigravity
- **Status:** Done
- **Dependencias:** TASK-001
- **Criterios de conclusao:**
  - [x] Título "Árvore Crono-Genealógica - Asherah", `lang="pt-BR"`, `tabular-nums`, datas `DD/MM/AAAA` verificados
  - [x] Fundo editorial `#F8FAFC` e linhas de grade verticais `#E2E8F0` aplicados mantendo paridade visual Figma
  - [x] Cabeçalho sticky, régua cronológica sticky sincronizada, linha "Hoje", zoom (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`), drag-to-pan e fallback de texto em barras curtas verificados
  - [x] Build (`tsc --noEmit` + `vite build`) executando limpo localmente

---

### Testing Tasks

#### [TASK-003] Configurar `vitest` e criar suíte base de testes unitários de escala/régua e seed

- **Descricao:** Instalar dependências em `frontend/`, adicionar `vitest` (aprovado pela Regra 6) em `devDependencies`, configurar script `"test": "vitest run"` e `"typecheck": "tsc --noEmit"` em `frontend/package.json`, e criar `frontend/src/utils/timelineLayout.base.test.ts` cobrindo escala cronológica (`earliest`/`latest`, ticks por zoom, `todayX`), `formatDate` (`DD/MM/AAAA`) e integridade da massa inicial de 3 gerações (`seed`: 15 pessoas, 5 casamentos).
- **GitHub Task Issue:** -
- **Estimativa:** 1.5h
- **Assignee:** Antigravity
- **Status:** Done
- **Dependencias:** TASK-002
- **Criterios de conclusao:**
  - [x] `vitest` instalado em `devDependencies` e script `test` operacional
  - [x] Testes de casos de sucesso e edge cases passando (`vitest run` = exit code 0)
  - [x] `tsc --noEmit` e `vite build` passando sem erros

---

### Documentation Tasks

#### [TASK-004] Atualizar `docs/context.md`, status da `US-001` e `docs/product_backlog.md`

- **Descricao:** Documentar stack real, estrutura de `frontend/` e comandos de execução (`dev`, `build`, `typecheck`, `test`) em `docs/context.md`; atualizar checklist e status da `US-001` e do backlog.
- **GitHub Task Issue:** -
- **Estimativa:** 0.5h
- **Assignee:** Antigravity
- **Status:** Done
- **Dependencias:** TASK-003
- **Criterios de conclusao:**
  - [x] `docs/context.md` atualizado com comandos verificados
  - [x] `US-001` e `docs/product_backlog.md` atualizados

---

## Ordem de Execucao Sugerida

1. **Fase 1 - Fundação:** TASK-001
2. **Fase 2 - Conformidade & Build:** TASK-002
3. **Fase 3 - Testes & Validação:** TASK-003
4. **Fase 4 - Documentação & Commit:** TASK-004
