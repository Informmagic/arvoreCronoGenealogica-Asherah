# Sprint Retrospective - Sprint 03

**Data:** 2026-12-19  
**Sprint período:** 2026-12-19 (Fase 3 — Onda 1: Identidade Genealógica, Inteligência Cronológica & Build Otimizado)  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Facilitador:** Antigravity  

---

## 📊 Sprint Metrics

| Métrica | Planejado | Realizado | Delta |
|---------|-----------|-----------|-------|
| **Story Points** | 20 | 20 | 0 (100%) |
| **Stories completadas** | 5 (`US-011`..`US-015`) | 5 (`US-011`..`US-015`) | 0 (100%) |
| **Testes unitários (Vitest)** | 39 (S02) + novos S03 | 56 testes em 11 arquivos (100% passando) | +17 |
| **Alertas críticos `get_advisors` (Schema/RLS/RPC)** | 0 | 0 | 0 |
| **Avisos de chunk `> 500 kB` no `vite build`** | 0 | 0 (`index` 102,76 kB · `vendor-react` 217,83 kB · `vendor-supabase` 219,14 kB) | Resolvido |
| **Velocity (S01 → S02 → S03)** | 20 (ref: 21,5 média) | 20 | Estável (21,0 média · 63 pts acumulados) |

---

## 😊 What Went Well?

- ✅ **Descoberta de requisitos reais antes da Migration `003` (`FR33` / `BR24`):** O relato real trazido pelo Product Owner (filho de relação extraconjugal + filha natural de mãe solo na época da Lei do Ventre Livre) foi incorporado ao Contract v2 e à Migration `003` antes da primeira linha de SQL — evitando retrabalho futuro de banco e elevando drasticamente a fidelidade histórica da Asherah.
- ✅ **Lição da Sprint 02 aplicada com 100% de sucesso:** Revisar previamente nomes de colunas SQL evitou palavras reservadas; `apply_migration` da `003_genealogical_enrichment.sql` passou de primeira com prova SQL ao vivo (`MIGRATION_003_RLS_V1_V2_VERIFIED_OK`) e **0 alertas** de schema/RLS.
- ✅ **Testes automatizados pegaram bug de regra de negócio antes do usuário:** O teste `Família Nogueira = 0 alertas` no `consistencyChecker.test.ts` detectou imediatamente que o limite de `> 55` anos sem sexo biológico gerava falso positivo no pai Carlos Nogueira (58 anos ao nascimento de Mateus no 2º casamento); ajustado para `> 60` anos.
- ✅ **Code-splitting (`US-015`) resolveu completamente o Action Item da Sprint 02:** Build caiu de 1 chunk de `505,5 kB` com warning para 3 chunks limpos (`102,8 kB`, `217,8 kB`, `219,1 kB`) em `282ms` sem nenhum aviso, já com `VITE_BASE_PATH` pronto para GitHub Pages / Cloudflare Pages.
- ✅ **Zero novas dependências externas:** Todos os motores novos (`partialDate.ts`, `personNames.ts`, `chronologyStats.ts`, `consistencyChecker.ts`) foram entregues em TypeScript puro.

---

## 😞 What Didn't Go Well?

- ❌ **Exportação de dados do FamilySearch é naturalmente indireta:** O usuário tentou puxar dados reais do FamilySearch durante a sprint e esbarrou na ausência de botão nativo "Exportar GEDCOM" no site — exigindo uso de parceiro oficial gratuito (RootsMagic 12 Essentials) e importador GEDCOM (já planejado para a Onda 3 / Sprint 05).
- ❌ **Fast Refresh do Vite invalidou `TreePanels.tsx` por exportar constante não-componente (`eventIcon`):** Aviso leve em modo dev (não afeta produção nem build), boa oportunidade de limpeza estrutural na próxima refatoração de UI.

---

## 💡 What Can We Improve?

- 🔧 **Mover constantes/tipos auxiliares de `TreePanels.tsx` para módulo separado** para manter Fast Refresh 100% instantâneo durante o desenvolvimento da Sprint 04.
- 🔧 **Validar políticas RLS do Supabase Storage (`storage.objects`) com prova SQL dedicada na Sprint 04 (`US-016`)**, exatamente como fizemos nas tabelas `public.*`.
- 🔧 **Manter a toolbar compacta na Sprint 04 (`US-019`):** ao adicionar Busca, Filtros, Estatísticas, Parentesco e Marcos Históricos, agrupar ações secundárias em um menu/popover limpo para não inflar a altura da barra.

---

## 🎯 Action Items (SMART)

| Ação | Responsável | Prazo | Métrica de Sucesso | Status |
|------|-------------|-------|--------------------|--------|
| Refinar `US-016` a `US-019` (`EPIC-005` — Storage privado `tree-media` + Avatar/Galeria + Parentesco/Convivência + Busca/Filtros/Estatísticas/Marcos Históricos) | Product Owner + Agente | Abertura Sprint 04 | `sprint_planning_04.md` e issues publicadas no GitHub (`Milestone #4`) | [ ] |
| Provar isolamento RLS do bucket privado `tree-media` (`storage.objects` + `public.media_items`) via teste SQL + `get_advisors` | Agente | Sprint 04 (`US-016`) | 0 alertas críticos de segurança + prova `User A` vs `User B` em Storage | [ ] |
| Extrair constantes compartilhadas de `TreePanels.tsx` para evitar aviso de Fast Refresh em dev | Agente | Sprint 04 (`US-017`/`US-019`) | Zero avisos `Could not Fast Refresh` no log do Vite dev server | [ ] |

---

## 📈 Team Health Check

| Dimensão | Rating (1–5) | Comentários |
|---|---|---|
| **Colaboração** | 5 | Relatos reais de genealogia enriqueceram diretamente o modelo v2 (`FR33`/`BR24`) |
| **Qualidade Técnica** | 5 | 56/56 testes Vitest, 0 avisos de bundle, Contract v2 e prova SQL ao vivo |
| **Previsibilidade** | 5 | 20/20 pts entregues mantendo média de 21 pts/sprint |

---

## 🔄 Continuação para Sprint 04 (`EPIC-005` — Onda 2)

Seguir integralmente o plano original de 4 ondas:
- **Sprint 04 (`EPIC-005` — 20 pts):** `US-016` (Contract Storage + Migration `004` + compressão client-side), `US-017` (Avatar + Galeria de Memórias), `US-018` (Calculadora de Parentesco + Tempo de Convivência), `US-019` (Busca com salto/foco, filtros, estatísticas e Marcos Históricos na régua).
