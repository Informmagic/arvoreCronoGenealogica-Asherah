# User Story: [US-004] Marcos exclusivamente nucleares na barra e painel lateral (drawer) de detalhes

**Epic:** EPIC-002 — Marcos Nucleares, Interatividade, CRUD e Persistência Desacoplada
**GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)
**GitHub US Issue:** [#6](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/6)
**Prioridade:** Alta
**Story Points:** 3
**Sprint:** Sprint 01
**Status:** To Do
**Behavior Change Esperado:** YES

---

## Historia

**Como** usuário explorando a história de uma pessoa na linha do tempo
**Eu quero** ver dentro de cada barra apenas marcadores clicáveis do núcleo familiar imediato (com tooltip de data e descrição) e abrir um painel lateral direito (drawer) com a linha do tempo vertical e ações rápidas ao clicar
**Para que** eu acompanhe os eventos mais importantes daquela pessoa sem poluição visual e consiga agir diretamente a partir da ficha.

### Contexto Adicional

A restrição estrita de marcos nucleares (`BR06`) é um requisito central de clareza editorial: nunca misturar eventos de avós, tios, irmãos, primos ou netos dentro da barra de uma pessoa (enquanto o modo foco de `US-003` cuida da visão geracional ampliada fora da barra).

**Rastreabilidade de Requirements:** `FR05`, `FR06`, `BR06`, `NFR03`, `NFR05`.

### Paridade com Figma
- **Existe correspondência visual direta?** Sim
- **Arquivos no ZIP:** `src/App.tsx`, `src/components/TreePanels.tsx`, `src/components/Icons.tsx`, `src/utils/timelineLayout.ts`
- **Expectativa da story:** `paridade_exata` com validação/testes rigorosos da regra `BR06` e acessibilidade do drawer
- **Modo de implementação:** `copia_integral_frontend` (evolução/verificação sobre a base copiada em `US-001`)

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Restrição estrita de marcos nucleares — BR06):** Dentro da barra de uma pessoa, são exibidos **exclusivamente** eventos ocorridos durante seu tempo de vida pertencentes ao núcleo imediato:
  - casamento próprio (ícone de anéis),
  - separação/divórcio (elo rompido) ou viuvez/óbito do cônjuge (cruz discreta + indicação),
  - nascimento de filho(a),
  - falecimento de pai, mãe, cônjuge ou filho(a),
  - óbito próprio (fechamento da barra).
  Eventos de avós, tios, irmãos, primos e netos **nunca** aparecem na barra.
- [ ] **Criterio 2 (Pins clicáveis com tooltip — FR05):** Cada marco interno possui ícone minimalista clicável com tooltip mostrando data (`DD/MM/AAAA`) e descrição clara em `pt-BR`.
- [ ] **Criterio 3 (Drawer lateral direito — FR06):** Clicar na barra ou em um pin abre o painel lateral direito exibindo dados da pessoa, linha do tempo vertical completa de seus eventos nucleares (destacando o evento clicado quando aplicável), opção de edição e ações rápidas (`Adicionar filho(a)`, `Registrar casamento`, `Registrar separação`, `Editar`, `Excluir`).
- [ ] **Criterio 4 (Acessibilidade — NFR05):** O drawer pode ser aberto e fechado por teclado (`Escape` / botão fechar) com retorno de foco consistente e sem depender exclusivamente de hover.
- [ ] **Criterio 5 (Cobertura Vitest — NFR03):** Testes unitários em `timelineLayout.test.ts` validam `personHistory()` para todas as gerações da família-exemplo, comprovando inclusão dos marcos nucleares e exclusão estrita de avós, tios, irmãos, primos e netos.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Comportamento observável de domínio/UI local sem boundary externo.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Regra `BR06` já está fechada de forma taxativa em `docs/requirements/arvore-crono-genealogica-asherah.md`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem API externa.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/utils/timelineLayout.ts`, `frontend/src/utils/timelineLayout.test.ts`, `frontend/src/App.tsx`, `frontend/src/components/TreePanels.tsx`
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Base visual em `examples/figma/arvoreCronoGenealogica.zip`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `frontend/src/utils/timelineLayout.ts` (`personHistory`), `frontend/src/App.tsx` (`LifeBar`), `frontend/src/components/TreePanels.tsx` (drawer lateral)
- **APIs necessarias:** Nenhuma
- **Database changes:** N/A
- **Referencias do modelo de dados:** `NuclearEvent` em `frontend/src/services/treeRepository.ts`
- **Erros observaveis esperados:** N/A

### Dependencias

- [ ] `US-001` concluída

### Consideracoes de Performance

- Eventos nucleares por pessoa são em número reduzido (< 30), ordenação e renderização imediatas.

---

## Plano de Testes

### Testes Unitarios (Vitest)

- [ ] `personHistory(lucas, seed)` NÃO inclui óbito de Antônio (avô), NÃO inclui óbito de Eduardo (tio), NÃO inclui nascimento de Sofia (irmã) nem de Mateus (meio-irmão), nem de Rafael/Isabela (primos).
- [ ] `personHistory(antonio, seed)` inclui casamento com Helena, nascimento de Carlos/Mariana/Eduardo, falecimento de Eduardo (filho) em 1998 e óbito próprio em 2014 — e NÃO inclui nascimentos dos netos (Lucas, Sofia, Mateus, Rafael, Isabela).
- [ ] `personHistory(carlos, seed)` inclui 1º casamento com Beatriz, nascimentos de Lucas e Sofia, separação de Beatriz em 2012, falecimento do pai Antônio em 2014, 2º casamento com Clara em 2016 e nascimento de Mateus em 2018 — e NÃO inclui óbito de Eduardo (irmão) nem de Roberto (cunhado).
- [ ] `personHistory(helena, seed)` inclui viuvez/falecimento de Antônio em 05/08/2014 e falecimento do filho Eduardo em 04/07/1998.

### Testes de Integracao

- [ ] `vitest run` e `vite build` passando.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Clicar em pins de Helena, Carlos, Mariana e Lucas no navegador e confirmar tooltips `DD/MM/AAAA`, abertura do drawer lateral, linha do tempo vertical e funcionamento de todos os botões de ação rápida.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

*A detalhar no `/scrumaidev-sprint-planning` e em `docs/tasks/breakdown_US-004.md`.*

---

## IA Insights

### Sugestoes de Implementacao

- Verificar se o falecimento de `Eduardo` (1998) aparece corretamente como falecimento de filho nas barras de Antônio e Helena e NÃO aparece nas barras dos irmãos (Carlos e Mariana) nem dos sobrinhos (Lucas, Sofia, Rafael, Isabela).

### Riscos Identificados

- Eventos muito próximos na mesma barra (ex.: zoom `Décadas`): garantir que a lógica de espaçamento/densidade mantenha os pins clicáveis e o tooltip acessível.

### Alternativas Consideradas

- Nenhuma — a restrição nuclear é regra explícita do domínio.

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Decisao sobre Spec governada foi registrada
- [ ] Decisao sobre Contract governado foi registrada
- [ ] Nivel ScrumAIDev foi registrado
- [ ] Testes unitarios com cobertura adequada (`vitest run`)
- [ ] Build passando (`vite build`)
- [ ] Verificacao manual do drawer e pins no navegador
- [ ] Code review aprovado
- [ ] Aprovacao do Product Owner
