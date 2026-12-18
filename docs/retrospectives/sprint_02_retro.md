# Sprint Retrospective - Sprint 02

**Data:** 2026-12-18  
**Sprint período:** 2026-12-18 - 2026-12-18 (Fase 2 — Nuvem Segura & CI)  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Facilitador:** Antigravity  

---

## 📊 Sprint Metrics

| Métrica | Planejado | Realizado | Delta |
|---------|-----------|-----------|-------|
| **Story Points** | 20 | 20 | 0 (100%) |
| **Stories completadas** | 5 (`US-006`..`US-010`) | 5 (`US-006`..`US-010`) | 0 (100%) |
| **Testes unitários (Vitest)** | 31 (S01) + novos S02 | 39 testes em 7 arquivos (100% passando) | +8 |
| **Alertas críticos `get_advisors` (Security)** | 0 | 0 (`lints: []`) | 0 |
| **Build / Typecheck failures finais** | 0 | 0 | 0 |
| **Velocity (S01 → S02)** | 20 (ref: 23 S01) | 20 | Estável (21.5 média) |

---

## 😊 What Went Well?

- ✅ **Arquitetura desacoplada da Sprint 01 pagou dividendos imediatos:** A interface `TreeRepository` criada na Sprint 01 permitiu plugar `SupabaseTreeRepository` sem reescrever a lógica visual da linha do tempo, do motor RYB nem dos modais CRUD.
- ✅ **Governança `HEAVY PROCESS` + Contract-First Nível 2 funcionou com leveza:** Formalizar [supabase_tree_repository.yaml](../contracts/supabase_tree_repository.yaml) antes do código alinhou exatamente o schema SQL (`trees`, `people`, `marriages`), os códigos de erro (`AUTH_REQUIRED`, `TREE_ACCESS_DENIED`, etc.) e os testes Vitest.
- ✅ **Defesa em profundidade comprovada no banco real (`Asherah-DB`):** FK composta `(tree_id, user_id)` + RLS `TO authenticated` com `(select auth.uid()) = user_id` em `USING`/`WITH CHECK` + RPC `replace_user_tree` em `SECURITY INVOKER` + teste SQL real `User A` vs `User B` (`RLS_AND_RPC_VERIFIED_OK`) + **0 alertas** no `get_advisors(security)`.
- ✅ **Zero regressão na ergonomia da árvore:** A tela de login obrigatória e os controles discretos no rodapé preservaram 100% do cabeçalho compacto e `ROW = 39px` aprovados na Sprint 01; validação ao vivo pelo Product Owner em `http://localhost:8443/` passou de primeira sem necessidade de ajustes.
- ✅ **Action Items da Sprint 01 100% concluídos:** GitHub Actions CI criado (`.github/workflows/frontend-ci.yml`), `Asherah-DB` provisionado e histórico Git iniciado limpo sobre `main`.

---

## 😞 What Didn't Go Well?

- ❌ **Palavra reservada `lateral` no PostgreSQL:** A primeira tentativa de `apply_migration` falhou porque `lateral` é palavra reservada em SQL; resolvido imediatamente renomeando a coluna para `is_lateral` no Contract e na migration `001_initial_schema.sql`.
- ❌ **`frontend/.gitignore` original do Figma Make ignorava `.env.example`:** A regra `.env*` sem exceção `!.env.example` impediu o staging inicial do arquivo de exemplo; corrigido rapidamente adicionando `!.env.example` (mantendo `.env` 100% ignorado).
- ❌ **Chunk JS único acima de 500 kB após entrada do `@supabase/supabase-js`:** O build gerou um aviso informativo de chunk size (`505.5 kB` minificado / `146 kB` gzip) — não bloqueante, mas boa oportunidade de code-splitting na Sprint 03.

---

## 💡 What Can We Improve?

- 🔧 **Code-splitting no build Vite (`manualChunks` / lazy import):** Separar o SDK `@supabase/supabase-js` e os modais/auth em chunks dedicados para manter todos os chunks abaixo de 500 kB e acelerar o carregamento inicial.
- 🔧 **Evoluir para múltiplas árvores na UI (aproveitando `public.trees`):** A tabela `trees` já existe e está protegida por RLS; adicionar seletor/criação/renomeação de árvores no cabeçalho na Sprint 03 entregará alto valor com baixo esforço.
- 🔧 **Deploy de produção (ex.: Vercel / Cloudflare Pages / GitHub Pages):** Com `Asherah-DB` e Auth prontos na nuvem, publicar uma URL de produção HTTPS permite usar o aplicativo de qualquer computador/dispositivo fora de `localhost`.

---

## 🎯 Action Items (SMART)

| Ação | Responsável | Prazo | Métrica de Sucesso | Status |
|------|-------------|-------|--------------------|--------|
| Configurar code-splitting em `frontend/vite.config.ts` (chunk dedicado para `@supabase/supabase-js` e React) | Time / Agente | Sprint 03 | `vite build` com zero avisos de chunk > 500 kB | [ ] |
| Implementar seletor/renomeação de múltiplas árvores sobre `public.trees` ou exportação visual PNG/SVG/PDF (conforme priorização do PO) | Product Owner + Agente | Sprint 03 | Stories `US-011+` refinadas e aprovadas no Sprint 03 Planning | [ ] |
| Configurar deploy contínuo HTTPS do `frontend/` (com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` nas env vars do host) | Product Owner + Agente | Sprint 03 | App acessível em URL pública HTTPS com login e RLS validados | [ ] |

---

## 🤖 IA-Assisted Development Insights

### What worked well with IA?
- Leitura prévia das skills `supabase` e `supabase-postgres-best-practices` evitou armadilhas clássicas (evitou `SECURITY DEFINER`, aplicou `(select auth.uid())`, usou chave `publishable` pinada e rodou `get_advisors` automaticamente).
- Execução do teste SQL transacional (`BEGIN ... ROLLBACK`) diretamente em `Asherah-DB` forneceu prova real de isolamento BOLA/IDOR e rollback atômico sem deixar lixo no banco.

### Where IA could be improved?
- Revisar palavras reservadas do PostgreSQL (`lateral`, `user`, `order`, `group`) já durante o desenho do Contract YAML antes de chamar `apply_migration`.
- Verificar `frontend/.gitignore` antes de criar `.env.example` dentro de subpastas herdadas de templates externos.

### New IA techniques to try?
- Usar `supabase_mcp.generate_typescript_types` na Sprint 03 para manter os tipos de tabelas sincronizados automaticamente com o schema do `Asherah-DB`.

---

## 📈 Team Health Check

**Escala: 1 (😞) a 5 (😊)**

| Dimensão | Rating | Comentários |
|----------|--------|-------------|
| **Colaboração** | 5 | Gates rápidos e claros no `HEAVY PROCESS` |
| **Autonomia** | 5 | Provisionamento, migrations, RLS, adaptador e UI concluídos em fluxo contínuo |
| **Clareza de requisitos** | 5 | Decisões objetivas (Opção B login obrigatório + tabela `trees`) |
| **Ferramentas/Infraestrutura** | 5 | Supabase MCP + GitHub CLI + Vitest 5 + Vite 8 operando com alta fluidez |
| **Sustentabilidade do ritmo** | 5 | 20 pts planejados, 20 pts entregues, zero retrabalho pós-teste do usuário |

---

## 🎓 Learnings & Knowledge Share

- **Técnicas aplicadas:** FK composta `(tree_id, user_id)` como defesa em profundidade ao RLS; `DEFERRABLE INITIALLY DEFERRED` para FK circular em cargas transacionais; RPC `SECURITY INVOKER` com `SET search_path = ''`; injeção estrutural do cliente Supabase para testes Vitest sem rede.
- **Artefatos produzidos:** `docs/contracts/supabase_tree_repository.yaml`, `database/migrations/001_initial_schema.sql`, `002_rls_and_rpc.sql`, `.github/workflows/frontend-ci.yml`, `AuthScreen.tsx`, `CloudOnboardingModal.tsx`, `supabaseTreeRepository.ts`, `supabaseErrors.ts` e +8 testes Vitest.

---

## 🔄 Continuação para Próxima Sprint

### Keep Doing
- Testar isolamento RLS diretamente no banco via transação `ROLLBACK` + `get_advisors` em toda mudança de schema.
- Manter Contract YAML atualizado antes de alterar boundaries de dados.
- Validar localmente com o usuário antes do encerramento oficial da sprint.

### Stop Doing
- Nomear colunas SQL com palavras reservadas do PostgreSQL (`lateral`).

### Start Doing
- Monitorar tamanho de chunks no `vite build` e aplicar code-splitting.
- Preparar publicação em ambiente de produção HTTPS na Sprint 03.
