# User Story: [US-018] Calculadora de Parentesco em pt-BR e Tempo de Convivência

**Epic:** EPIC-005 — Memória Visual Segura (Supabase Storage), Busca, Parentesco & Contexto Histórico (Onda 2)  
**GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)  
**GitHub US Issue:** [#26](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/26)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 04  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar explorando gerações distantes  
**Eu quero** selecionar quaisquer duas pessoas da árvore para descobrir imediatamente o grau de parentesco em português, o caminho genealógico passo a passo e quantos anos elas conviveram simultaneamente  
**Para que** eu compreenda laços familiares complexos e descubra quais antepassados viveram na mesma época  

### Contexto Adicional

Inspirada no *Relationship Path* do Geni e no cálculo de contemporaneidade do Gramps/Ancestry. Implementada em módulo TypeScript puro `frontend/src/utils/kinship.ts` (zero dependências externas) suportando `parentMarriageId`, `singleParentId` (*filho natural*) e uniões conjugais/não conjugais, com UI limpa em `KinshipModal.tsx`.

**Requisitos rastreados:** `FR27`, `BR17`, `BR19`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Cálculo de parentesco em `pt-BR`):** `calculateKinship(personAId, personBId, data)` encontra o caminho mais curto (BFS) e nomeia em português natural: linha reta (pai/mãe, filho/a, avô/avó, bisavô/bisavó, trisavô, neto/a, bisneto/a), colaterais (irmão/irmã, meio-irmão/meia-irmã, tio/tia, sobrinho/a, tio-avô/tia-avó, primo/a de 1º/2º/Nº grau) e afinidade (cônjuge, ex-cônjuge, sogro/a, genro/nora, cunhado/a), indicando também quando não há vínculo conectado na árvore ou quando existem caminhos múltiplos.
- [ ] **Criterio 2 (Tempo de Convivência simultânea):** `calculateCoexistence(personA, personB, todayIso)` calcula a interseção `[max(birthA, birthB), min(endA, endB)]` retornando período (ex.: `1987–2014`) e duração exata ou aproximada com `~` (ex.: `"Conviveram 26 anos e 7 meses"` ou `"Não viveram na mesma época — diferença de 12 anos"`).
- [ ] **Criterio 3 (Modal interativo com trilha clicável):** `KinshipModal.tsx` acessível pela toolbar do canvas permite escolher Pessoa A e Pessoa B (e inverter rapidamente), exibe o grau de parentesco, o card de convivência e a trilha passo a passo onde clicar em qualquer pessoa abre sua ficha.
- [ ] **Criterio 4 (Cobertura Vitest):** `frontend/src/utils/kinship.test.ts` cobre família-exemplo completa (avô/neto Lucas–Antônio = 26 anos e 7 meses, primos Lucas–Rafael, meio-irmãos Lucas–Mateus, sogros João–Carlos, desconectados, genitor único e datas aproximadas `~`).

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Algoritmo puro de grafo + modal de consulta sem alteração de schema ou API.
- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Touch List preliminar:** `frontend/src/utils/kinship.ts`, `frontend/src/utils/kinship.test.ts`, `frontend/src/components/KinshipModal.tsx`, `frontend/src/App.tsx`.
