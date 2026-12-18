# Sprint Retrospective - Sprint 01

**Data:** 2026-12-18  
**Sprint período:** 2026-12-18 - 2026-12-18 (MVP contínuo)  
**Participantes:** Usuário (Product Owner / Informmagic) + Antigravity (ScrumAIDev Agent)  
**Facilitador:** Antigravity  

---

## 📊 Sprint Metrics

| Métrica | Planejado | Realizado | Delta |
|---------|-----------|-----------|-------|
| **Story Points** | 23 | 23 | 0 (100%) |
| **Stories completadas** | 5 (`US-001`..`US-005`) | 5 (`US-001`..`US-005`) | 0 (100%) |
| **Testes unitários (Vitest)** | Cobertura das regras críticas | 31 testes em 5 arquivos (100% passando) | +31 |
| **Bugs / Regressões em produção** | - | 0 | - |
| **Build / Typecheck failures finais** | 0 | 0 | 0 |
| **Velocity** | 23 | 23 | Baseline |

---

## 😊 What Went Well?

- ✅ **Fluxo ScrumAIDev completo com gates humanos claros:** `/scrumaidev-scope-idea` → `/scrumaidev-init-project` → Discovery (`PROBLEM_READY`) → Requirements (`REQUIREMENTS_READY`) → Backlog (5 US INVEST) → Sprint Planning → `/scrumaidev-publish-github-planning` (Nível 1 com sub-issues `Epic → US` e Milestone) → `/scrumaidev-feature-development` → revisão visual ao vivo → Code Review.
- ✅ **Estratégia `copia_integral_frontend` (Regra 12):** Adotar integralmente o protótipo funcional de `examples/figma/arvoreCronoGenealogica.zip` eliminou retrabalho de UI e permitiu concentrar energia nas regras críticas de negócio (`BR08` distinção de cores em cruzamentos, `FR08` foco geracional com avós/netos sem genros/noras, validações e 31 testes Vitest).
- ✅ **Ciclo rápido de feedback visual:** O servidor Vite local em `http://localhost:8443/` com HMR permitiu ao Product Owner avaliar capturas reais e iterar rapidamente no cabeçalho compacto (Opção A + `ROW = 39px` + distribuição horizontal), mais que dobrando o número de pessoas visíveis simultaneamente (de ~5 para ~12 linhas nas 3 gerações).
- ✅ **Qualidade verificada automaticamente:** `tsc --noEmit`, `vitest run` (31/31 em ~250ms) e `vite build` (0 erros e 0 warnings após cleanup do `vite.config.ts`) passaram em todas as entregas.

---

## 😞 What Didn't Go Well?

- ❌ **Inspeção automatizada via Chrome DevTools bloqueada localmente:** O subagente de browser não conseguiu anexar ao Chrome por ausência de depuração remota (`DevToolsActivePort`), exigindo inspeção manual pelo usuário com capturas de tela.
- ❌ **Primeiro layout do Figma desperdiçava altura vertical em zoom 120%:** O cabeçalho original + Hero + 3 cards ocupavam ~465 px verticais, o que exigiu um ciclo extra de compactação (Opção A + `ROW = 39px`) após a entrega inicial.
- ❌ **Histórico Git local inicializado sem pull prévio de `origin/main`:** Como o repositório remoto no GitHub já tinha um commit inicial (`README.md`), foi necessário mesclar `origin/main --allow-unrelated-histories` antes de abrir o PR consolidado.
- ❌ **Pequenos atritos de shell Windows PowerShell 5.1:** Piping UTF-8 no `gh api --input -` e `Copy-Item` sobre diretórios já criados exigiram ajustes pontuais durante automação.

---

## 💡 What Can We Improve?

- 🔧 **Clonar ou fazer `git fetch origin` antes do primeiro commit local:** Garante ancestral comum com `origin/main` desde o dia 1 em novos projetos.
- 🔧 **Validar densidade vertical de dashboards/canvas logo no Discovery/Requirements:** Incluir meta explícita de altura máxima de cabeçalho/viewport desktop (inclusive em zoom 120%) para telas densas como linhas do tempo.
- 🔧 **Criar workflow de CI (GitHub Actions) na Sprint 02:** Executar `typecheck`, `vitest run` e `vite build` automaticamente em todo PR (evoluindo para Nível ScrumAIDev 2/3 se entrar backend/nuvem).
- 🔧 **Adicionar testes de componente React (`@testing-library/react` + `jsdom`) quando evoluir interações complexas:** Complementar os 31 testes de lógica pura com testes de fluxo de modais/drawer.

---

## 🎯 Action Items (SMART)

| Ação | Responsável | Prazo | Métrica de Sucesso | Status |
|------|-------------|-------|--------------------|--------|
| Adicionar workflow `.github/workflows/frontend-ci.yml` rodando `typecheck`, `test` e `build` em PRs | Time / Agente | Sprint 02 | 100% dos PRs validados automaticamente no GitHub Actions | [ ] |
| Planejar adaptador em nuvem (`SupabaseTreeRepository` ou PostgreSQL API) sobre a interface `TreeRepository` + migrations em `database/` | Product Owner + Agente | Sprint 02 | Discovery/Requirements e Contract (`Nivel 2`) aprovados antes de codar | [ ] |
| Publicar Task Issues detalhadas (ou evoluir para GitHub Project Nível 2) caso a Sprint 02 envolva backend + frontend em paralelo | Time / Agente | Início Sprint 02 | Hierarquia `Epic → US → Task` sincronizada antes do primeiro PR da Sprint 02 | [ ] |

---

## 🤖 IA-Assisted Development Insights

### What worked well with IA?
- Auditoria precisa do ZIP Figma Make identificando colisões cromáticas reais (`Antônio+Helena` vs `João+Rosa`) e modelando a regra `BR08` de forma determinística e testável.
- Separação limpa de branches temáticas (`chore/01-...`, `feat/US-001..US-005`, `refactor/01-...`) com commits semânticos e rastreabilidade completa de `FR/BR/NFR → US → Testes`.
- Estudo quantificado de espaço vertical (Opções A/B/C) facilitando decisão imediata do Product Owner sob a Regra 12.

### Where IA could be improved?
- Verificar `git ls-remote origin` logo no `git init` para evitar merge posterior com `--allow-unrelated-histories`.
- Em scripts Windows PowerShell 5.1 com `gh api`, sempre serializar payload JSON em arquivo UTF-8 sem BOM (`--input <file>`) desde a primeira tentativa.

### New IA techniques to try?
- Habilitar depuração remota no Chrome (se desejado pelo usuário) para permitir validação visual automatizada ponta a ponta pelo subagente de browser após cada ajuste de UI.

---

## 📈 Team Health Check

**Escala: 1 (😞) a 5 (😊)**

| Dimensão | Rating | Comentários |
|----------|--------|-------------|
| **Colaboração** | 5 | Decisões rápidas e objetivas em todos os gates (C0, G0, G1, Backlog, Regra 12) |
| **Autonomia** | 5 | Execução fluida das 5 stories com validação contínua |
| **Clareza de requisitos** | 5 | Especificação em 7 blocos + decisões claras de `BR08`, `FR08` e layout |
| **Ferramentas/Infraestrutura** | 4 | Vite 8 + Vitest 5 ultrarrápidos (~250ms); pequeno atrito apenas na conexão remota do Chrome |
| **Sustentabilidade do ritmo** | 5 | Entregas incrementais pequenas, limpas e testadas |

---

## 🎓 Learnings & Knowledge Share

- **Técnicas aplicadas:** Roda de pigmentos RYB em HSL, detecção geométrica de interseção de conectores ortogonais SVG com separação cromática perceptual (`BR08`), injeção de `Storage` para testes determinísticos de `LocalStorageRepository`.
- **Documentação criada:** Discovery, Requirements, Product Backlog, 5 User Stories, 5 Task Breakdowns, Sprint 01 Planning, `docs/context.md`, `README.md` e esta Retrospectiva.

---

## 🔄 Continuação para Próxima Sprint

### Keep Doing
- Manter gates curtos e editáveis (Review & Adjust) antes de codar.
- Escrever testes Vitest para cada regra de negócio crítica antes de fechar a story.
- Validar visualmente no navegador real com capturas sempre que houver mudança de densidade/layout.

### Stop Doing
- Inicializar Git local sem verificar se `origin/main` já possui commit inicial.

### Start Doing
- Rodar CI automático (`typecheck` + `test` + `build`) no GitHub Actions em todo Pull Request.
- Avaliar migração da persistência (`TreeRepository`) para nuvem (Supabase/PostgreSQL) na Sprint 02.
