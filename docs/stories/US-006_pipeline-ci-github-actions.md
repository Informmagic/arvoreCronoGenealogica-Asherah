# User Story: [US-006] Pipeline CI automatizado no GitHub Actions para `frontend/`

**Epic:** EPIC-003 — Persistência em Nuvem (Supabase Auth + Postgres/RLS) e CI Automatizado
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub US Issue:** [#10](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/10)
**Prioridade:** Alta
**Story Points:** 2
**Sprint:** Sprint 02
**Status:** Review
**Behavior Change Esperado:** NO

---

## Historia

**Como** mantenedor do repositório
**Eu quero** que todo Pull Request e push em `main` execute automaticamente `npm ci`, `typecheck`, `vitest run` e `vite build` em `frontend/` via GitHub Actions
**Para que** regressões de tipagem, testes ou build sejam bloqueadas automaticamente antes do merge.

### Contexto Adicional

Action Item #1 da [Retrospectiva da Sprint 01](../retrospectives/sprint_01_retro.md). Primeiro vertical slice da Sprint 02 — independente de credenciais Supabase.

**Rastreabilidade de Requirements:** `FR12`, `NFR12`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Criterio 1:** Arquivo `.github/workflows/frontend-ci.yml` criado e disparado em `pull_request` e `push` na branch `main`.
- [x] **Criterio 2:** Executa em `frontend/` os comandos `npm ci`, `npm run typecheck`, `npm run test` e `npm run build` com cache de dependências npm.
- [x] **Criterio 3:** Executa com sucesso sem depender de segredos ou variáveis `.env` do Supabase (`NFR12`).
- [x] **Criterio 4:** Permissões mínimas (`permissions: contents: read`) configuradas no workflow.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Automação de CI de qualidade local do frontend sem alteração de boundary de API.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Escopo operacional de CI já fechado em `FR12` e `NFR12`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem alteração de boundary de dados/API.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `.github/workflows/frontend-ci.yml`, `docs/context.md`
- **Task Issues previstas:** N/A

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `.github/workflows/frontend-ci.yml`
- **APIs necessarias:** Nenhuma
- **Database changes:** N/A
- **Dependencias:** Nenhuma

---

## Plano de Testes

### Testes Manuais / CI

- [ ] Validar sintaxe YAML do workflow e confirmar execução verde no GitHub Actions ao abrir PR da Sprint 02.

---

## Definition of Done Checklist

- [ ] Workflow criado e validado
- [ ] Decisões de Spec/Contract/Nível registradas
- [ ] `docs/context.md` atualizado com referência ao CI
- [ ] Code review aprovado
