# Task Breakdown: [US-010] Tela de Login/Cadastro obrigatória (Supabase Auth), onboarding de conta nova, migração `LocalStorage → Nuvem` e controles de conta

**Data:** 2026-12-18
**Estimativa total:** 5 Story Points
**Nivel ScrumAIDev:** 2
**Contract governado:** `docs/contracts/supabase_tree_repository.yaml`
**Behavior change:** YES
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub Parent US Issue:** [#14](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/14)
**GitHub Sprint Container:** [Sprint: Sprint 02](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/2)

## Tasks Tecnicas
- [x] **[TASK-001]** Criar `AuthScreen.tsx` (Entrar / Criar conta com e-mail e senha) e `CloudOnboardingModal.tsx` (onboarding de conta nova + confirmação explícita para migração `LocalStorage → Nuvem`).
- [x] **[TASK-002]** Integrar sessão Supabase Auth obrigatória em `App.tsx`, preservando 100% do cabeçalho compacto e `ROW = 39px` + fallback `LocalStorageRepository` quando `.env` estiver ausente.
- [x] **[TASK-003]** Liberar `!.env.example` em `frontend/.gitignore`, configurar `frontend/.env` local (ignorado pelo Git!) apontando para `Asherah-DB` e validar `typecheck` + `test` + `build` + servidor local `http://localhost:8443/`.
