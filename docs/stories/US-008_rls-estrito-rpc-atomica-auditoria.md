# User Story: [US-008] Políticas RLS estritas, RPC transacional `replace_user_tree` (`SECURITY INVOKER`) e auditoria `get_advisors`

**Epic:** EPIC-003 — Persistência em Nuvem (Supabase Auth + Postgres/RLS) e CI Automatizado
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub US Issue:** [#12](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/12)
**Prioridade:** Alta
**Story Points:** 3
**Sprint:** Sprint 02
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** mantenedor familiar preocupado com privacidade
**Eu quero** que todas as tabelas no Supabase tenham RLS estrito por conta autenticada e que a importação JSON ocorra em uma única transação SQL `SECURITY INVOKER` auditada pelo Supabase Advisors
**Para que** nenhum outro usuário consiga ler ou alterar minha árvore familiar e nenhuma importação deixe o banco em estado parcial.

### Contexto Adicional

Implementa a camada de segurança e atomicidade no banco `Asherah-DB` seguindo integralmente o Security Checklist Supabase e `supabase-postgres-best-practices` (`(select auth.uid())`, `TO authenticated`, `USING` + `WITH CHECK`, sem `SECURITY DEFINER` desnecessário).

**Rastreabilidade de Requirements:** `BR10`, `BR12`, `NFR07`, `NFR08`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Criterio 1 (RLS completo — BR10):** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` aplicado em `public.trees`, `public.people` e `public.marriages`, com políticas explícitas separadas para `SELECT`, `INSERT`, `UPDATE` e `DELETE` usando `TO authenticated` (nunca `auth.role()`), `(select auth.uid()) = user_id` em `USING` **e** `WITH CHECK`, e garantia de que `tree_id` pertence ao mesmo `user_id`.
- [x] **Criterio 2 (RPC atômica — BR12):** Função `public.replace_user_tree(p_tree_id uuid, p_people jsonb, p_marriages jsonb)` versionada em `database/migrations/`, declarada `SECURITY INVOKER` com `SET search_path = ''`, validando posse da árvore e substituindo `people` e `marriages` em transação única (com rollback automático em qualquer falha).
- [x] **Criterio 3 (Prova de isolamento anti-BOLA/IDOR — BR10):** Teste SQL em `Asherah-DB` simulando `User A` vs `User B` (`SET LOCAL role authenticated` + `request.jwt.claims`) comprova que `User B` vê `0` linhas de `User A` e tem `INSERT`/`UPDATE`/`DELETE` na árvore de `User A` bloqueados.
- [x] **Criterio 4 (Auditoria Supabase — NFR08):** Execução de `supabase_mcp.get_advisors` (`security` e `performance`) retorna **zero alertas críticos ou avisos de segurança não resolvidos** nas tabelas da aplicação.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Regras de segurança de boundary (RLS + RPC transacional) documentadas no Contract.
- **US exige Spec governada?** Nao
- **Spec prevista:** N/A
- **US exige Contract governado?** Sim
- **Contract previsto:** `docs/contracts/supabase_tree_repository.yaml`
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **BDD previsto:** N/A
- **Touch List preliminar:** `database/migrations/**`, `docs/contracts/supabase_tree_repository.yaml`

---

## Notas Tecnicas

### Arquitetura

- **Migrations:** `database/migrations/002_rls_and_rpc.sql`
- **Dependencias:** `US-007` concluída
- **Segurança:** Revogar acesso `anon` nas tabelas e na RPC `replace_user_tree` (concedendo `GRANT` apenas a `authenticated`).

---

## Plano de Testes

### Testes de Segurança e Transação (SQL em Asherah-DB)

- [ ] `User A` cria árvore padrão, insere pessoas/casamentos e executa `replace_user_tree` com sucesso.
- [ ] `User B` consulta `trees`/`people`/`marriages` → retorna 0 linhas; tenta inserir/atualizar usando `tree_id` de `User A` → bloqueado por RLS.
- [ ] `replace_user_tree` com registro inválido (ex.: `death < birth`) falha e mantém integralmente os registros anteriores (rollback atômico).
- [ ] `get_advisors(type: 'security')` e `get_advisors(type: 'performance')` limpos.

---

## Definition of Done Checklist

- [ ] RLS aplicado e testado com 2 usuários simulados
- [ ] RPC `replace_user_tree` (`SECURITY INVOKER`) testada (sucesso + rollback)
- [ ] `get_advisors` sem alertas críticos
- [ ] Migration versionada em `database/migrations/`
- [ ] Code review aprovado
