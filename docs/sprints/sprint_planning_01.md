# Sprint Planning - Sprint 01

**Data:** 2026-12-18  
**Participantes:** Usuário (Product Owner) + Antigravity (ScrumAIDev Agent)  
**Sprint Duration:** 2 semanas (execução contínua MVP)  
**Sprint Goal:** Entregar o MVP navegável da Árvore Crono-Genealógica - Asherah em `frontend/` via `copia_integral_frontend`, com régua cronológica sticky, mistura subtrativa RYB, diferenciação cromática em cruzamentos (`BR08`), sogros recolhíveis, modo foco geracional (avós/netos com genros/noras atenuados), marcos estritamente nucleares, CRUD + JSON sobre `TreeRepository` e suíte de testes unitários em Vitest.  
**GitHub Project:** - (Nível 1 - Base)  
**GitHub Sprint Iteration:** -  
**GitHub Sprint Milestone:** [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1)  

---

## Sprint Capacity

- **Velocity anterior:** N/A (primeira sprint do projeto)
- **Capacidade estimada:** 23 story points (todas as 5 USs do MVP local-first, alavancadas pela base funcional do Figma Make em `examples/figma/arvoreCronoGenealogica.zip`)
- **Dias uteis disponiveis:** 10 dias úteis (execução assistida por IA)
- **Impedimentos conhecidos:** Verificar versão do Node.js / gerenciador de pacotes (`pnpm` vs `npm`) e compatibilidade entre Vite 8 e `vitest` durante o bootstrap de `US-001`.

---

## Sprint Goal

> Entregar o MVP completo e testado da **Árvore Crono-Genealógica - Asherah** em `frontend/`, partindo da cópia integral do protótipo Figma Make (`copia_integral_frontend`), assegurando todas as regras de cor RYB, diferenciação de cores em cruzamentos de linhagens (`BR08`), modo foco com avós/netos (genros/noras atenuados), marcos estritamente nucleares, fluxos CRUD + Importar/Exportar JSON sobre `TreeRepository` e cobertura por testes unitários com **Vitest**.

---

## Estratégia de Adoção do Figma (Regra 12)

- **Fonte primária:** `examples/figma/arvoreCronoGenealogica.zip`
- **Modo de adoção obrigatório:** `copia_integral_frontend`
- **Política de fidelidade:** Paridade visual máxima preservada na extração integral para `frontend/`. Ajustes autorizados explicitamente pelo Product Owner:
  1. Conformidade editorial (`#F8FAFC` no fundo claro e `#E2E8F0` nas linhas de grade verticais);
  2. Contraste automático (`getReadableTextColor`);
  3. Regra `BR08` (cores visivelmente distintas quando linhas conectoras de linhagens diferentes se cruzarem);
  4. **Anuência explícita de reajuste de layout (Regra 12 — 2026-12-18):** Adoção da **Opção A** (cabeçalho superior único unificando marca, nome da família, 3 indicadores em pílulas compactas e ações; barra do canvas enxuta; rodapé único unificado; margens laterais reduzidas) + redimensionamento da altura de linha da árvore (`ROW`) de `44 px` para **`39 px`** para maximizar a área visível da árvore crono-genealógica.

---

## User Stories Selecionadas

### Ordem de Execução Recomendada
`US-001` *(1º vertical slice)* → `US-002` → `US-003` → `US-004` → `US-005`

---

### [US-001] Adoção integral do frontend Figma Make, régua sticky, navegação e massa inicial de 3 gerações

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
- **GitHub US Issue:** [#3](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/3)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Paridade Figma:** `copia_integral_frontend` (`paridade_exata` + hex `#F8FAFC`/`#E2E8F0`)
- **Criterios de Aceitacao:**
  - [ ] Extração integral de `examples/figma/arvoreCronoGenealogica.zip` para `frontend/` preservando a arquitetura modular (`colorMix.ts`, `timelineLayout.ts`, `treeRepository.ts`, componentes).
  - [ ] Fundo editorial `#F8FAFC`, linhas de grade `#E2E8F0`, datas `DD/MM/AAAA` (`tabular-nums`) e cabeçalho sticky com zoom (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`), botões CRUD, legenda e Importar/Exportar JSON.
  - [ ] Régua cronológica sticky sincronizada nos eixos X/Y (`menor nascimento -5` até `maior ano/Hoje +5`), linha "Hoje", drag-to-pan e expansão dinâmica.
  - [ ] Barras proporcionais (fechada no óbito / aberta tracejada em "Hoje" se viva) com rótulo externo à direita em barras curtas sem sobreposição.
  - [ ] Massa inicial de 3 gerações (15 pessoas e 5 casamentos) pré-carregada quando `LocalStorage` estiver vazio.
  - [ ] `vitest` configurado em `devDependencies`, `tsc --noEmit`, `vite build` e `vitest run` passando.

---

### [US-002] Motor de mistura subtrativa RYB, segmentação conjugal e contraste automático

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
- **GitHub US Issue:** [#4](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/4)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Paridade Figma:** `copia_integral_frontend` (`paridade_exata` + validação/testes Vitest)
- **Criterios de Aceitacao:**
  - [ ] `mixPigmentColors` produz Verde (Azul+Amarelo), Laranja (Vermelho+Amarelo) e Roxo (Azul+Vermelho) sem média RGB cinzenta.
  - [ ] `fadeColor` desbota a cor individual original com saturação HSL `25%–35%` e luminosidade `72%–78%`.
  - [ ] Segmentação cronológica em `linear-gradient` curto e nítido: solteiro → casamento → viuvez/separação (com rótulo discreto quando couber) → recasamento misturando a cor base original com a cor base original do novo cônjuge.
  - [ ] `getReadableTextColor` alterna entre `#0F172A` e `#FFFFFF` por luminância relativa.
  - [ ] `suggestColor` evita repetir cores de pais e irmãos da mesma união.
  - [ ] Testes unitários Vitest cobrindo todas as regras acima passando.

---

### [US-003] Conectores SVG por união, distinção cromática em cruzamentos, sogros recolhíveis e modo foco

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
- **GitHub US Issue:** [#5](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/5)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Paridade Figma:** `copia_integral_frontend` (`adaptacao_controlada` p/ `BR08` e refinamento de `FR08`)
- **Criterios de Aceitacao:**
  - [ ] Casais em linhas adjacentes com haste vertical na data do casamento; filhos com borda esquerda `6px–8px` e linha SVG na cor da união específica (Mateus ligado exclusivamente à 2ª união Carlos+Clara); raiz com borda neutra `2px`.
  - [ ] **`BR08`:** Detecção geométrica de cruzamentos entre conectores SVG de uniões distintas, garantindo diferenciação cromática automática propagada consistentemente ao conector, borda esquerda dos filhos dessa união e legenda de casais.
  - [ ] Sogros (pais de Beatriz: João Lima & Rosa Teixeira) recolhidos por padrão sob `+ Ver pais de Beatriz` com expansão dinâmica do canvas.
  - [ ] **`FR08`:** Modo foco destaca toda a linhagem vertical direta (pais, avós, bisavós… + cônjuge(s) da pessoa focada + filhos, netos, bisnetos…) e os conectores correspondentes, atenuando o restante em `opacity: 0.22` — mantendo **genros/noras atenuados** ao focar nos avós enquanto as linhas até os netos permanecem destacadas.
  - [ ] Testes unitários Vitest validando interseções, `BR08`, expansão de sogros e `lineage()` com avós/netos sem genros/noras.

---

### [US-004] Marcos exclusivamente nucleares na barra e painel lateral (drawer) de detalhes

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)
- **GitHub US Issue:** [#6](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/6)
- **Story Points:** 3
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Paridade Figma:** `copia_integral_frontend` (`paridade_exata` + testes Vitest)
- **Criterios de Aceitacao:**
  - [ ] **`BR06`:** Dentro da barra aparecem exclusivamente casamento próprio, separação/viuvez, nascimento de filho(a), falecimento de pai/mãe/cônjuge/filho(a) e óbito próprio dentro do intervalo de vida (nunca avós, tios, irmãos, primos ou netos).
  - [ ] Pins clicáveis com tooltip (`DD/MM/AAAA` + descrição) e drawer lateral direito com linha do tempo vertical e ações rápidas (`Adicionar filho(a)`, `Registrar casamento`, `Registrar separação`, `Editar`, `Excluir`).
  - [ ] Navegação/fechamento acessível por teclado (`Escape` / `focus-visible`).
  - [ ] Testes unitários Vitest validando `personHistory` para todas as 3 gerações.

---

### [US-005] Modais CRUD em tempo real, `TreeRepository` desacoplado e Importar/Exportar JSON

- **Prioridade:** Alta
- **GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)
- **GitHub US Issue:** [#7](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/7)
- **Story Points:** 5
- **Assignee:** Time / Agente
- **Nivel ScrumAIDev:** 1
- **Exige Spec governada?** Nao
- **Spec:** -
- **Exige Contract governado?** Nao
- **Contract:** -
- **BDD:** -
- **Behavior change esperado:** YES
- **Paridade Figma:** `copia_integral_frontend` (`paridade_exata` + validações + testes Vitest)
- **Criterios de Aceitacao:**
  - [ ] Modais `+ Adicionar Pessoa` (incluindo vínculo com pais e opção de vincular ascendentes), `+ Registrar Casamento` (preview ao vivo RYB + `colorOverride` + opção de criar novo cônjuge) e `Registrar Separação` atualizam o canvas em tempo real.
  - [ ] Interface assíncrona `TreeRepository` (`listAll`, `savePerson`, `saveMarriage`, `deletePerson`, `exportJson`, `importJson`) com `LocalStorageRepository`, UUIDs e FKs explícitas (`parentMarriageId`, `spouseAId`, `spouseBId`, `status`).
  - [ ] Validações de datas inconsistentes (óbito < nascimento, separação < casamento) e exclusão sem referências órfãs.
  - [ ] `Importar/Exportar JSON` com round-trip íntegro e rejeição segura de JSON inválido sem corromper o `LocalStorage`.
  - [ ] Testes unitários Vitest em `treeRepository.test.ts` cobrindo todos os fluxos de sucesso e erro.

---

## Rastreabilidade da Sprint

- **Backlog fonte:** `docs/product_backlog.md`
- **Discovery / Requirements:** `docs/discovery/arvore-crono-genealogica-asherah.md` (`PROBLEM_READY`) · `docs/requirements/arvore-crono-genealogica-asherah.md` (`REQUIREMENTS_READY`)
- **TODO tecnico:** `docs/todo.md`
- **GitHub Sprint Container em uso:** Milestone (`Nivel 1 - Base`: [Sprint: Sprint 01](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/milestone/1))
- **Specs a criar/atualizar:** N/A (Nível 1)
- **Contracts a criar/atualizar:** N/A (Nível 1, local-first)
- **BDD a criar/atualizar:** N/A (Nível 1)
- **Gates opcionais da sprint:** N/A (validação via `vitest run`, `tsc --noEmit`, `vite build` e revisão visual no navegador)
- **Task Issues a criar/atualizar:** `docs/tasks/breakdown_US-001.md` a `docs/tasks/breakdown_US-005.md` durante `/scrumaidev-feature-development`

---

## Definition of Done

- [x] Codigo implementado conforme criterios de aceitacao de `US-001` a `US-005`
- [x] Decisao sobre Spec governada registrada para cada US (N/A — Nível 1)
- [x] Decisao sobre Contract governado registrada para cada US (N/A — Nível 1)
- [x] Nivel ScrumAIDev registrado para cada US (Nível 1)
- [x] Paridade visual Figma (`copia_integral_frontend`) preservada e validada no navegador (com ajustes de Opção A e `ROW = 39px` aprovados pelo Product Owner)
- [x] Suíte de testes unitários (`vitest run`) passando com cobertura das regras críticas (`colorMix`, `timelineLayout`, `BR08`, `FR08`, `BR06`, `treeRepository` — 31/31 testes)
- [x] `tsc --noEmit` e `vite build` passando sem erros nem warnings
- [x] Branches temáticas curtas (`feat/...`, `refactor/...`) e commits preparados sem `Co-authored-by:` de IA (Regra 2 e Regra 14)
- [x] Documentacao, `README.md`, `docs/context.md` e `docs/retrospectives/sprint_01_retro.md` atualizados
- [x] Validacao final do Product Owner (UI validada via capturas em `http://localhost:8443/` e encerramento autorizado)

---

## Riscos e Dependencias

| Risco/Dependencia | Impacto | Mitigacao |
|-------------------|---------|-----------|
| Dependência sequencial: `US-002`, `US-003`, `US-004` e `US-005` dependem do bootstrap de `US-001` | Alto | Executar `US-001` primeiro como vertical slice completo (extração + build + Vitest) antes de qualquer refinamento |
| Compatibilidade de `vitest` com `vite@^8.1.7` presente no ZIP | Médio | Instalar versão de `vitest` compatível com Vite 8 (ou alinhar config de teste isolada) logo na `US-001` |
| Colisão cromática entre linhas conectoras que se cruzam (`BR08`) — ex.: Antônio+Helena vs João+Rosa (Verde) e Carlos+Clara vs Mariana+Roberto (Roxo) | Alto | Centralizar cálculo de `effectiveMarriageColors` com detecção geométrica de interseção de segmentos SVG em `timelineLayout.ts` e cobrir com testes unitários na `US-003` |
| Destaque de conectores de netos com genros/noras atenuados no modo foco (`FR08`) | Médio | Destacar conector filho↔união quando o filho destino e pelo menos um dos pais estiverem em `highlighted`, mantendo a barra do genro/nora fora de `highlighted` (`opacity: 0.22`) |
| Ambiente Windows / permissões de Node.js/npm/pnpm | Médio | Verificar tooling disponível na `US-001` (usando `npm` ou `pnpm` conforme disponível) e documentar comandos em `docs/context.md` |

---

## Notas e Decisoes

- **Escopo total da Sprint 01:** 5 stories (23 pts) solicitadas explicitamente pelo Product Owner para entregar o MVP completo em uma sprint focada sobre a base pronta do Figma Make.
- **Dependência externa aprovada (Regra 6):** `vitest` em `frontend/package.json` (`devDependencies`).
- **Repositório remoto alvo:** `https://github.com/Informmagic/arvoreCronoGenealogica-Asherah` (commits preparados localmente em branches temáticas; push somente sob comando explícito do usuário).
- **Publicação opcional no GitHub (Passo 8.5):** Caso deseje sincronizar Epics/Stories/Sprint como Issues/Milestone no GitHub antes de codar, executar `/scrumaidev-publish-github-planning`; caso contrário, podemos seguir diretamente para `/scrumaidev-feature-development` iniciando por **`US-001`**.

---

## Assistencia IA Utilizada

- [x] Refinamento de user stories
- [x] Estimativa de complexidade
- [x] Identificacao de riscos tecnicos
- [x] Sugestoes de arquitetura
- [ ] Definicao de Spec e Contract (dispensados no Nível 1)
- [x] Outros: Auditoria seletiva do protótipo Figma Make (`copia_integral_frontend`) e rastreabilidade `FR/BR/NFR → US`
