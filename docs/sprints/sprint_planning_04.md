# Sprint Planning - Sprint 04

**Data:** 2026-12-19  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Sprint Duration:** Ciclo iterativo contínuo (Fase 3 — Onda 2: Memória Visual Segura, Parentesco/Convivência, Busca/Filtros/Estatísticas & Marcos Históricos)  
**Sprint Goal:** Dotar a Asherah de memória visual segura em bucket privado no Supabase Storage (`tree-media` + `media_items` + RLS + compressão client-side + avatar e galeria), calculadora de parentesco em `pt-BR` com tempo de convivência, busca rápida com salto/foco, filtros, estatísticas da família e faixa opcional de marcos históricos na régua cronológica.  
**GitHub Project:** -  
**GitHub Sprint Iteration:** -  
**GitHub Sprint Milestone:** [Sprint: Sprint 04 (#4)](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/4)  

---

## Sprint Capacity

- **Velocity anterior:** 20 pts (Sprint 03 — `100%`; média histórica S01–S03: `21,0 pts`; `63 pts` entregues)
- **Capacidade estimada:** 20 Story Points (`US-016` a `US-019`)
- **Action Items herdados da Retrospectiva da Sprint 03 (`docs/retrospectives/sprint_03_retro.md`):**
  - ✅ **Endereçado (`US-016`):** provar isolamento RLS do bucket privado `tree-media` (`storage.objects` + `public.media_items`) via teste SQL + `get_advisors`.
  - ✅ **Endereçado (`US-017`):** extrair constantes compartilhadas de `TreePanels.tsx` eliminando aviso de Fast Refresh em dev.
  - ✅ **Endereçado (`US-019`):** manter toolbar compacta sem aumentar a altura do cabeçalho nem alterar `ROW = 39px`.
- **Impedimentos conhecidos:** Nenhum (`Asherah-DB` ativo, CI verde, 56/56 testes Vitest, build `< 500 kB`).

---

## Sprint Goal

> Entregar a **Onda 2 da Evolução Genealógica (`EPIC-005`)**: avatares e galeria de fotos/certidões em Storage privado com RLS + compressão client-side, calculadora de parentesco + tempo de convivência, busca rápida com salto/foco, filtros, estatísticas familiares e marcos históricos opcionais na régua.

---

## User Stories Selecionadas

### [US-016] Contract Storage/Media, Migration `004`, Compressão e Serviço de Mídia

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)
- **GitHub US Issue:** [#24](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/24)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Exige Contract governado?** Sim (`docs/contracts/supabase_tree_repository.yaml` v2.1.0)
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Contract v2.1.0 atualizado com `MediaItemRecord`, bucket `tree-media` e códigos de erro de mídia
  - [ ] Migration `004_media_storage_rls.sql` aplicada em `Asherah-DB` (bucket privado `tree-media`, 4 políticas RLS em `storage.objects`, tabela `public.media_items` com RLS e FK composta)
  - [ ] Prova SQL `User A` vs `User B` em `media_items`/`storage.objects` e `get_advisors(security)` = 0 alertas de schema/RLS
  - [ ] `imageCompression.ts` e `supabaseMediaService.ts` com URLs assinadas e suíte Vitest completa

### [US-017] UI de Avatar Circular e Galeria de Memórias

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)
- **GitHub US Issue:** [#25](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/25)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 2
- **Exige Spec governada?** Nao
- **Exige Contract governado?** Sim (`docs/contracts/supabase_tree_repository.yaml`)
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Avatar circular exibido na coluna esquerda e no topo do drawer (substituindo iniciais quando presente)
  - [ ] Seção `"Memórias & Fotos"` no drawer com upload (até 10 fotos/pessoa), data, legenda, lightbox e exclusão
  - [ ] Aviso limpo no modo local sem `.env` + extração de constantes de `TreePanels.tsx` zerando aviso de Fast Refresh

### [US-018] Calculadora de Parentesco em `pt-BR` e Tempo de Convivência

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)
- **GitHub US Issue:** [#26](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/26)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Exige Contract governado?** Nao
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] `kinship.ts` (BFS + múltiplos caminhos + `singleParentId`) nomeando parentescos em `pt-BR` e calculando tempo de convivência simultânea (`~` em datas aproximadas)
  - [ ] `KinshipModal.tsx` acessível pela toolbar com caminho clicável que abre a ficha da pessoa
  - [ ] `kinship.test.ts` cobrindo linha reta, colaterais, meios-irmãos, afinidade, genitor único e desconectados

### [US-019] Busca Rápida com Salto/Foco, Filtros, Estatísticas e Marcos Históricos

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)
- **GitHub US Issue:** [#27](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/27)
- **Story Points:** 5
- **Assignee:** Informmagic / Antigravity
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Exige Contract governado?** Nao
- **Behavior change esperado:** YES
- **Criterios de Aceitacao:**
  - [ ] Busca instantânea (nome atual, nascimento/solteira, apelido ou local) com salto de scroll e modo foco automático
  - [ ] Filtros rápidos (`Todos`, `Em vida`, `Falecidos`, `Com alertas`) e `FamilyStatsModal.tsx` (estatísticas geracionais e médias)
  - [ ] Toggle **`História`** exibindo ~20 marcos históricos Brasil/Mundo (1850–2026) na régua superior com tooltip
  - [ ] `familyStats.test.ts` + testes de busca/histórico passando; cabeçalho compacto e `ROW = 39px` preservados

---

## Rastreabilidade da Sprint

- **Backlog fonte:** `docs/product_backlog.md` (`EPIC-005`, `US-016`..`US-019`)
- **Discovery / Requirements:** `docs/discovery/fase-3-evolucao-genealogica.md` (`PROBLEM_READY`) · `docs/requirements/fase-3-evolucao-genealogica.md` (`REQUIREMENTS_READY`)
- **GitHub Sprint Container em uso:** Milestone (`Sprint: Sprint 04`) — Nível 1 (Base)
- **Contracts a atualizar:** `docs/contracts/supabase_tree_repository.yaml` (v2.1.0 — `US-016`)
- **Migrations a criar/aplicar:** `database/migrations/004_media_storage_rls.sql` (`Asherah-DB`)
- **Ordem recomendada de execução:** `US-016` → `US-017` → `US-018` → `US-019`

---

## Definition of Done

- [ ] Codigo implementado conforme criterios de aceitacao de `US-016` a `US-019`
- [ ] Contract `docs/contracts/supabase_tree_repository.yaml` atualizado para v2.1.0 (Nível 2)
- [ ] Migration `004_media_storage_rls.sql` aplicada em `Asherah-DB` com bucket privado `tree-media`, RLS em `storage.objects` e `media_items`, prova SQL `User A` vs `User B` e 0 alertas de schema/RLS em `get_advisors`
- [ ] Zero regressão em cabeçalho compacto, `ROW = 39px`, motor RYB, `BR06`, `BR08`, `BR24` e chunks `< 500 kB`
- [ ] Todos os testes unitários Vitest (56 existentes + novos da Sprint 04) passando
- [ ] `typecheck`, `vitest run` e `vite build` (0 warnings) verdes localmente e no GitHub Actions CI
- [ ] Code review aprovado (`LGTM`) e Retrospectiva da Sprint 04 registrada
- [ ] Aprovação do Product Owner

---

## Riscos e Dependencias

| Risco/Dependencia | Impacto | Mitigacao |
|---|---|---|
| Exposição de fotos familiares se o bucket for configurado como público | Crítico | `public = false` explícito na Migration `004` + políticas `TO authenticated` em `storage.objects` + leitura exclusivamente via `createSignedUrl`. |
| Estouro da cota de 1 GB do Supabase Storage com fotos grandes | Médio | Compressão/redimensionamento obrigatório via Canvas API no cliente (`<= 150 KB` avatar / `<= 500 KB` galeria) + `file_size_limit = 524288` no bucket + limite de 10 fotos/pessoa. |
| Poluição na toolbar do canvas com Busca, Filtros, Estatísticas, Parentesco e História | Médio | Campo de busca compacto + controles discretos agrupados sem criar nova faixa horizontal nem reduzir a área útil da árvore. |
| Ciclos ou múltiplos caminhos na calculadora de parentesco | Baixo | BFS com conjunto `visited`, limite de profundidade e tratamento explícito de meios-irmãos e caminhos alternativos. |
