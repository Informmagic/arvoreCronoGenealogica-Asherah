# User Story: [US-011] Contract v2, Migration 003 (Asherah-DB), TreeRepository e JSON Retrocompatível

**Epic:** EPIC-004 — Identidade Genealógica, Inteligência Cronológica & Build Otimizado (Onda 1)  
**GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)  
**GitHub US Issue:** [#17](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/17)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 03  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar autenticado na Asherah  
**Eu quero** que nomes múltiplos (solteira/o, casada/o, apelido), datas parciais/aproximadas, locais, profissão, notas biográficas e fontes documentais sejam persistidos com integridade no `Asherah-DB`, no `LocalStorageRepository` e no JSON  
**Para que** minha árvore enriqueça com dados genealógicos reais sem perder compatibilidade com registros ou backups anteriores  

### Contexto Adicional

Esta story estabelece a fundação de contrato, schema relacional, RPC transacional e camada de repositório da **Onda 1 (Sprint 03)**. Atualiza [supabase_tree_repository.yaml](file:///c:/Users/vande/OneDrive/Desktop/github/arvoreCronoGenealogica/docs/contracts/supabase_tree_repository.yaml) antes da migration `003_genealogical_enrichment.sql` no `Asherah-DB` (`sa-east-1`), preservando 100% de retrocompatibilidade com payloads v1 (Sprints 01–02) e garantindo `0` alertas em `get_advisors(security)`.

**Requisitos rastreados:** `FR20`, `FR21`, `FR22`, `FR33`, `BR16`, `BR17`, `BR22`, `BR24`, `NFR13`, `NFR16`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente (Q1/Q2/Q3 e Gate G1 `REQUIREMENTS_READY` aprovados).

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Contract-First Nível 2):** `docs/contracts/supabase_tree_repository.yaml` é atualizado para v2 documentando os novos campos opcionais em `PersonRecord`, `MarriageRecord` e `ReplaceTreeInput` (`birth_name`, `married_name`, `nickname`, `display_name_preference`, `birth_precision`, `death_precision`, `birth_place`, `death_place`, `occupation`, `notes`, `sources`, `single_parent_id`, `filiation_type`, `raised_by_marriage_id`, `raised_by_person_id` em `people`; `union_type`, `marriage_date` anulável para `'relacionamento_nao_conjugal'`, `marriage_precision`, `separation_precision`, `marriage_place`, `spouse_a_name_after`, `spouse_b_name_after`, `notes`, `sources` em `marriages`), alinhado a `docs/contracts/error_standard.yaml`.
- [ ] **Criterio 2 (Migration 003 no `Asherah-DB`):** `database/migrations/003_genealogical_enrichment.sql` é versionada e aplicada em `Asherah-DB` com colunas anuláveis / defaults seguros, `CHECK` constraints para valores de precisão (`'exact' | 'year_only' | 'approx' | 'before' | 'after'`), preferência de nome (`'current' | 'birth' | 'nickname'`), tipo de união (`'casamento' | 'uniao_estavel' | 'relacionamento_nao_conjugal'`), tipo de filiação (`'biologica' | 'adotiva' | 'socioafetiva' | 'registral'`), exclusividade mútua `parent_marriage_id`/`single_parent_id` (`BR24`) e índices nas novas FKs, mantendo RLS existente intacto.
- [ ] **Criterio 3 (RPC `replace_user_tree` retrocompatível):** `public.replace_user_tree` (`SECURITY INVOKER`, `SET search_path = ''`) é atualizada para persistir os campos v2 e aceitar payloads v1 (sem os novos campos) sem erro.
- [ ] **Criterio 4 (Modelos TypeScript, utilitário `partialDate.ts` e Repositórios):** `frontend/src/types.ts`, `frontend/src/utils/partialDate.ts`, `LocalStorageRepository` e `SupabaseTreeRepository` mapeiam bidirecionalmente (`camelCase ↔ snake_case`) todos os novos campos e garantem `exportJson` / `importJson` retrocompatíveis com backups v1.
- [ ] **Criterio 5 (Auditoria & Testes):** `supabase_mcp.get_advisors(security)` retorna **0 alertas** após a migration `003`, prova SQL `BEGIN ... ROLLBACK` valida `replace_user_tree` v1 e v2 com isolamento RLS, e novos testes Vitest (`partialDate.test.ts` + atualização de `supabaseTreeRepository.test.ts` e `treeRepository.test.ts`) passam 100%.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Altera schema PostgreSQL, RPC `replace_user_tree` e contrato de persistência compartilhado entre frontend e `Asherah-DB`.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Regras comportamentais detalhadas em `docs/requirements/fase-3-evolucao-genealogica.md` + contrato YAML.
- **Spec prevista:** N/A
- **US exige Contract governado?** Sim
- **Justificativa do Contract:** Estende os schemas `PersonRecord`, `MarriageRecord` e `ReplaceTreeInput` no boundary Supabase Data API / RPC.
- **Contract previsto:** `docs/contracts/supabase_tree_repository.yaml`
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A (Nível 2 — revisão manual + testes Vitest + prova SQL)
- **Touch List preliminar:** `docs/contracts/supabase_tree_repository.yaml`, `database/migrations/003_genealogical_enrichment.sql`, `frontend/src/types.ts`, `frontend/src/utils/partialDate.ts`, `frontend/src/utils/partialDate.test.ts`, `frontend/src/services/treeRepository.ts`, `frontend/src/services/supabaseTreeRepository.ts`, `frontend/src/services/supabaseTreeRepository.test.ts`, `frontend/src/services/treeRepository.test.ts`.
- **Task Issues previstas:** N/A (nível 1 GitHub Planning — Epic + US + Milestone)

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** Contract YAML, schema `Asherah-DB` (`people`, `marriages`, `replace_user_tree`), tipos TypeScript, utilitário de datas parciais (`partialDate.ts`) e adaptadores `TreeRepository`.
- **Database changes:** `ALTER TABLE public.people ADD COLUMN IF NOT EXISTS ...` e `ALTER TABLE public.marriages ADD COLUMN IF NOT EXISTS ...` (`sources jsonb NOT NULL DEFAULT '[]'::jsonb`, colunas de texto anuláveis, `precision` com default `'exact'`, `display_name_preference` com default `'current'`).
- **Referencias do modelo de dados:** `database/migrations/001_initial_schema.sql`, `database/migrations/002_rls_and_rpc.sql`, `database/migrations/003_genealogical_enrichment.sql`.
- **Erros observaveis esperados:** `TREE_VALIDATION_ERROR`, `TREE_IMPORT_INVALID_JSON`, `TREE_SYNC_FAILED` (conforme `error_standard.yaml`).

### Dependencias

- [x] `Asherah-DB` operacional e migrations `001` e `002` aplicadas (Sprint 02).

### Consideracoes de Performance

- Colunas opcionais anuláveis com `DEFAULT` no PostgreSQL 17 são operações de metadado instantâneas (`O(1)` sem rewrite de tabela). `sources` em `jsonb` pequeno evita joins desnecessários mantendo leitura em 2 queries (`people` + `marriages`).

---

## Plano de Testes

### Testes Unitarios

- [ ] `partialDate.test.ts`: formatação `exact`, `year_only`, `approx`, `before`, `after`; âncora visual `01/07/AAAA` sem inventar dia/mês; parse de ano isolado e `DD/MM/AAAA`.
- [ ] `supabaseTreeRepository.test.ts`: mapeamento v2 completo (`camelCase ↔ snake_case`), fallback v1 sem campos novos e chamada de `replace_user_tree`.
- [ ] `treeRepository.test.ts`: `exportJson` / `importJson` preservando v2 e importando JSON legado v1 da Sprint 01/02.

### Testes de Integracao / Banco

- [ ] Prova SQL transacional (`BEGIN ... ROLLBACK`) no `Asherah-DB` validando `replace_user_tree` com payload v1 e v2 + isolamento RLS entre usuários.
- [ ] `supabase_mcp.get_advisors(security)` e `get_advisors(performance)` sem alertas críticos.

---

## Tasks (Breakdown)

- [ ] **[TASK-011.1]** Atualizar `docs/contracts/supabase_tree_repository.yaml` para v2.
- [ ] **[TASK-011.2]** Criar e aplicar `database/migrations/003_genealogical_enrichment.sql` em `Asherah-DB` + validar `get_advisors` e prova SQL.
- [ ] **[TASK-011.3]** Criar `frontend/src/utils/partialDate.ts` + estender `types.ts`, `treeRepository.ts` e `supabaseTreeRepository.ts`.
- [ ] **[TASK-011.4]** Implementar e validar testes Vitest (`partialDate.test.ts`, `treeRepository.test.ts`, `supabaseTreeRepository.test.ts`).

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Contract `supabase_tree_repository.yaml` atualizado (Nível 2)
- [ ] Migration `003` aplicada e `get_advisors(security)` com 0 alertas
- [ ] Testes Vitest, `typecheck` e `build` passando no CI
- [ ] Aprovacao do Product Owner
