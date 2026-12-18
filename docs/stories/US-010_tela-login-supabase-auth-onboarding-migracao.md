# User Story: [US-010] Tela de Login/Cadastro obrigatória (Supabase Auth), onboarding de conta nova, migração `LocalStorage → Nuvem` e controles de conta

**Epic:** EPIC-003 — Persistência em Nuvem (Supabase Auth + Postgres/RLS) e CI Automatizado
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)
**GitHub US Issue:** [#14](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/14)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 02
**Status:** Review
**Behavior Change Esperado:** YES

---

## Historia

**Como** mantenedor familiar acessando o aplicativo
**Eu quero** fazer login ou criar conta com e-mail e senha antes de ver minha árvore, escolher no primeiro acesso entre iniciar com a família-exemplo ou migrar meus dados salvos no navegador e gerenciar minha sessão sem perder área útil do canvas
**Para que** meus dados fiquem protegidos e sincronizados entre dispositivos mantendo a experiência limpa da Sprint 01.

### Contexto Adicional

Atende às decisões explícitas do Product Owner na Sprint 02 (Opção B — Login obrigatório quando o Supabase estiver configurado + preservação rigorosa do cabeçalho compacto e `ROW = 39px` aprovados na Sprint 01).

**Rastreabilidade de Requirements:** `FR15`, `FR17`, `FR18`, `FR19`, `BR14`, `BR15`, `NFR10`.

### Paridade com Figma / Layout Sprint 01
- **Preservação obrigatória (`NFR10`):** Após autenticado, o layout principal mantém exatamente as 2 faixas compactas do cabeçalho, a altura de linha `ROW = 39px` e o rodapé único — controles de conta (`Sincronizado na nuvem · <email>`, `Importar do navegador`, `Sair`) integram-se discretamente ao rodapé/cabeçalho sem acrescentar nenhuma faixa extra sobre a árvore.
- **Tela de Login:** Segue exatamente a paleta editorial (`#F8FAFC`, `#14634e`, `Fraunces` + `DM Sans`, bordas `#dce7e3`, acessibilidade `focus-visible`) do aplicativo.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Criterio 1 (Login obrigatório — FR15):** Com `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` configuradas e sem sessão ativa, exibe `AuthScreen` (Entrar / Criar conta com e-mail e senha ≥ 6 caracteres), bloqueando acesso à árvore até login bem-sucedido e exibindo feedback claro em `pt-BR` para credenciais inválidas ou confirmação de e-mail pendente.
- [x] **Criterio 2 (Onboarding de conta nova e migração segura — FR17, BR14):** Quando a árvore padrão do usuário estiver vazia na nuvem, exibe modal/painel de boas-vindas oferecendo: (a) **Carregar família-exemplo (3 gerações)**, (b) **Migrar dados salvos neste navegador** (visível quando houver dados no `LocalStorage`), ou (c) **Começar árvore em branco** — nunca sobrescrevendo silenciosamente uma árvore já populada na nuvem.
- [x] **Criterio 3 (Controles discretos de conta e Logout — FR18, NFR10):** Após autenticado, exibe no rodapé compacto `"Sincronizado na nuvem · <email>"`, botão `"Sair"` (que encerra a sessão e limpa estado em memória retornando ao Login) e ação opcional `"Importar do navegador"` (com confirmação explícita quando houver dados na nuvem), sem perder altura útil do canvas (`ROW = 39px`).
- [x] **Criterio 4 (Sessão expirada e fallback — FR19):** Sessão expirada (`onAuthStateChange` / erro `AUTH_REQUIRED`) redireciona com mensagem clara para `AuthScreen`; sem `.env` Supabase configurado, abre diretamente em `LocalStorageRepository` com aviso discreto no rodapé.
- [x] **Criterio 5 (Qualidade e testes):** `tsc --noEmit`, `vitest run` (todos os testes verdes) e `vite build` passando sem erros nem warnings.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 2
- **Justificativa do nivel:** Integra UI de autenticação e migração sobre o boundary governado em `docs/contracts/supabase_tree_repository.yaml`.
- **US exige Spec governada?** Nao
- **Spec prevista:** N/A
- **US exige Contract governado?** Sim
- **Contract previsto:** `docs/contracts/supabase_tree_repository.yaml`
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **BDD previsto:** N/A
- **Touch List preliminar:** `frontend/src/components/AuthScreen.tsx`, `frontend/src/components/OnboardingModal.tsx`, `frontend/src/App.tsx`, `frontend/src/services/treeRepository.ts`

---

## Notas Tecnicas

### Arquitetura

- **Componentes novos:** `AuthScreen.tsx` (Entrar / Criar conta), modal leve de onboarding/migração (reutilizando o estilo `<dialog>` de `TreePanels.tsx`)
- **Dependencias:** `US-009` concluída

---

## Plano de Testes

### Testes Unitarios & Manuais

- [ ] Testes Vitest de detecção de dados locais elegíveis para migração e gerenciamento de estado de repositório.
- [ ] Teste manual no navegador (`http://localhost:8443/` com `frontend/.env` local apontando para `Asherah-DB`): criar conta / entrar, carregar família-exemplo ou migrar do `LocalStorage`, adicionar pessoa, recarregar página confirmando persistência na nuvem e testar `Sair`.

---

## Definition of Done Checklist

- [ ] Tela de Login/Cadastro obrigatória funcionando com `Asherah-DB`
- [ ] Onboarding e migração `LocalStorage → Nuvem` validados sem sobrescrita silenciosa
- [ ] Área útil da árvore (`ROW = 39px`) 100% preservada após login
- [ ] `typecheck`, `vitest run` e `vite build` passando
- [ ] Code review aprovado
