# Product Backlog

**Produto:** Árvore Crono-Genealógica - Asherah  
**Product Owner:** Usuário (Informmagic)  
**Ultima atualizacao:** 2026-12-19 (Sprint 03 concluída; Sprint 04 / EPIC-005 refinada e planejada)  

---

## Visao do Produto

> Aplicativo web interativo desktop-first em português do Brasil (`DD/MM/AAAA`) que combina árvore genealógica horizontal com linha do tempo proporcional (estilo Gantt genealógico), adotando integralmente o protótipo Figma Make (`copia_integral_frontend`), com mistura subtrativa de cores RYB, diferenciação cromática em cruzamentos de linhagens, marcos estritamente nucleares, modo foco geracional e persistência desacoplada pronta para nuvem.

**Documentos de origem:**
- Sprint 01: `docs/discovery/arvore-crono-genealogica-asherah.md` (`PROBLEM_READY`) · `docs/requirements/arvore-crono-genealogica-asherah.md` (`REQUIREMENTS_READY`)
- Sprint 02: `docs/discovery/sprint-02-supabase-cloud.md` (`PROBLEM_READY`) · `docs/requirements/sprint-02-supabase-cloud.md` (`REQUIREMENTS_READY`)
- Fase 3+ (Sprints 03–06): `docs/discovery/fase-3-evolucao-genealogica.md` (`PROBLEM_READY`) · `docs/requirements/fase-3-evolucao-genealogica.md` (`REQUIREMENTS_READY`)
- Fonte primária de UI: `examples/figma/arvoreCronoGenealogica.zip` (`copia_integral_frontend`)

Use `Spec`, `Contract` e `BDD` para rastrear os artefatos tecnicos quando a User Story exigir governanca adicional. Quando nao se aplicar, use `-`.

---

## Backlog Items

### Alta Prioridade

#### [EPIC-001] Base Crono-Genealógica, Motor Cromático e Visualização

**Objetivo:** Entregar o aplicativo navegável em `frontend/` a partir do ZIP do Figma Make com régua cronológica sticky, massa inicial de 3 gerações, motor subtrativo RYB completo, conectores SVG com distinção cromática em cruzamentos, sogros recolhíveis e modo foco geracional (com avós/netos e genros/noras atenuados).  
**Valor de negocio:** Alto  
**Estimativa:** 15 pontos  
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| [US-001](stories/US-001_adocao-frontend-figma-regua-navegacao.md) | [#3](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/3) | Adoção integral do frontend Figma Make, régua sticky, navegação e massa inicial de 3 gerações | 5 | Done | Sprint 01 | FR01, FR02, FR03, FR11, NFR01, NFR02, NFR04, NFR05 | - | - | - |
| [US-002](stories/US-002_motor-cores-ryb-segmentacao-contraste.md) | [#4](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/4) | Motor de mistura subtrativa RYB, segmentação conjugal e contraste automático | 5 | Done | Sprint 01 | FR04, BR01, BR02, BR03, BR04, BR07, NFR03 | - | - | - |
| [US-003](stories/US-003_conectores-svg-cruzamentos-sogros-foco.md) | [#5](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/5) | Conectores SVG por união, distinção cromática em cruzamentos, sogros recolhíveis e modo foco | 5 | Done | Sprint 01 | FR07, FR08, BR05, BR08, NFR03 | - | - | - |

---

#### [EPIC-002] Marcos Nucleares, Interatividade, CRUD e Persistência Desacoplada

**Objetivo:** Garantir a restrição estrita de marcos nucleares nas barras, o painel lateral (drawer), todos os modais CRUD em tempo real com validações, Importar/Exportar JSON e a camada assíncrona `TreeRepository` coberta por testes unitários em Vitest.  
**Valor de negocio:** Alto  
**Estimativa:** 8 pontos  
**GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| [US-004](stories/US-004_marcos-nucleares-e-drawer-lateral.md) | [#6](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/6) | Marcos exclusivamente nucleares na barra e painel lateral (drawer) de detalhes | 3 | Done | Sprint 01 | FR05, FR06, BR06, NFR03, NFR05 | - | - | - |
| [US-005](stories/US-005_crud-tempo-real-repository-json.md) | [#7](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/7) | Modais CRUD em tempo real, `TreeRepository` desacoplado e Importar/Exportar JSON | 5 | Done | Sprint 01 | FR09, FR10, BR09, NFR02, NFR03 | - | - | - |

---

#### [EPIC-003] Persistência em Nuvem (Supabase Auth + Postgres/RLS) e CI Automatizado

**Objetivo:** Migrar a persistência da árvore para o projeto Supabase dedicado `Asherah-DB` (`sa-east-1`) com tabela `trees` (1 árvore padrão automática por usuário), login obrigatório via Supabase Auth (e-mail/senha), RLS estrito, RPC transacional `replace_user_tree`, contrato governado Nível 2 (`docs/contracts/supabase_tree_repository.yaml`) e pipeline CI no GitHub Actions.  
**Valor de negocio:** Alto  
**Estimativa:** 20 pontos  
**GitHub Epic Issue:** [#9](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/9)  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| [US-006](stories/US-006_pipeline-ci-github-actions.md) | [#10](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/10) | Pipeline CI automatizado no GitHub Actions para `frontend/` | 2 | Done | Sprint 02 | FR12, NFR12 | - | - | - |
| [US-007](stories/US-007_contract-asherah-db-migrations-relacionais.md) | [#11](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/11) | Contract Nível 2, provisionamento `Asherah-DB` e migrations relacionais (`trees`, `people`, `marriages`) | 5 | Done | Sprint 02 | FR13, FR14, BR11, BR13, NFR06, NFR07 | - | docs/contracts/supabase_tree_repository.yaml | - |
| [US-008](stories/US-008_rls-estrito-rpc-atomica-auditoria.md) | [#12](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/12) | Políticas RLS estritas, RPC transacional `replace_user_tree` (`SECURITY INVOKER`) e auditoria `get_advisors` | 3 | Done | Sprint 02 | BR10, BR12, NFR07, NFR08 | - | docs/contracts/supabase_tree_repository.yaml | - |
| [US-009](stories/US-009_supabase-tree-repository-erros-vitest.md) | [#13](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/13) | Cliente Supabase pinado (`@supabase/supabase-js`), `SupabaseTreeRepository`, erros padronizados e testes Vitest | 5 | Done | Sprint 02 | FR14, FR16, FR19, BR12, BR15, NFR06, NFR09, NFR11 | - | docs/contracts/supabase_tree_repository.yaml | - |
| [US-010](stories/US-010_tela-login-supabase-auth-onboarding-migracao.md) | [#14](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/14) | Tela de Login/Cadastro obrigatória (Supabase Auth), onboarding de conta nova, migração `LocalStorage → Nuvem` e controles de conta | 5 | Done | Sprint 02 | FR15, FR17, FR18, FR19, BR14, BR15, NFR10 | - | docs/contracts/supabase_tree_repository.yaml | - |

---

#### [EPIC-004] Identidade Genealógica, Inteligência Cronológica & Build Otimizado (Onda 1)

**Objetivo:** Evoluir o modelo de dados (`Contract v2` + migration `003` no `Asherah-DB`), a UI e a ficha de detalhes com nomes de solteira(o)/casada(o)/apelido, datas parciais/aproximadas, locais, profissão, biografia, fontes, cálculos automáticos de idades (inclusive idade de pai/mãe ao nascimento do filho) e durações, verificador de consistência genealógica não bloqueante e code-splitting no Vite (`chunks < 500 kB`).  
**Valor de negocio:** Alto  
**Estimativa:** 20 pontos  
**GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| [US-011](stories/US-011_contract-v2-migration-003-repository-retrocompativel.md) | [#17](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/17) | Contract v2, Migration `003` (`Asherah-DB`), `TreeRepository` e JSON retrocompatível (nomes, datas parciais, locais, profissão, notas, fontes e filiação real `FR33`) | 5 | Done | Sprint 03 | FR20, FR21, FR22, FR33, BR16, BR17, BR22, BR24, NFR13, NFR16, NFR18 | - | docs/contracts/supabase_tree_repository.yaml | - |
| [US-012](stories/US-012_nomes-multiplos-datas-parciais-dados-biograficos-ui.md) | [#18](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/18) | UI de nomes múltiplos, datas parciais/aproximadas, dados biográficos/fontes, genitor único, relação não conjugal e filiação registral/adotiva | 5 | Done | Sprint 03 | FR20, FR21, FR22, FR33, BR16, BR17, BR19, BR24, NFR17, NFR18 | - | - | - |
| [US-013](stories/US-013_inteligencia-cronologica-idades-duracoes-ficha.md) | [#19](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/19) | Inteligência cronológica na ficha de detalhes: idades nos marcos, idade de pai/mãe (ou genitor único) no nascimento de cada filho e durações | 5 | Done | Sprint 03 | FR23, FR33, BR17, BR19, BR24, NFR18 | - | - | - |
| [US-014](stories/US-014_verificador-consistencia-genealogica-nao-bloqueante.md) | [#20](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/20) | Verificador de Consistência Genealógica não bloqueante com badge discreto e salto direto para edição | 3 | Done | Sprint 03 | FR24, FR33, BR18, BR19, BR24, NFR17, NFR18 | - | - | - |
| [US-015](stories/US-015_code-splitting-vite-chunks-menores-500kb.md) | [#21](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/21) | Code-splitting em `frontend/vite.config.ts` (`manualChunks`) eliminando aviso de chunk `> 500 kB` | 2 | Done | Sprint 03 | FR25, NFR15 | - | - | - |

---

### Média Prioridade (Ondas 2 a 4 — Refinamento Just-in-Time na Abertura de Cada Sprint)

#### [EPIC-005] Memória Visual Segura (Supabase Storage), Busca, Parentesco & Contexto Histórico (Onda 2)

**Objetivo:** Adicionar foto de perfil (avatar) e galeria de memórias em bucket privado `tree-media` com RLS + compressão client-side, calculadora de parentesco em `pt-BR` + tempo de convivência, faixa opcional de marcos históricos na régua, busca com salto/foco, filtros e painel de estatísticas da família.  
**Valor de negocio:** Alto  
**Estimativa:** 20 pontos  
**GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| [US-016](stories/US-016_contract-storage-migration-004-compressao-midia.md) | [#24](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/24) | Contract Storage/Media, Migration `004` (bucket privado `tree-media`, RLS em `storage.objects`, tabela `media_items`), compressão client-side e testes | 5 | Done | Sprint 04 | FR26, BR20, NFR13, NFR14, NFR16, NFR18 | - | docs/contracts/supabase_tree_repository.yaml | - |
| [US-017](stories/US-017_ui-avatar-circular-galeria-memorias.md) | [#25](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/25) | UI de Foto de Perfil (avatar circular na coluna esquerda/drawer) e Galeria de Memórias (retratos/certidões com data, legenda e zoom) | 5 | Done | Sprint 04 | FR26, BR19, BR20, NFR14, NFR17 | - | docs/contracts/supabase_tree_repository.yaml | - |
| [US-018](stories/US-018_calculadora-parentesco-tempo-convivencia.md) | [#26](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/26) | Calculadora de Parentesco em `pt-BR` (BFS com múltiplos caminhos) e "Tempo de Convivência" simultânea entre duas pessoas | 5 | Done | Sprint 04 | FR27, BR17, BR19, NFR18 | - | - | - |
| [US-019](stories/US-019_busca-filtros-estatisticas-marcos-historicos.md) | [#27](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/27) | Busca rápida com salto/foco no canvas, filtros rápidos, painel de estatísticas da família e faixa opcional de Marcos Históricos na régua | 5 | Done | Sprint 04 | FR28, FR29, BR16, BR19, NFR17, NFR18 | - | - | - |

---

#### [EPIC-006] Interoperabilidade GEDCOM & Exportação Visual de Alta Resolução (Onda 3)

**Objetivo:** Permitir exportar e importar árvores no padrão universal GEDCOM (`.ged` 5.5.1/7.0 UTF-8) em TypeScript puro e exportar a visualização crono-genealógica colorida em SVG vetorial, PNG 2x e PDF para impressão.  
**Valor de negocio:** Alto  
**Estimativa:** 13 pontos  
**GitHub Epic Issue:** -  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| US-020 | - | Exportador GEDCOM (`.ged` 5.5.1/7.0 UTF-8) em TypeScript puro com cobertura Vitest | 3 | Backlog | Sprint 05 | FR30, BR22, NFR18, NFR20 | - | - | - |
| US-021 | - | Importador GEDCOM (`.ged`) defensivo (FamilySearch/MyHeritage/Ancestry/Gramps) com prévia de avisos, cores automáticas e carga atômica | 5 | Backlog | Sprint 05 | FR30, BR22, NFR18, NFR20 | - | - | - |
| US-022 | - | Exportação visual da árvore crono-genealógica em **SVG vetorial**, **PNG alta resolução (2x)** e **PDF** para impressão | 5 | Backlog | Sprint 05 | FR31, BR19, NFR18, NFR20 | - | - | - |

---

#### [EPIC-007] Multi-Árvores, Compartilhamento Somente-Leitura (LGPD) & Deploy HTTPS (Onda 4)

**Objetivo:** Ativar gestão de múltiplas árvores sobre `public.trees`, compartilhamento somente-leitura via link secreto revogável (`?share=<token>`) com mascaramento LGPD server-side de pessoas vivas e deploy contínuo HTTPS no GitHub Pages (preparado via `VITE_BASE_PATH` para migração limpa para Cloudflare Pages).  
**Valor de negocio:** Alto  
**Estimativa:** 18 pontos  
**GitHub Epic Issue:** -  

##### User Stories

| ID | Issue | Titulo | Story Points | Status | Sprint | Requisitos | Spec | Contract | BDD |
|----|-------|--------|--------------|--------|--------|------------|------|----------|-----|
| US-023 | - | Seletor e gestão completa de múltiplas árvores sobre `public.trees` (criar, alternar, renomear, excluir com proteção `BR23`) | 5 | Backlog | Sprint 06 | FR32, BR23, NFR13, NFR17, NFR18 | - | docs/contracts/supabase_tree_repository.yaml | - |
| US-024 | - | Contract Share, Migration `005` (`public.tree_shares` + RPC `get_shared_tree` com mascaramento LGPD server-side) e auditoria `get_advisors` | 5 | Backlog | Sprint 06 | FR32, BR21, NFR13, NFR16, NFR18 | - | docs/contracts/supabase_tree_repository.yaml | - |
| US-025 | - | UI de geração/revogação de link secreto (`?share=<token>`, toggle *"Ocultar detalhes e fotos de pessoas vivas"*) e visualizador somente-leitura sem login | 5 | Backlog | Sprint 06 | FR32, BR21, NFR17, NFR19 | - | docs/contracts/supabase_tree_repository.yaml | - |
| US-026 | - | Deploy contínuo HTTPS no GitHub Pages (`.github/workflows/deploy-pages.yml`, `VITE_BASE_PATH` portável para Cloudflare Pages e Redirect URLs Auth) | 3 | Backlog | Sprint 06 | FR32, NFR19 | - | - | - |

---

## Roadmap Overview

### Fase 1 — MVP Local-First (Concluído — Sprint 01: 23/23 pontos)
- [x] **Vertical Slice Inicial (`US-001`):** Frontend Figma Make rodando em `frontend/` com build limpo, `vitest` configurado e 3 gerações navegáveis.
- [x] **Motor Cromático e Linhagens (`US-002`, `US-003`):** Mistura RYB, desbotamento, contraste, `BR08` (distinção de linhas cruzadas), sogros recolhíveis e modo foco com avós/netos (genros/noras atenuados).
- [x] **Marcos Nucleares, CRUD e Persistência (`US-004`, `US-005`):** Restrição nuclear estrita, drawer lateral, modais com validações, `TreeRepository` e Importar/Exportar JSON.

### Fase 2 — Nuvem Segura (Supabase Auth + Postgres/RLS) e CI (Concluído — Sprint 02: 20/20 pontos)
- [x] **CI Automatizado (`US-006`):** GitHub Actions validando `typecheck`, `vitest run` e `vite build`.
- [x] **Banco `Asherah-DB`, RLS e Contract Nível 2 (`US-007`, `US-008`):** `trees`, `people`, `marriages`, RLS estrito anti-BOLA/IDOR, RPC `replace_user_tree` (`SECURITY INVOKER`) e auditoria `get_advisors`.
- [x] **Adaptador Nuvem e Login Obrigatório (`US-009`, `US-010`):** `@supabase/supabase-js` pinado, `SupabaseTreeRepository`, tela de Login/Cadastro obrigatória, onboarding e migração segura `LocalStorage → Nuvem`.

### Fase 3 — Evolução Genealógica Completa, Memória Visual, Interoperabilidade e Produção (4 Ondas — Sprints 03 a 06 · 71 pts)
- [x] **Onda 1 — Sprint 03 (`EPIC-004`: `US-011..US-015`, 20/20 pts — Concluída):** Contract v2 + Migration `003`, nomes de solteira/casada/apelido, datas parciais/aproximadas, locais/profissão/notas/fontes, filiação real (`FR33`/`BR24`), idades automáticas e durações, verificador de consistência e code-splitting no Vite (`chunks < 500 kB`).
- [x] **Onda 2 — Sprint 04 (`EPIC-005`: `US-016..US-019`, 20/20 pts — Concluída):** Avatar e Galeria de Memórias em bucket privado `tree-media` (Supabase Storage + RLS), calculadora de parentesco + tempo de convivência, busca com salto/foco, filtros, estatísticas e marcos históricos na régua.
- [ ] **Onda 3 — Sprint 05 (`EPIC-006`: `US-020..US-022`, 13 pts):** Exportação e importação GEDCOM (`.ged` 5.5.1/7.0) + exportação visual em SVG/PNG/PDF.
- [ ] **Onda 4 — Sprint 06 (`EPIC-007`: `US-023..US-026`, 18 pts):** Multi-árvores (`public.trees`), link somente-leitura com proteção LGPD server-side e deploy contínuo HTTPS no GitHub Pages (portável para Cloudflare Pages).

---

## IA Insights

### Priorizacao Sugerida

1. Iniciar pela **`US-001`** como primeiro vertical slice executável (desbloqueia todas as demais stories e valida build + `vitest` + paridade Figma desde o início).
2. Seguir com **`US-002`** e **`US-003`** para fechar todo o motor de cores e geometria/conectores (incluindo a regra crítica `BR08` de cruzamentos e o modo foco com avós/netos).
3. Fechar o MVP com **`US-004`** e **`US-005`** cobrindo marcos nucleares, drawer, modais CRUD, validações e `LocalStorageRepository` + JSON.

### Riscos Identificados

- **Colisão cromática em cruzamentos (`BR08`):** Na massa inicial, `Antônio+Helena` e `João+Rosa` produzem Verde, e `Carlos+Clara` e `Mariana+Roberto` produzem Roxo; precisa de detecção geométrica e diferenciação determinística cobertas em `US-003`.
- **Compatibilidade Vite 8 + Vitest:** Validar versão compatível de `vitest` na `US-001` durante a instalação em `frontend/`.

### Oportunidades

- Como o ZIP do Figma Make já traz a maior parte da base de código estruturada (`colorMix.ts`, `timelineLayout.ts`, `treeRepository.ts`, `TreePanels.tsx`, `App.tsx`), a execução das 5 stories será altamente focada em extração fiel, auditoria de conformidade, implementação cirúrgica das regras novas (`BR08`, refinamento de `FR08` e validações) e suíte robusta de testes unitários em `vitest`.

---

## Backlog Refinement Notes

**Ultima sessao:** 2026-12-18

### Decisoes

- Estratégia de UI confirmada: `copia_integral_frontend` a partir de `examples/figma/arvoreCronoGenealogica.zip`, com permissão para ajustar hexadecimais quando necessário (`#F8FAFC`, `#E2E8F0` e `BR08`).
- Runner de testes unitários aprovado: `vitest` (`devDependency` em `frontend/package.json`, conforme Regra 6).
- Modo foco (`FR08`): destaca toda a linhagem vertical direta (incluindo avós e netos) + cônjuge(s) da pessoa focada + linhas conectoras até os netos, mantendo genros/noras atenuados (`opacity: 0.22`) ao focar nos avós.
- Repositório Git local configurado na branch `chore/01-init-scrumaidev` com `origin` apontando para `https://github.com/Informmagic/arvoreCronoGenealogica-Asherah`.
- Governança: todas as 5 stories em **Nível ScrumAIDev 1** (sem Spec/Contract separados nesta fase local-first).

### Items Refinados

- `US-001` — Adoção integral do frontend Figma Make, régua sticky, navegação e massa inicial de 3 gerações — 5 pts (Spec: - / Contract: - / BDD: -)
- `US-002` — Motor de mistura subtrativa RYB, segmentação conjugal e contraste automático — 5 pts (Spec: - / Contract: - / BDD: -)
- `US-003` — Conectores SVG por união, distinção cromática em cruzamentos, sogros recolhíveis e modo foco — 5 pts (Spec: - / Contract: - / BDD: -)
- `US-004` — Marcos exclusivamente nucleares na barra e painel lateral (drawer) de detalhes — 3 pts (Spec: - / Contract: - / BDD: -)
- `US-005` — Modais CRUD em tempo real, `TreeRepository` desacoplado e Importar/Exportar JSON — 5 pts (Spec: - / Contract: - / BDD: -)

---

## Glossario e Definicoes

| Termo | Definicao |
|-------|-----------|
| **Mistura RYB** | Mistura subtrativa de cores estilo pigmento/tinta (Azul+Amarelo=Verde, Vermelho+Amarelo=Laranja, Azul+Vermelho=Roxo). |
| **Marcos Nucleares** | Eventos restritos ao núcleo imediato da pessoa: próprio casamento/separação/viuvez/óbito, nascimento de filho(a) e falecimento de pai, mãe, cônjuge ou filho(a). |
| **Ascendentes Laterais (Sogros)** | Pais de um cônjuge cuja linhagem secundária fica recolhida por padrão sob `+ Ver pais de [Nome]`. |
| **`copia_integral_frontend`** | Estratégia ScrumAIDev (Regra 12) que adota o app navegável exportado do Figma Make como fonte primária da UI em `frontend/`. |
