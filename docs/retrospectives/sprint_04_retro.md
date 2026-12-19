# Sprint Retrospective - Sprint 04

**Data:** 2026-12-19  
**Sprint período:** 2026-12-19 (Fase 3 — Onda 2: Memória Visual Segura, Parentesco/Convivência, Busca/Filtros/Estatísticas & Marcos Históricos)  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Facilitador:** Antigravity  

---

## 📊 Sprint Metrics

| Métrica | Planejado | Realizado | Delta |
|---------|-----------|-----------|-------|
| **Story Points** | 20 | 20 | 0 (100%) |
| **Stories completadas** | 4 (`US-016`..`US-019`) | 4 (`US-016`..`US-019`) | 0 (100%) |
| **Testes unitários (Vitest)** | 56 (S03) + novos S04 | 68 testes em 15 arquivos (100% passando) | +12 |
| **Alertas críticos `get_advisors` (Schema/RLS/Storage)** | 0 | 0 | 0 |
| **Avisos de chunk `> 500 kB` no `vite build`** | 0 | 0 (`index` 138,28 kB · `vendor-react` 217,83 kB · `vendor-supabase` 219,14 kB) | 0 |
| **Velocity (S01 → S04)** | 20 (ref: 21,0 média) | 20 | Estável (20,75 média · 83 pts acumulados) |

---

## 😊 What Went Well?

- ✅ **Defesa em profundidade no Supabase Storage (`tree-media`) provada ao vivo:** Bucket `public = false`, 4 políticas RLS em `storage.objects`, FK composta `(tree_id, user_id)` e `CHECK` de posse do `storage_path` em `public.media_items` validados com `MIGRATION_004_STORAGE_MEDIA_RLS_VERIFIED_OK` e `0` alertas de schema/RLS.
- ✅ **Zero novas dependências externas:** Compressão de imagens via Canvas API, calculadora de parentesco BFS com meios-irmãos/afinidade/genitor único (`kinship.ts`), busca sem acentos, estatísticas (`familyStats.ts`) e 22 marcos históricos (`historicalEvents.ts`) entregues em TypeScript puro.
- ✅ **Action Item da Sprint 03 concluído:** Extração de `treePanelShared.ts` limpou o Fast Refresh do Vite dev server.
- ✅ **Insumo real para a Sprint 05:** O usuário concluiu a extração de **544 pessoas e 258 famílias** do FamilySearch via RootsMagic 12, trazendo critérios concretos de escala e edge cases reais para o importador GEDCOM da Sprint 05.

---

## 😞 What Didn't Go Well?

- ❌ **Pequeno ajuste de imports pós-extração de `TreePanels.tsx`:** `AuthScreen.tsx` e `CloudOnboardingModal.tsx` precisaram atualizar os imports de `button`/`primary` para `treePanelShared.ts` — detectado imediatamente pelo `tsc --noEmit` em menos de 1 segundo.

---

## 💡 What Can We Improve?

- 🔧 **Memorizar `makeLayout` (`useMemo`) na Sprint 05** para garantir rolagem fluida ao importar árvores reais de **500+ pessoas** (como o GEDCOM de 544 pessoas do FamilySearch).
- 🔧 **Tornar o importador GEDCOM (`US-021`) resiliente a registros reais incompletos** (pessoas sem `BIRT` estimadas com `birthPrecision: 'approx'`, `FAM` com apenas 1 genitor → `singleParentId`, casamentos sem data, múltiplos encodings/BOM e relatório transparente de avisos).

---

## 🎯 Action Items (SMART)

| Ação | Responsável | Prazo | Métrica de Sucesso | Status |
|------|-------------|-------|--------------------|--------|
| Memorizar `makeLayout` em `App.tsx` e testar performance com fixture sintética de 550 pessoas no Vitest | Agente | Sprint 05 (`US-021`) | `makeLayout` de 550 pessoas executando em `< 250ms` no Vitest | [ ] |
| Implementar importador GEDCOM defensivo com estimação de datas ausentes, 1 genitor (`singleParentId`) e prévia de avisos | Agente | Sprint 05 (`US-021`) | Importação real de `.ged` exportado pelo RootsMagic/FamilySearch sem perda de pessoas | [ ] |
| Entregar exportação visual SVG vetorial, PNG 2x e PDF para impressão mantendo 0 avisos de chunk `> 500 kB` | Agente | Sprint 05 (`US-022`) | SVG/PNG/PDF gerados no navegador com cores RYB e bordas espessas preservadas | [ ] |
