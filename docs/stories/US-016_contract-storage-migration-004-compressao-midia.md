# User Story: [US-016] Contract Storage/Media, Migration 004 (tree-media + media_items + RLS), Compressão e Serviço de Mídia

**Epic:** EPIC-005 — Memória Visual Segura (Supabase Storage), Busca, Parentesco & Contexto Histórico (Onda 2)  
**GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)  
**GitHub US Issue:** [#24](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/24)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 04  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar autenticado na Asherah  
**Eu quero** armazenar fotos de perfil e retratos/certidões em um bucket privado no `Asherah-DB` com isolamento estrito por usuário e compressão automática no navegador  
**Para que** minhas memórias familiares fiquem protegidas contra acesso indevido e nunca estourem a cota gratuita de 1 GB do Supabase Storage  

### Contexto Adicional

Funda o boundary seguro de mídia da **Onda 2 (Sprint 04)** seguindo rigorosamente `BR20`, `NFR13`, `NFR14` e `NFR16`: Contract v2.1 antes da migration `004_media_storage_rls.sql`, bucket privado `tree-media` (`public = false`), políticas RLS explícitas em `storage.objects` (`(storage.foldername(name))[1] = (select auth.uid())::text`), tabela `public.media_items` com FK composta `(tree_id, user_id)` e URLs assinadas curtas.

**Requisitos rastreados:** `FR26`, `BR20`, `NFR13`, `NFR14`, `NFR16`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Contract v2.1 Nível 2):** `docs/contracts/supabase_tree_repository.yaml` é atualizado para v2.1.0 documentando `MediaItemRecord`, bucket privado `tree-media`, limites de tamanho/MIME, operações de mídia e códigos de erro (`MEDIA_INVALID_TYPE`, `MEDIA_TOO_LARGE`, `MEDIA_QUOTA_EXCEEDED`).
- [ ] **Criterio 2 (Migration 004 no `Asherah-DB`):** `database/migrations/004_media_storage_rls.sql` cria o bucket privado `tree-media` (`public = false`, `file_size_limit = 524288`, `allowed_mime_types = ['image/jpeg', 'image/png', 'image/webp']`), 4 políticas RLS em `storage.objects` (`TO authenticated`, folder `auth.uid()`), tabela `public.media_items` (`kind IN ('avatar', 'gallery')`, índice único parcial para 1 avatar por pessoa, FK composta `(tree_id, user_id)`, índices de RLS/FK, RLS ativo, `anon` revogado).
- [ ] **Criterio 3 (Auditoria e Prova SQL):** `supabase_mcp.get_advisors(security)` retorna **0 alertas** de schema/RLS/Storage e prova SQL `BEGIN ... ROLLBACK` comprova isolamento `User A` vs `User B` em `public.media_items` e `storage.objects`.
- [ ] **Criterio 4 (Compressão client-side & `supabaseMediaService.ts`):** `frontend/src/utils/imageCompression.ts` valida MIME (rejeita `.svg`/`.exe`/não-imagem), redimensiona/comprime via Canvas API (`avatar <= 150 KB / 512px`, `gallery <= 500 KB / 1200px`); `frontend/src/services/supabaseMediaService.ts` implementa `listTreeMedia`, `uploadAvatar`, `uploadGalleryPhoto` (respeitando limite de 10 fotos/pessoa), `deleteMediaItem` e geração de URLs assinadas (`createSignedUrl`) com tratamento padronizado de erros.
- [ ] **Criterio 5 (Cobertura Vitest):** `imageCompression.test.ts` e `supabaseMediaService.test.ts` cobrem validação MIME/tamanho, caminho `${userId}/${treeId}/${mediaId}.${ext}`, limite de 10 fotos, substituição de avatar e remoção no Storage + DB.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Novo boundary crítico de segurança envolvendo Supabase Storage (`storage.objects`) e tabela `public.media_items`.
- **US exige Spec governada?** Nao
- **US exige Contract governado?** Sim (`docs/contracts/supabase_tree_repository.yaml`)
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **Touch List preliminar:** `docs/contracts/supabase_tree_repository.yaml`, `database/migrations/004_media_storage_rls.sql`, `frontend/src/utils/imageCompression.ts`, `frontend/src/utils/imageCompression.test.ts`, `frontend/src/services/supabaseMediaService.ts`, `frontend/src/services/supabaseMediaService.test.ts`.
