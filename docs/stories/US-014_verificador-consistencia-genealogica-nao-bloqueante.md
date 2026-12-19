# User Story: [US-014] Verificador de Consistência Genealógica Não Bloqueante

**Epic:** EPIC-004 — Identidade Genealógica, Inteligência Cronológica & Build Otimizado (Onda 1)  
**GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)  
**GitHub US Issue:** [#20](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/20)  
**Prioridade:** Media  
**Story Points:** 3  
**Sprint:** Sprint 03  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar digitando dezenas de datas históricas  
**Eu quero** receber alertas discretos e clicáveis quando houver inconsistências cronológicas prováveis na árvore (como filho nascido antes dos pais, casamento muito jovem ou pessoa viva com mais de 115 anos)  
**Para que** eu identifique e corrija erros de digitação rapidamente sem ter meu trabalho bloqueado  

### Contexto Adicional

Inspirado no *Consistency Checker* do MyHeritage e *Data Problems* do FamilySearch. Implementado em módulo puro `frontend/src/utils/consistencyChecker.ts` e exposto na toolbar do canvas como um botão/badge discreto (ex.: ícone de alerta com contagem; verde/neutro quando `0`), preservando 100% do cabeçalho compacto e `ROW = 39px` (`NFR17`).

**Requisitos rastreados:** `FR24`, `FR33`, `BR18`, `BR19`, `BR24`, `NFR17`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Regras de detecção):** `checkTreeConsistency(people, marriages, todayIso)` detecta e classifica por severidade (`warning` / `info`) os seguintes casos:
  1. Filho nascido antes ou menos de 12 anos após o nascimento de pai ou mãe;
  2. Genitor com mais de 55 anos (ou pai > 75 anos / mãe > 55 anos — regra clara para qualquer genitor > 55 anos com texto contextual) no nascimento de um filho;
  3. Filho nascido após o óbito de um dos pais (tolerando até 10 meses pós-óbito apenas quando indicado ou alertando claramente `nascido após o óbito de [Genitor]`);
  4. Casamento ou união estável com idade inferior a 14 anos ou após o óbito de um dos cônjuges *(nunca dispara falso alerta de casamento para `relacionamento_nao_conjugal`, conforme `BR24`)*;
  5. Pessoa marcada como "em vida" com mais de 115 anos em relação a hoje;
  6. Separação com data igual ou anterior à data do casamento (caso apareça em importação legada).
- [ ] **Criterio 2 (Não bloqueante — `BR18`):** Alertas genealógicos nunca impedem salvar ou visualizar pessoas/casamentos (apenas as `CHECK` constraints estritas de `BR11` seguem bloqueantes).
- [ ] **Criterio 3 (Interface discreta e acionável):** Toolbar exibe botão compacto de consistência com badge numérico (quando `> 0`); ao clicar, abre popover/painel com lista clara em `pt-BR` onde clicar em qualquer alerta fecha o popover, centraliza/seleciona a pessoa e abre sua ficha para correção imediata.
- [ ] **Criterio 4 (Família-exemplo limpa):** A família-exemplo padrão de 3 gerações (`Família Nogueira`) apresenta **0 alertas** de consistência.
- [ ] **Criterio 5 (Cobertura Vitest):** `frontend/src/utils/consistencyChecker.test.ts` valida cada uma das 6 categorias de anomalia, o caso limpo (Família Nogueira = 0 alertas) e o comportamento com datas aproximadas.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Motor puro de análise client-side + popover na toolbar, sem alteração de banco ou API.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Regras enumeradas em `FR24` e `BR18`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem alteração de boundary.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/utils/consistencyChecker.ts`, `frontend/src/utils/consistencyChecker.test.ts`, `frontend/src/components/ConsistencyPopover.tsx`, `frontend/src/App.tsx`.
- **Task Issues previstas:** N/A

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `consistencyChecker.ts` (puro), `ConsistencyPopover.tsx` (UI limpa no padrão editorial `#F8FAFC`) e botão discreto na barra de zoom/controles em `App.tsx`.

### Dependencias

- [ ] `US-011` (`partialDate.ts` para comparar datas parciais com segurança).

### Consideracoes de Performance

- Executado em `useMemo([people, marriages])` em `O(P + M)`, levando `< 1 ms` mesmo para 200+ pessoas.

---

## Plano de Testes

### Testes Unitarios

- [ ] `consistencyChecker.test.ts`: 0 alertas na massa inicial; detecção de cada uma das 6 regras; navegação por IDs de pessoa/casamento presentes em cada alerta.

### Testes Manuais

- [ ] Criar uma data anômala (ex.: nascimento em 1890 sem óbito → > 115 anos), conferir o badge na toolbar, clicar no alerta e confirmar abertura imediata da ficha da pessoa.

---

## Tasks (Breakdown)

- [ ] **[TASK-014.1]** Implementar `frontend/src/utils/consistencyChecker.ts` + testes Vitest.
- [ ] **[TASK-014.2]** Criar `frontend/src/components/ConsistencyPopover.tsx` e integrar botão compacto na toolbar de `App.tsx` com navegação direta para a ficha.

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Família-exemplo com 0 alertas e todas as 6 regras cobertas por testes Vitest
- [ ] Sem aumento de altura do cabeçalho nem impacto em `ROW = 39px`
- [ ] `typecheck`, `test` e `build` passando
- [ ] Aprovacao do Product Owner
