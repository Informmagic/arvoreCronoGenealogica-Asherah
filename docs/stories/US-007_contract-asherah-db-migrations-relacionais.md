# User Story: [US-007] Contract Nível 2, provisionamento `Asherah-DB` e migrations relacionais (`trees`, `people`, `marriages`)

**Epic:** EPIC-003 — Persistência em Nuvem (Supabase Auth + Postgres/RLS) e CI Automatizado
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub US Issue:** [#11](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/11)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 02
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** arquiteto do sistema
**Eu quero** formalizar o contrato do boundary Supabase em YAML, provisionar o projeto dedicado `Asherah-DB` (`sa-east-1`) e versionar as migrations relacionais (`trees`, `people`, `marriages`) com `CHECK` constraints e índices
**Para que** o modelo de dados em nuvem garanta integridade relacional, performance e base preparada para múltiplas árvores futuras.

### Contexto Adicional

Eleva o projeto para **Nível ScrumAIDev 2 (Contract-first documentado)**, formalizando o boundary externo antes de implementar `SupabaseTreeRepository` (`US-009`).

**Rastreabilidade de Requirements:** `FR13`, `FR14`, `BR11`, `BR13`, `NFR06`, `NFR07`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Criterio 1 (Contract-First — NFR06):** Criado `docs/contracts/supabase_tree_repository.yaml` documentando entidades (`TreeRecord`, `PersonRecord`, `MarriageRecord`), operações do repositório, RPC `replace_user_tree` e códigos de erro observáveis padronizados com `docs/contracts/error_standard.yaml`.
- [x] **Criterio 2 (Provisionamento — FR13):** Projeto Supabase **`Asherah-DB`** criado na organização `Informmagic` (`sa-east-1`) em estado `ACTIVE_HEALTHY`.
- [x] **Criterio 3 (Schema relacional — FR13, FR14, BR11, BR13):** Migration versionada em `database/migrations/` cria em `public`:
  - `trees` (`id`, `user_id`, `name`, `is_default`, `created_at`, `updated_at`) com índice único parcial `trees(user_id) WHERE is_default`,
  - `people` (`id`, `tree_id`, `user_id`, `name`, `birth`, `death`, `color`, `parent_marriage_id DEFERRABLE INITIALLY DEFERRED`, `is_lateral`, `created_at`, `updated_at`),
  - `marriages` (`id`, `tree_id`, `user_id`, `spouse_a_id`, `spouse_b_id`, `marriage_date`, `separation_date`, `color_override`, `status`, `created_at`, `updated_at`),
  - `CHECK` constraints (`death >= birth`, `separation_date > marriage_date`, `spouse_a_id <> spouse_b_id`, cor `#RRGGBB`, `status IN ('ativo','separado','viuvo')`, nome não vazio) e triggers de `updated_at`.
- [x] **Criterio 4 (Índices — NFR07):** Índices criados em `trees(user_id)`, `people(tree_id)`, `people(user_id)`, `people(parent_marriage_id)`, `marriages(tree_id)`, `marriages(user_id)`, `marriages(spouse_a_id)`, `marriages(spouse_b_id)`.
- [x] **Criterio 5 (Verificação real no banco):** Tabelas, constraints e índices verificados diretamente em `Asherah-DB` via Supabase MCP (`list_tables` / `execute_sql`).

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Introduz boundary técnico externo (Supabase Postgres / Data API) com schema compartilhado e erros observáveis padronizados.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Requisitos funcionais e regras `BR11`/`BR13` já estão fechados em `docs/requirements/sprint-02-supabase-cloud.md`; a governança técnica do boundary vive no Contract YAML.
- **Spec prevista:** N/A
- **US exige Contract governado?** Sim
- **Justificativa do Contract:** Define o contrato de dados, RPC e erros entre o frontend e o Supabase Postgres.
- **Contract previsto:** `docs/contracts/supabase_tree_repository.yaml`
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** revisão documental do Contract (Nível 2)
- **Touch List preliminar:** `docs/contracts/supabase_tree_repository.yaml`, `database/migrations/**`, `docs/context.md`
- **Task Issues previstas:** N/A

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `docs/contracts/supabase_tree_repository.yaml`, `database/migrations/001_initial_schema.sql`
- **Database changes:** Criação das tabelas `public.trees`, `public.people`, `public.marriages`, índices e `CHECK` constraints
- **Erros observaveis esperados:** `AUTH_REQUIRED`, `AUTH_INVALID_CREDENTIALS`, `AUTH_EMAIL_CONFIRMATION_PENDING`, `TREE_VALIDATION_ERROR`, `TREE_ACCESS_DENIED`, `TREE_SYNC_FAILED`, `TREE_IMPORT_INVALID_JSON`

---

## Plano de Testes

### Testes de Verificação SQL (Asherah-DB)

- [ ] Inserção válida respeitando `CHECK` constraints e FKs passa.
- [ ] Inserção violando `death < birth`, `spouse_a_id = spouse_b_id`, cor inválida ou 2ª árvore `is_default = true` para o mesmo usuário é rejeitada pelo Postgres.

---

## Definition of Done Checklist

- [ ] Contract YAML criado antes da implementação do adaptador
- [ ] `Asherah-DB` provisionado e migrations aplicadas + versionadas em `database/migrations/`
- [ ] Constraints e índices verificados via SQL
- [ ] Code review aprovado
