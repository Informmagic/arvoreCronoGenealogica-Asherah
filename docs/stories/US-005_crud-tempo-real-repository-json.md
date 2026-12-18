# User Story: [US-005] Modais CRUD em tempo real, TreeRepository desacoplado e Importar/Exportar JSON

**Epic:** EPIC-002 — Marcos Nucleares, Interatividade, CRUD e Persistência Desacoplada
**GitHub Epic Issue:** [#2](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/2)
**GitHub US Issue:** [#7](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/7)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 01
**Status:** To Do
**Behavior Change Esperado:** YES

---

## Historia

**Como** mantenedor da árvore genealógica
**Eu quero** adicionar/editar/excluir pessoas, registrar casamentos (com pré-visualização ao vivo da mistura RYB) e separações em tempo real, além de importar e exportar a árvore em JSON por meio de uma camada `TreeRepository` assíncrona desacoplada
**Para que** eu mantenha os dados atualizados localmente com integridade referencial hoje e possa migrar facilmente para banco em nuvem (PostgreSQL / Supabase / Aiven) no futuro.

### Contexto Adicional

Esta story assegura todos os fluxos de escrita em tempo real (modais + validações), a limpeza da interface assíncrona `TreeRepository` com UUIDs/FKs explícitas (`parentMarriageId`, `spouseAId`, `spouseBId`, `status: 'ativo' | 'separado' | 'viuvo'`) e testes unitários completos de persistência, exclusão segura e importação/exportação JSON.

**Rastreabilidade de Requirements:** `FR09`, `FR10`, `BR09`, `NFR02`, `NFR03`.

### Paridade com Figma
- **Existe correspondência visual direta?** Sim
- **Arquivos no ZIP:** `src/components/TreePanels.tsx`, `src/services/treeRepository.ts`, `src/App.tsx`
- **Expectativa da story:** `paridade_exata` preservando a interface dos modais do Figma e garantindo validação robusta de datas, vínculo de ascendentes e importação JSON
- **Modo de implementação:** `copia_integral_frontend` (verificação, eventuais correções de validação e testes Vitest sobre a base copiada em `US-001`)

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Modal `+ Adicionar Pessoa` — FR09):** Permite informar Nome, Data de nascimento (`DD/MM/AAAA`), Data de óbito (opcional), Cor individual inicial (com seletor visual e sugestão automática sem repetir cor de pais/irmãos), vínculo opcional com casamento existente dos pais e opção para vincular/cadastrar ascendentes (como sogros/pais de um cônjuge), atualizando o canvas imediatamente.
- [ ] **Criterio 2 (Modal `+ Registrar Casamento` — FR09):** Permite selecionar Pessoa A, Pessoa B (existente ou criar novo cônjuge inline), Data do casamento e exibe **pré-visualização ao vivo** de `mixPigmentColors(corA, corB)` com opção de ajuste manual (`colorOverride`).
- [ ] **Criterio 3 (Modal `Registrar Separação` — FR09):** Lista casamentos ativos, solicita data da separação (`DD/MM/AAAA`), atualiza o status do casamento para `'separado'` e aplica imediatamente o segmento desbotado a ambos os cônjuges.
- [ ] **Criterio 4 (Validações e integridade referencial — BR09):**
  - Rejeita datas inválidas ou inconsistentes (ex.: óbito anterior ao nascimento, separação anterior ao casamento) com mensagem clara em `pt-BR`.
  - Ao excluir uma pessoa (`deletePerson`), remove seus casamentos associados e limpa `parentMarriageId` dos filhos dessas uniões (zero referências órfãs).
- [ ] **Criterio 5 (`TreeRepository` desacoplado e Importar/Exportar JSON — FR10, BR09, NFR02):**
  - `src/services/treeRepository.ts` expõe interface assíncrona `TreeRepository` (`listAll`, `savePerson`, `saveMarriage`, `deletePerson`, `exportJson`, `importJson`) com implementação `LocalStorageRepository` e modelos `Person`, `Marriage`, `NuclearEvent` usando UUIDs e FKs explícitas.
  - `exportJson` produz JSON válido restaurável por `importJson` sem perda de dados; `importJson` com JSON malformado ou schema inválido falha com mensagem amigável sem corromper os dados salvos no `LocalStorage`.
- [ ] **Criterio 6 (Cobertura Vitest — NFR03):** Testes unitários em `frontend/src/services/treeRepository.test.ts` cobrem `listAll` (com seed inicial e com dados salvos), `savePerson`, `saveMarriage` (com cônjuge existente e novo), separação, `deletePerson` sem órfãos, `exportJson`/`importJson` (sucesso e erro).

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Interface TypeScript local (`LocalStorageRepository`) sem servidor HTTP ou banco remoto nesta fase.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Modelo de dados, métodos de `TreeRepository` e validações já estão especificados em `docs/requirements/arvore-crono-genealogica-asherah.md`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem API HTTP externa; quando migrar para PostgreSQL/Supabase (fase LATER), o contrato HTTP/SQL passará a ser governado no Nível 2+.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/services/treeRepository.ts`, `frontend/src/services/treeRepository.test.ts`, `frontend/src/components/TreePanels.tsx`, `frontend/src/App.tsx`
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Base visual em `examples/figma/arvoreCronoGenealogica.zip`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `frontend/src/services/treeRepository.ts`, `frontend/src/components/TreePanels.tsx`, `frontend/src/App.tsx`
- **APIs necessarias:** Nenhuma (`window.localStorage`, FileReader/Blob para JSON)
- **Database changes:** N/A nesta fase (schema preparado com UUIDs e FKs para futuro PostgreSQL/Supabase)
- **Referencias do modelo de dados:** `Person`, `Marriage`, `NuclearEvent`, `TreeData`, `TreeRepository` em `frontend/src/services/treeRepository.ts`
- **Erros observaveis esperados:** Mensagens em `pt-BR` para data inválida, óbito < nascimento, separação < casamento, JSON malformado ou faltando `people`/`marriages`

### Dependencias

- [ ] `US-001` e `US-002` concluídas

### Consideracoes de Performance

- Operações de `LocalStorageRepository` são assíncronas na assinatura (`Promise<...>`) para paridade direta com futuros adaptadores remotos.

---

## Plano de Testes

### Testes Unitarios (Vitest)

- [ ] `listAll()` retorna a família-exemplo (`seed`) quando `localStorage` está vazio e persiste/recarrega alterações subsequentes.
- [ ] `savePerson()` cria nova pessoa com UUID e atualiza pessoa existente preservando vínculos.
- [ ] `saveMarriage()` registra casamento entre existentes ou criando `newSpouse`, recalculando `status` (`ativo`, `separado`, `viuvo`) corretamente.
- [ ] `deletePerson()` remove a pessoa, remove seus casamentos e desvincula `parentMarriageId` dos filhos sem deixar IDs órfãos.
- [ ] `exportJson()` + `importJson()` realizam round-trip fiel; `importJson('{invalid')` ou payload sem arrays válidos rejeita com erro sem apagar o estado anterior.
- [ ] Validações de data rejeitam óbito anterior ao nascimento e separação anterior ao casamento.

### Testes de Integracao

- [ ] `vitest run` e `vite build` passando.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Testar no navegador todos os modais: criar pessoa vinculada a casamento existente, vincular ascendentes (sogros), registrar casamento com preview ao vivo e `colorOverride`, registrar separação, excluir pessoa, exportar JSON, alterar árvore e reimportar o JSON exportado.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

*A detalhar no `/scrumaidev-sprint-planning` e em `docs/tasks/breakdown_US-005.md`.*

---

## IA Insights

### Sugestoes de Implementacao

- Auditar em `TreePanels.tsx` se o fluxo de "vincular ascendentes" a partir de `+ Adicionar Pessoa` ou do drawer está presente e intuitivo; se houver lacuna no ZIP, adicioná-lo mantendo a estética exata dos modais existentes.
- Permitir injetar um objeto `Storage` (com default `window.localStorage`) no construtor de `LocalStorageRepository` para facilitar testes unitários limpos e isolados em `vitest`.

### Riscos Identificados

- Importação de JSON com referências quebradas (`parentMarriageId` ou `spouseAId`/`spouseBId` inexistentes): sanitizar ou rejeitar explicitamente na importação para evitar crashes no `makeLayout()`.

### Alternativas Consideradas

- IndexedDB foi descartado por desnecessária complexidade frente ao requisito explícito de `LocalStorageRepository` no protótipo inicial.

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Decisao sobre Spec governada foi registrada
- [ ] Decisao sobre Contract governado foi registrada
- [ ] Nivel ScrumAIDev foi registrado
- [ ] Testes unitarios com cobertura adequada (`vitest run`)
- [ ] Build passando (`vite build`)
- [ ] Verificacao manual de todos os modais e Importar/Exportar JSON no navegador
- [ ] Code review aprovado
- [ ] Aprovacao do Product Owner
