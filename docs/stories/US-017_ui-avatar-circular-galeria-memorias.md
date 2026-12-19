# User Story: [US-017] UI de Avatar Circular e Galeria de Memórias (Retratos e Certidões)

**Epic:** EPIC-005 — Memória Visual Segura (Supabase Storage), Busca, Parentesco & Contexto Histórico (Onda 2)  
**GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)  
**GitHub US Issue:** [#25](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/25)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 04  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar enriquecendo a história da minha família  
**Eu quero** adicionar foto de perfil (avatar) em cada pessoa e manter uma galeria de retratos antigos e certidões digitalizadas com data, legenda e visualização ampliada  
**Para que** a árvore crono-genealógica ganhe rosto, memória afetiva e comprovação visual das certidões  

### Contexto Adicional

Integra o `supabaseMediaService` entregue na `US-016` à coluna fixa de pessoas (`App.tsx`) e à ficha lateral (`PersonDrawer`), preservando `ROW = 39px` e cabeçalho compacto (`NFR17`). Também inclui o Action Item da Retrospectiva Sprint 03 de extrair constantes compartilhadas de `TreePanels.tsx` para eliminar o aviso de Fast Refresh em desenvolvimento.

**Requisitos rastreados:** `FR26`, `BR19`, `BR20`, `NFR14`, `NFR17`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Avatar na coluna esquerda e no drawer):** Quando a pessoa possui avatar salvo no `Asherah-DB`, sua foto circular (via URL assinada) substitui automaticamente as iniciais (`AN`, `HA`) na coluna esquerda da linha do tempo e aparece em destaque no topo do `PersonDrawer` com ações rápidas de enviar/trocar/remover foto.
- [ ] **Criterio 2 (Galeria de Memórias no `PersonDrawer`):** Nova seção `"Memórias & Fotos"` na ficha lateral exibe miniaturas com data e legenda, permite enviar novas imagens (até 10 por pessoa, comprimidas automaticamente com feedback de progresso), abrir visualizador ampliado (lightbox) com detalhes e excluir fotos com confirmação.
- [ ] **Criterio 3 (Modo local sem Supabase — `A12`):** Em execução sem `.env` Supabase, a seção de fotos exibe aviso claro e discreto informando que o armazenamento seguro de imagens requer login na nuvem, sem erros de console.
- [ ] **Criterio 4 (Ergonomia & Fast Refresh):** Cabeçalho compacto de 2 faixas e `ROW = 39px` permanecem intactos; constantes/tipos compartilhados (`eventIcon`, `initials`, `Editor`, etc.) extraídos de `TreePanels.tsx` para módulo auxiliar zerando o aviso `Could not Fast Refresh`.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Consome o boundary de upload/signed URLs governado em `supabase_tree_repository.yaml`.
- **US exige Spec governada?** Nao
- **US exige Contract governado?** Sim (`docs/contracts/supabase_tree_repository.yaml`)
- **Touch List preliminar:** `frontend/src/components/treePanelShared.ts`, `frontend/src/components/MediaGallerySection.tsx`, `frontend/src/components/TreePanels.tsx`, `frontend/src/App.tsx`.
