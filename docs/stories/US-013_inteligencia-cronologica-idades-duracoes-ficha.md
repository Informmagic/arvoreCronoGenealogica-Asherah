# User Story: [US-013] Inteligência Cronológica na Ficha: Idades nos Marcos, Idade dos Pais e Durações

**Epic:** EPIC-004 — Identidade Genealógica, Inteligência Cronológica & Build Otimizado (Onda 1)  
**GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)  
**GitHub US Issue:** [#19](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/19)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 03  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar consultando a ficha de detalhes de uma pessoa  
**Eu quero** ver automaticamente a idade da pessoa em cada evento, a idade exata (ou aproximada) do pai e da mãe no dia em que cada filho nasceu e a duração de casamentos, viuvez e separações  
**Para que** eu compreenda imediatamente o contexto geracional da família sem precisar fazer contas manuais de datas  

### Contexto Adicional

Esta é uma das funcionalidades-âncora pedidas diretamente pelo Product Owner (inspirada na visão de linha do tempo do MyHeritage, FamilySearch e MacFamilyTree). Todo o cálculo vive em um módulo puro e testável `frontend/src/utils/chronologyStats.ts`, respeitando rigorosamente `BR17` (prefixo `~` quando qualquer data envolvida for parcial/aproximada) e `BR19` (enriquecimento na ficha lateral, mantendo os marcos dentro da barra estritamente nucleares).

**Requisitos rastreados:** `FR23`, `FR33`, `BR17`, `BR19`, `BR24`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Idade dos pais no nascimento do filho — ficha do filho e dos pais):** Ao abrir a ficha de um filho com pais cadastrados (união de 2 genitores ou **genitor único / filho natural**), o evento de nascimento exibe claramente a idade do(s) genitor(es) naquela data (ex.: *"No nascimento de Carlos, Antônio tinha 28 anos e Helena tinha 23 anos"*, ou *"Filha natural de [Mãe] — aos 14 anos (paternidade não declarada)"*), além de indicar eventual filiação registral/socioafetiva/adotiva quando preenchida. Ao abrir a ficha de um pai ou mãe, o marco de nascimento do filho também informa a idade daquele genitor (e do outro genitor, se houver) naquele dia.
- [ ] **Criterio 2 (Idade da pessoa em cada marco nuclear):** Cada evento da linha do tempo vertical do drawer (casamento, separação, viuvez, nascimento de filho, falecimento de pai/mãe/cônjuge/filho, óbito próprio e idade atual se vivo) exibe a idade calculada da pessoa na data do evento (ex.: *"aos 26 anos"*, *"aos 82 anos"*).
- [ ] **Criterio 3 (Durações e intervalos familiares):** A ficha exibe duração de cada casamento (até separação, viuvez, óbito ou hoje — ex.: *"56 anos de casamento"*), tempo em viuvez/separação (ex.: *"12 anos de viuvez"*), diferença de idade entre cônjuges e, quando houver mudança de sobrenome no casamento (`FR20`), destaca essa transição no marco correspondente.
- [ ] **Criterio 4 (Tratamento honesto de datas aproximadas — `BR17`):** Quando qualquer uma das duas datas usadas no cálculo tiver precisão diferente de `exact`, o resultado exibe o prefixo `~` (ex.: *"~28 anos"*), sem inventar meses/dias inexatos.
- [ ] **Criterio 5 (Cobertura Vitest):** `frontend/src/utils/chronologyStats.test.ts` cobre cálculos exatos (incluindo aniversário ainda não completado no ano, ano bissexto `29/02`), datas aproximadas (`~`), duração de casamento/viuvez/separação e idade de pai/mãe no nascimento do filho.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Lógica pura de domínio e enriquecimento visual do drawer lateral, sem novos boundaries externos.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Comportamento especificado em `FR23` e `BR17`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem alteração de schema ou API.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/utils/chronologyStats.ts`, `frontend/src/utils/chronologyStats.test.ts`, `frontend/src/components/TreePanels.tsx`.
- **Task Issues previstas:** N/A

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** Novo módulo puro `frontend/src/utils/chronologyStats.ts` e o componente de ficha lateral (`PersonDrawer`) em `frontend/src/components/TreePanels.tsx`.
- **Database changes:** Nenhum (calculado dinamicamente a partir de `Person[]` e `Marriage[]`).

### Dependencias

- [ ] `US-011` (`partialDate.ts` e tipos v2) e `US-012` (campos de nome/casamento integrados na ficha).

### Consideracoes de Performance

- Cálculos executados apenas para a pessoa selecionada no drawer (`O(N)` pequeno sobre pais/cônjuges/filhos), custo sub-milissegundo.

---

## Plano de Testes

### Testes Unitarios

- [ ] `chronologyStats.test.ts`: idade exata antes/depois do mês/dia de aniversário; idade de pai/mãe no nascimento de Carlos Nogueira (`Antônio 28 anos`, `Helena 23 anos`); duração de casamento `1958–2014` (`56 anos`); viuvez de Helena (`2014–2026`); cálculo com data aproximada (`~`).

### Testes Manuais

- [ ] Abrir ficha de *Carlos Nogueira*, *Helena Andrade* e *Antônio Nogueira* na família-exemplo e validar textos em `pt-BR` com `tabular-nums`.

---

## Tasks (Breakdown)

- [ ] **[TASK-013.1]** Implementar `frontend/src/utils/chronologyStats.ts` (idade exata/aproximada, idade dos pais no nascimento, durações de união/viuvez/separação e diferenças de idade).
- [ ] **[TASK-013.2]** Criar suíte abrangente `frontend/src/utils/chronologyStats.test.ts`.
- [ ] **[TASK-013.3]** Integrar os insights cronológicos e a mudança de sobrenome no marco de casamento dentro da ficha lateral em `TreePanels.tsx`.

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Prefixos `~` respeitados para datas aproximadas (`BR17`)
- [ ] Testes Vitest, `typecheck` e `build` passando
- [ ] Aprovacao do Product Owner
