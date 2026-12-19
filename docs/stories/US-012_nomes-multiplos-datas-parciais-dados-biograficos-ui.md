# User Story: [US-012] UI de Nomes Múltiplos, Datas Parciais/Aproximadas e Dados Biográficos/Fontes

**Epic:** EPIC-004 — Identidade Genealógica, Inteligência Cronológica & Build Otimizado (Onda 1)  
**GitHub Epic Issue:** [#16](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/16)  
**GitHub US Issue:** [#18](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/18)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 03  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar montando minha árvore  
**Eu quero** cadastrar nome de solteira(o), nome de casada(o), apelido, datas parciais/aproximadas (`~1895`, só o ano, antes/depois), locais, profissão, biografia e fontes documentais, visualizando-os claramente nas barras e na ficha  
**Para que** minha árvore represente com fidelidade a história real de antepassados antigos e modernos  

### Contexto Adicional

Implementa a experiência visual e de formulários sobre o modelo v2 criado na `US-011`, respeitando Q2 = Opção A (nome atual/casada ou preferido na barra, *"nascida(o) [Nome de Solteira]"* no tooltip/ficha e mudança de nome no marco do casamento), `BR17` (datas aproximadas sem inventar dia/mês) e `NFR17` (cabeçalho compacto e `ROW = 39px` intactos).

**Requisitos rastreados:** `FR20`, `FR21`, `FR22`, `FR33`, `BR16`, `BR17`, `BR19`, `BR24`, `NFR17`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente (Q2 = Opção A aprovada no Discovery).

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Nomes múltiplos — Q2 = Opção A):** Modal de adicionar/editar pessoa permite preencher Nome de nascimento (solteira/o), Nome após casamento, Apelido e Preferência de exibição na barra (`Atual/Casada(o)` [padrão], `Nascimento/Solteira(o)` ou `Apelido`). A barra e a lista esquerda exibem o nome resolvido; tooltip e ficha exibem *"nascida(o) [Nome de Solteira]"* quando diferente; modal de casamento permite registrar opcionalmente o novo nome adotado após o casamento.
- [ ] **Criterio 2 (Datas parciais e aproximadas):** Nos campos de nascimento, óbito, casamento e separação, o usuário pode escolher a precisão (`Exata`, `Apenas ano`, `Aproximada (~)`, `Antes de`, `Após`) e informar apenas o ano (`AAAA`) quando não exata. A barra posiciona-se proporcionalmente na régua (`01/07/AAAA`), exibe rótulo formatado (`1912`, `~1895`, `antes de 1940`) e indicação visual discreta (ex.: ponta suave/pontilhada ou `~`) na extremidade aproximada.
- [ ] **Criterio 3 (Locais, profissão, biografia, fontes e filiação real — `FR22` / `FR33`):** Modais e ficha lateral suportam local de nascimento, local de óbito, local do casamento, profissão, notas biográficas, adição/remoção de fontes documentais, vínculo por **genitor único** (*filho natural* / mãe ou pai solo com linha conectora e borda esquerda na cor individual do genitor), **tipo de união** (`Casamento`, `União estável`, `Relação não conjugal / biológica` com data opcional, **sem** misturar a cor da barra dos genitores e com linha conectora tracejada RYB para o filho) e **filiação registral/socioafetiva/adotiva** opcional (`raisedByMarriageId` / `raisedByPersonId`).
- [ ] **Criterio 4 (Preservação visual e de regras):** Cabeçalho compacto de 2 faixas, `ROW = 39px`, mistura RYB, diferenciação de cruzamentos (`BR08`) e marcos estritamente nucleares (`BR06`) permanecem 100% íntegros.
- [ ] **Criterio 5 (Testes e qualidade):** Utilitário de resolução de nome (`resolveDisplayName`) e helpers de formatação/validação de formulários cobertos por testes Vitest; `typecheck` e `build` verdes.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Evolução de UI e validação de formulários sobre o contrato já governado na `US-011`.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Comportamento especificado em `FR20–FR22` e `BR16–BR17`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Consome o contrato v2 entregue na `US-011`.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** `docs/contracts/error_standard.yaml`
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/utils/personNames.ts`, `frontend/src/utils/personNames.test.ts`, `frontend/src/components/TreePanels.tsx`, `frontend/src/App.tsx`, `frontend/src/utils/timelineLayout.ts`.
- **Task Issues previstas:** N/A

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `TreePanels.tsx` (modais de Pessoa/Casamento e ficha lateral), `App.tsx` (barra da linha do tempo, tooltip e coluna de nomes), `timelineLayout.ts` (âncora X para datas parciais via `partialDate.ts`), novo utilitário `personNames.ts`.
- **Database changes:** Nenhum (coberto pela `US-011`).

### Dependencias

- [ ] `US-011` concluída (tipos v2, `partialDate.ts` e repositórios).

### Consideracoes de Performance

- Resolução de nomes e datas parciais executada em funções puras memorizadas (`useMemo`), sem impacto na rolagem do canvas.

---

## Plano de Testes

### Testes Unitarios

- [ ] `personNames.test.ts`: resolução de nome de exibição para `'current'`, `'birth'` e `'nickname'`, fallback quando campos opcionais estão vazios e geração da legenda *"nascida(o) ..."*.
- [ ] `timelineLayout.test.ts`: posicionamento de pessoa com nascimento `year_only`/`approx` sem erro de escala e mantendo `ROW = 39px`.

### Testes Manuais

- [ ] Cadastrar pessoa com nome de solteira + nome de casada e verificar barra, tooltip e ficha.
- [ ] Cadastrar antepassado apenas com ano aproximado (`~1895`) e verificar barra na régua.
- [ ] Adicionar local, profissão, biografia e fonte documental, recarregar a página e confirmar persistência no `Asherah-DB`.

---

## Tasks (Breakdown)

- [ ] **[TASK-012.1]** Criar `frontend/src/utils/personNames.ts` + testes Vitest.
- [ ] **[TASK-012.2]** Atualizar `timelineLayout.ts` e renderização de barras/tooltips em `App.tsx` para nomes resolvidos e pontas de datas aproximadas.
- [ ] **[TASK-012.3]** Evoluir modais de Pessoa e Casamento em `TreePanels.tsx` (nomes, precisão de data, locais, profissão, biografia e fontes).
- [ ] **[TASK-012.4]** Exibir dados biográficos, nomes anteriores e fontes na ficha lateral (drawer).

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Zero regressão em cabeçalho compacto, `ROW = 39px`, RYB e `BR06`/`BR08`
- [ ] Testes Vitest, `typecheck` e `build` passando
- [ ] Aprovacao do Product Owner
