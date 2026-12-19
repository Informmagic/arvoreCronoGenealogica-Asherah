# User Story: [US-015] Code-Splitting em frontend/vite.config.ts (Chunks < 500 kB)

**Epic:** EPIC-004 — Identidade Genealógica, Inteligência Cronológica & Build Otimizado (Onda 1)  
**GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)  
**GitHub US Issue:** [#21](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/21)  
**Prioridade:** Media  
**Story Points:** 2  
**Sprint:** Sprint 03  
**Status:** To Do  
**Behavior Change Esperado:** NO  

---

## Historia

**Como** Product Owner e usuário acessando a Asherah pela web  
**Eu quero** que o build de produção do Vite divida as bibliotecas de terceiros (`react`, `@supabase/supabase-js`, ícones) em chunks separados e abaixo de `500 kB`  
**Para que** o carregamento inicial seja mais rápido, o cache do navegador reaproveite dependências estáveis entre deploys e o CI execute com zero avisos de bundle  

### Contexto Adicional

Action Item direto da Retrospectiva da Sprint 02 (`docs/retrospectives/sprint_02_retro.md`). Após a adição do `@supabase/supabase-js` na Sprint 02, o chunk único atingiu `505,51 kB`, gerando aviso informativo no `vite build`.

**Requisitos rastreados:** `FR25`, `NFR15`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (`manualChunks` configurado):** `frontend/vite.config.ts` configura `build.rollupOptions.output.manualChunks` separando de forma estável `vendor-react` (`react`, `react-dom`), `vendor-supabase` (`@supabase/*`) e `vendor-icons` (`lucide-react`) do código da aplicação (`index`).
- [ ] **Criterio 2 (Zero avisos de chunk `> 500 kB`):** `npm --prefix frontend run build` conclui sem nenhum aviso `Some chunks are larger than 500 kB` e **sem** aumentar artificialmente `chunkSizeWarningLimit`.
- [ ] **Criterio 3 (Integridade funcional e CI):** O aplicativo carrega normalmente em `dev` e `preview` (incluindo login Supabase e fallback local) e toda a suíte `typecheck`, `vitest run` e `build` passa sem regressões.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Otimização interna de empacotamento Vite sem mudança de contrato ou comportamento observável de negócio.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Ajuste determinístico de configuração de build (`FR25`, `NFR15`).
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem alteração de API/schema.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/vite.config.ts` (e opcionalmente lazy loading de modais secundários em `frontend/src/App.tsx`).
- **Task Issues previstas:** N/A

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `frontend/vite.config.ts`.
- **Database changes:** Nenhum.

### Dependencias

- Nenhuma (pode ser executada a qualquer momento na Sprint 03 e validada novamente ao final da sprint após `US-011..US-014`).

### Consideracoes de Performance

- Evitar ciclos de importação entre chunks manuais (usar função `(id: string) => ...` testando `node_modules/` de forma determinística).

---

## Plano de Testes

### Testes Automatizados / Build

- [ ] Executar `npm --prefix frontend run build` e inspecionar tabela de chunks garantindo todos `< 500 kB` e zero warnings.
- [ ] Executar `npm --prefix frontend run typecheck` e `npm --prefix frontend run test`.

### Testes Manuais

- [ ] Abrir `http://localhost:8443/` (e `vite preview` se desejado) e confirmar ausência de erros de carregamento de módulo no console.

---

## Tasks (Breakdown)

- [ ] **[TASK-015.1]** Configurar `build.rollupOptions.output.manualChunks` em `frontend/vite.config.ts` compatível com Vite 8 / Rollup / Rolldown.
- [ ] **[TASK-015.2]** Validar output do `vite build` (zero avisos de chunk `> 500 kB`) e passagem completa de `typecheck` + `test`.

---

## Definition of Done Checklist

- [ ] `vite build` sem nenhum chunk `> 500 kB` nem alteração de `chunkSizeWarningLimit`
- [ ] `typecheck`, `vitest run` e CI verdes
- [ ] Aprovacao do Product Owner
