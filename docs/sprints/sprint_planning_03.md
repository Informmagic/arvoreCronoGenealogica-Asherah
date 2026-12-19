# Sprint Planning - Sprint 03

**Data:** 2026-12-19  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Sprint Duration:** Ciclo iterativo contínuo (Fase 3 — Onda 1: Identidade Genealógica, Inteligência Cronológica & Build Otimizado)  
**Sprint Goal:** Enriquecer a Asherah com nomes múltiplos (solteira/o, casada/o, apelido), datas parciais/aproximadas, locais, profissão, biografia e fontes persistidos em Contract v2 + Migration `003`, inteligência cronológica automática na ficha (idades nos eventos, idade de pai/mãe no nascimento do filho e durações), verificador de consistência não bloqueante e code-splitting no Vite (`chunks < 500 kB`).  
**GitHub Project:** -  
**GitHub Sprint Iteration:** -  
**GitHub Sprint Milestone:** [Sprint: Sprint 03 (#3)](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/3)  

---

## Sprint Capacity

- **Velocity anterior:** 20 pts (Sprint 02 — `100%`; média histórica S01–S02: `21,5 pts`)
- **Capacidade estimada:** 20 Story Points (`US-011` a `US-015`)
- **Action Items herdados da Retrospectiva da Sprint 02 (`docs/retrospectives/sprint_02_retro.md`):**
  - ✅ **Endereçado nesta sprint (`US-015`):** configurar code-splitting em `frontend/vite.config.ts` para zerar avisos de chunk `> 500 kB`.
  - 📌 **Programados nas Ondas seguintes (`EPIC-005..EPIC-007`):** avatar/galeria Storage (Sprint 04), GEDCOM + exportação visual (Sprint 05), multi-árvores + compartilhamento + deploy HTTPS GitHub Pages (Sprint 06).
- **Impedimentos conhecidos:** Nenhum (`Asherah-DB` ativo, CI verde, repositório já alterado para `PUBLIC`).

---

## Sprint Goal

> Entregar a **Onda 1 da Evolução Genealógica** (`EPIC-004`): schema v2 retrocompatível no `Asherah-DB`, nomes de solteira(o)/casada(o)/apelido, datas parciais/aproximadas, dados biográficos e fontes, inteligência cronológica completa na ficha (inclusive idade de pai e mãe no nascimento de cada filho), verificador de consistência não bloqueante e build Vite otimizado com code-splitting (`< 500 kB`).

---

## User Stories Selecionadas

### [US-011] Contract v2, Migration `003` (`Asherah-DB`), `TreeRepository` e JSON retrocompatível

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)
- **GitHub US Issue:** [#17](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/17)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Sim
- **Contract:** `docs/contracts/supabase_tree_repository.yaml`
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] `docs/contracts/supabase_tree_repository.yaml` atualizado para v2 (nomes, precisão de datas, locais, profissão, notas, fontes, genitor único `single_parent_id`, `union_type` e filiação registral/socioafetiva/adotiva)
  - [ ] `database/migrations/003_genealogical_enrichment.sql` aplicada em `Asherah-DB` com `CHECK` constraints (`BR24`), mantendo RLS intacto e `replace_user_tree` retrocompatível com payloads v1 e v2
  - [ ] `partialDate.ts`, `types.ts`, `LocalStorageRepository` e `SupabaseTreeRepository` mapeando todos os campos v2 + JSON retrocompatível
  - [ ] `get_advisors(security)` = `0` alertas, prova SQL `BEGIN ... ROLLBACK` verde e testes Vitest passando

### [US-012] UI de nomes múltiplos, datas parciais/aproximadas e dados biográficos/fontes nos modais e barras

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)
- **GitHub US Issue:** [#18](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/18)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Nomes de nascimento (solteira/o), casada(o), apelido e preferência de exibição (`Q2 = Opção A`: nome atual/casada na barra, *"nascida(o) ..."* no tooltip/ficha e mudança de nome no casamento)
  - [ ] Precisão de datas (`Exata`, `Apenas ano`, `Aproximada (~)`, `Antes de`, `Após`) com entrada apenas de ano (`AAAA`) e sinalização discreta na barra
  - [ ] Locais, profissão, notas biográficas, fontes documentais, vínculo por genitor único (*filho natural*), tipo de união (`Casamento`, `União estável`, `Relação não conjugal` sem mistura na barra e com linha tracejada RYB para o filho) e filiação registral/socioafetiva/adotiva opcional
  - [ ] Zero regressão em cabeçalho compacto, `ROW = 39px`, motor RYB, `BR06` e `BR08` + testes Vitest

### [US-013] Inteligência cronológica na ficha: idades nos marcos, idade dos pais e durações

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)
- **GitHub US Issue:** [#19](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/19)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Ficha do filho e dos pais exibem idade exata (ou `~` aproximada) do pai e da mãe — ou do genitor único (*filho natural*) — no dia do nascimento do filho, além de eventual vínculo registral/socioafetivo/adotivo
  - [ ] Linha do tempo vertical exibe idade da pessoa em cada evento nuclear + durações (casamento, viuvez, separação, diferença de idade)
  - [ ] Mudança de sobrenome destacada no marco de casamento quando cadastrada
  - [ ] `chronologyStats.test.ts` cobrindo aniversários, bissextos, aproximações `~` e família-exemplo

### [US-014] Verificador de Consistência Genealógica não bloqueante

- **Prioridade:** Media
- **GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)
- **GitHub US Issue:** [#20](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/20)
- **Story Points:** 3
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Detecção das 6 categorias de anomalias cronológicas sem bloquear salvamento (`BR18`), sem falso alerta de casamento `< 14` anos para `relacionamento_nao_conjugal` (`BR24`)
  - [ ] Badge discreto na toolbar + popover clicável que abre a ficha da pessoa correspondente
  - [ ] Família-exemplo padrão com `0` alertas e `consistencyChecker.test.ts` cobrindo todas as regras

### [US-015] Code-splitting em `frontend/vite.config.ts` (`chunks < 500 kB`)

- **Prioridade:** Media
- **GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)
- **GitHub US Issue:** [#21](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/21)
- **Story Points:** 2
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** NO
- **Criterios de Aceitacao:**
  - [ ] `manualChunks` configurado separando `vendor-react`, `vendor-supabase`, `vendor-icons` e código da aplicação
  - [ ] `npm --prefix frontend run build` sem nenhum aviso de chunk `> 500 kB` (sem alterar `chunkSizeWarningLimit`)
  - [ ] `typecheck`, `vitest run` e CI verdes

---

## Rastreabilidade da Sprint

- **Backlog fonte:** `docs/product_backlog.md` (`EPIC-004`, `US-011`..`US-015`)
- **Discovery / Requirements:** `docs/discovery/fase-3-evolucao-genealogica.md` (`PROBLEM_READY`) · `docs/requirements/fase-3-evolucao-genealogica.md` (`REQUIREMENTS_READY`)
- **GitHub Sprint Container em uso:** Milestone (`Sprint: Sprint 03`) — Nível 1 (Base)
- **Specs a criar/atualizar:** N/A
- **Contracts a criar/atualizar:** `docs/contracts/supabase_tree_repository.yaml` (v2 — `US-011`)
- **Migrations a criar/aplicar:** `database/migrations/003_genealogical_enrichment.sql` (`Asherah-DB`)
- **BDD a criar/atualizar:** N/A
- **Gates opcionais da sprint:** N/A (Nível 2 — revisão de contrato + prova SQL + `get_advisors` + Vitest + CI)
- **Ordem recomendada de execução:** `US-011` → `US-012` → `US-013` → `US-014` → `US-015`

---

## Definition of Done

- [ ] Codigo implementado conforme criterios de aceitacao de `US-011` a `US-015`
- [ ] Contract `docs/contracts/supabase_tree_repository.yaml` atualizado para v2 (Nível 2)
- [ ] Migration `003_genealogical_enrichment.sql` aplicada em `Asherah-DB` com `0` alertas em `get_advisors(security)` e prova SQL de isolamento RLS + retrocompatibilidade v1/v2
- [ ] Zero regressão em cabeçalho compacto, `ROW = 39px`, motor RYB, `BR06` e `BR08`
- [ ] Todos os testes unitários Vitest (39 existentes + novos da Sprint 03) passando
- [ ] `typecheck` e `vite build` (zero avisos de chunk `> 500 kB`) passando localmente e no GitHub Actions CI
- [ ] Code review aprovado (`LGTM`) e Retrospectiva da Sprint 03 registrada
- [ ] Validacao ao vivo do Product Owner em `http://localhost:8443/`

---

## Riscos e Dependencias

| Risco/Dependencia | Impacto | Mitigacao |
|---|---|---|
| Palavras reservadas PostgreSQL em novos nomes de coluna (lição da Sprint 02 com `lateral`) | Baixo | Revisar todos os nomes de colunas SQL (`birth_name`, `married_name`, `birth_precision`, `occupation`, `notes`, `sources`, `spouse_a_name_after`, etc.) antes de aplicar a migration `003`. |
| Quebra de retrocompatibilidade em árvores já salvas no `Asherah-DB` ou JSONs da Sprint 01/02 | Alto | Colunas anuláveis ou com defaults seguros (`'exact'`, `'current'`, `'[]'::jsonb`); testes explícitos de carga v1 no `replace_user_tree` e no `importJson`. |
| Formulários de Pessoa/Casamento ficarem longos ou poluirem a UX | Médio | Agrupar campos avançados (nomes secundários, locais, profissão, biografia e fontes) em seções limpas/recolhíveis no modal mantendo o fluxo rápido intacto. |
| Vite 8 (Rolldown/Rollup) exigir assinatura específica para `manualChunks` | Baixo | Verificar compatibilidade direta no `npm --prefix frontend run build` e garantir ausência de ciclos entre chunks. |

---

## Notas e Decisoes

- **Sequência:** `US-011` destrava toda a camada de dados (`Asherah-DB`, tipos, `partialDate.ts` e repositórios); `US-012` entrega a UI de entrada/exibição; `US-013` entrega a inteligência cronológica; `US-014` fecha a consistência; `US-015` fecha a otimização final de bundle (validada já com todo o código da Sprint 03 incluso!).
- **Zero novas dependências externas** previstas nesta sprint (`NFR20`).
- **Lição da Sprint 02 aplicada:** checar palavras reservadas SQL antes de `apply_migration` e rodar `get_advisors` + prova SQL `BEGIN ... ROLLBACK` imediatamente após aplicar a migration `003`.

---

## Assistencia IA Utilizada

- [x] Refinamento de user stories (`US-011` a `US-015`)
- [x] Estimativa de complexidade (20 pts calibrados à velocity de 21,5 pts)
- [x] Identificacao de riscos tecnicos (palavras reservadas SQL, retrocompatibilidade v1/v2, Vite 8 chunks)
- [x] Sugestoes de arquitetura (Contract v2, módulos puros `partialDate.ts`, `personNames.ts`, `chronologyStats.ts`, `consistencyChecker.ts`)
- [x] Definicao de Contract Nível 2 (`US-011`)
