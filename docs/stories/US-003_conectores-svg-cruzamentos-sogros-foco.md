# User Story: [US-003] Conectores SVG por união, distinção cromática em cruzamentos, sogros recolhíveis e modo foco

**Epic:** EPIC-001 — Base Crono-Genealógica, Motor Cromático e Visualização
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
**GitHub US Issue:** [#5](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/5)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 01
**Status:** To Do
**Behavior Change Esperado:** YES

---

## Historia

**Como** leitor explorando múltiplas gerações e ramos na árvore
**Eu quero** ver cada filho ligado à união específica dos pais por linha SVG e borda esquerda espessa coloridas — com garantia de cores distintas quando linhas de diferentes linhagens se cruzarem — mantendo sogros recolhidos por padrão e destacando toda a linhagem vertical direta (incluindo avós e netos) no modo foco
**Para que** eu acompanhe ascendência e descendência sem confusão visual mesmo em árvores com recasamentos e ramos laterais expandidos.

### Contexto Adicional

Incorpora duas decisões explícitas do usuário:
1. **Regra `BR08` (distinção em cruzamentos):** caso linhas conectoras de linhagens diferentes se cruzem geometricamente no canvas (por exemplo, duas uniões distintas resultando ambas em verde ou ambas em roxo), suas cores devem ser visivelmente distintas, propagadas de forma consistente para o conector, a borda esquerda dos filhos dessa união e a legenda de casais.
2. **Regra de modo foco (`FR08`):** incluir avós e netos (toda a linhagem vertical direta ascendente e descendente) + cônjuge(s) da pessoa focada, mantendo **genros/noras (cônjuges dos filhos) atenuados em `opacity: 0.22`** ao focar nos avós, porém preservando destacadas as linhas conectoras até os netos.

**Rastreabilidade de Requirements:** `FR07`, `FR08`, `BR05`, `BR08`, `NFR03`.

### Paridade com Figma
- **Existe correspondência visual direta?** Sim
- **Arquivos no ZIP:** `src/App.tsx`, `src/utils/timelineLayout.ts`, `src/utils/colorMix.ts`
- **Expectativa da story:** `adaptacao_controlada` — preserva integralmente a UI e a geometria do ZIP, acrescentando a salvaguarda `BR08` de diferenciação cromática em cruzamentos e garantindo o destaque exato dos conectores de netos com genros/noras atenuados
- **Modo de implementação:** `copia_integral_frontend` (evolução comportamental sobre a base copiada em `US-001`)

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Herança visual e conectores por união — FR07, BR05):** Casais ficam em linhas adjacentes ligados por haste vertical exatamente na data do casamento; cada filho exibe borda esquerda espessa (`6px–8px`) e linha SVG por trás das barras na cor exata da união geradora (incluindo Mateus ligado exclusivamente à 2ª união Carlos+Clara); pessoas-raiz sem pais exibem borda esquerda fina neutra (`2px`).
- [ ] **Criterio 2 (Distinção cromática em cruzamentos — BR08):** O motor de layout detecta interseções geométricas entre segmentos de conectores SVG de uniões distintas (`marriageIdA !== marriageIdB`). Sempre que duas linhagens que se cruzam tiverem cores visualmente próximas (abaixo de distância cromática mínima), a segunda linhagem recebe deslocamento cromático determinístico que garante distinção clara — refletindo a mesma cor ajustada no conector SVG, na borda esquerda dos filhos dessa união e na legenda de casais (respeitando `colorOverride` já distinto).
- [ ] **Criterio 3 (Sogros recolhidos e expansão dinâmica — FR08):** Pais de cônjuges (ex.: João Lima e Rosa Teixeira, pais de Beatriz) iniciam recolhidos por padrão sob o botão discreto `+ Ver pais de Beatriz`; ao expandir, o canvas cresce dinamicamente e renderiza os ascendentes e seus conectores coloridos sem colisão cromática com linhas cruzadas.
- [ ] **Criterio 4 (Modo foco com avós/netos e genros/noras atenuados — FR08):** Ativar foco (hover ou clique no ícone de foco) em uma pessoa destaca toda a sua linhagem vertical direta (pais, avós, bisavós… + cônjuge(s) da pessoa focada + filhos, netos, bisnetos…) e os conectores correspondentes, atenuando os demais ramos em `opacity: 0.22`. Ao focar em um avô/avó (ex.: Antônio), os netos e as linhas conectoras até eles permanecem destacados enquanto genros/noras (Beatriz, Clara, Roberto) permanecem atenuados (`opacity: 0.22`).
- [ ] **Criterio 5 (Cobertura Vitest — NFR03):** Testes unitários cobrem detecção de interseção entre linhas conectoras, diferenciação cromática `BR08`, expansão/recolhimento de sogros e algoritmo `lineage()` com avós/netos sem incluir genros/noras.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Lógica pura de layout/geometria/cores e renderização SVG local.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Regra `BR08` e `FR08` já detalhadas em `docs/requirements/arvore-crono-genealogica-asherah.md` e verificáveis por testes unitários determinísticos.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem boundary externo.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/utils/colorMix.ts`, `frontend/src/utils/timelineLayout.ts`, `frontend/src/utils/timelineLayout.test.ts`, `frontend/src/App.tsx`
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Base visual em `examples/figma/arvoreCronoGenealogica.zip`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `frontend/src/utils/colorMix.ts` (distância cromática / ajuste de matiz), `frontend/src/utils/timelineLayout.ts` (geometria de conectores, detecção de cruzamentos `BR08`, resolução de mapa de cores efetivas por casamento, `lineage()`), `frontend/src/App.tsx` (renderização SVG, bordas herdadas, legenda e destaque no foco)
- **APIs necessarias:** Nenhuma
- **Database changes:** N/A
- **Referencias do modelo de dados:** `Person.lateral`, `Person.parentMarriageId`, `Marriage.colorOverride`
- **Erros observaveis esperados:** N/A

### Dependencias

- [ ] `US-001` e `US-002` concluídas

### Consideracoes de Performance

- Detecção de cruzamentos entre segmentos ortogonais é `O(E²)` sobre o número de conectores visíveis (dezenas em árvores familiares), executando em < 1 ms por recálculo de layout.

---

## Plano de Testes

### Testes Unitarios (Vitest)

- [ ] Dois conectores ortogonais de uniões diferentes com cores idênticas/próximas que se cruzam recebem cores efetivas com separação cromática acima do limiar mínimo.
- [ ] Dois conectores que NÃO se cruzam mantêm intacta a cor original de `mixPigmentColors`.
- [ ] Com sogros recolhidos, `João Lima` e `Rosa Teixeira` ficam fora de `layout.rows`; ao incluir Beatriz em `expanded`, ambos aparecem no layout.
- [ ] `lineage(antonioId, seed)` inclui Antônio, Helena, Carlos, Mariana, Eduardo, Lucas, Sofia, Mateus, Rafael e Isabela, e **NÃO** inclui Beatriz, Clara, Roberto, João Lima nem Rosa Teixeira.
- [ ] `lineage(lucasId, seed)` inclui Lucas, Carlos, Beatriz, Antônio e Helena (e inclui João Lima e Rosa Teixeira quando visíveis).

### Testes de Integracao

- [ ] `vitest run` e `vite build` passando.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Expandir `+ Ver pais de Beatriz` no navegador e inspecionar visualmente todos os cruzamentos de linhas conectoras e a consistência com a legenda e bordas esquerdas.
- [ ] Ativar modo foco em `Antônio Nogueira` e confirmar visualmente que netos e suas linhas ficam destacados enquanto Beatriz, Clara e Roberto permanecem atenuados (`opacity: 0.22`).

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

*A detalhar no `/scrumaidev-sprint-planning` e em `docs/tasks/breakdown_US-003.md`.*

---

## IA Insights

### Sugestoes de Implementacao

- Centralizar a resolução de cor efetiva de cada casamento (`effectiveMarriageColors: Map<string, string>`) dentro do resultado de `makeLayout()` para que `App.tsx`, `LifeBar` (borda esquerda e segmentos), conectores SVG e legenda leiam exatamente a mesma fonte de verdade — evitando qualquer dessincronia visual.
- No destaque de conectores durante o modo foco em um avô, destacar o conector de um filho/neto sempre que o **filho/neto destino** estiver em `highlighted` e ao menos um dos pais daquela união também estiver em `highlighted` (assim o conector até o neto acende mesmo com o genro/nora atenuado!).

### Riscos Identificados

- Garantir que `effectiveMarriageColors` não altere indevidamente a cor de barras/casamentos quando não há cruzamento geométrico entre suas linhas.

### Alternativas Consideradas

- Alterar apenas o traço do conector sem refletir na borda do filho ou na legenda foi descartado porque quebraria a correspondência visual "linha do casamento = borda esquerda do filho = legenda".

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Decisao sobre Spec governada foi registrada
- [ ] Decisao sobre Contract governado foi registrada
- [ ] Nivel ScrumAIDev foi registrado
- [ ] Testes unitarios com cobertura adequada (`vitest run`)
- [ ] Build passando (`vite build`)
- [ ] Verificacao visual no navegador dos cruzamentos e do modo foco
- [ ] Code review aprovado
- [ ] Aprovacao do Product Owner
