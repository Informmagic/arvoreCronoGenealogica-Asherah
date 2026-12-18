# User Story: [US-001] Adoção integral do frontend Figma Make, régua sticky, navegação e massa inicial de 3 gerações

**Epic:** EPIC-001 — Base Crono-Genealógica, Motor Cromático e Visualização
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
**GitHub US Issue:** [#3](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/3)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 01
**Status:** Done
**Behavior Change Esperado:** YES

---

## Historia

**Como** pesquisador familiar
**Eu quero** abrir o aplicativo web "Árvore Crono-Genealógica - Asherah" em `frontend/` com cabeçalho fixo, régua cronológica sticky sincronizada (com linha "Hoje"), controles de zoom/drag-to-pan, barras proporcionais (`DD/MM/AAAA`) e a família-exemplo de 3 gerações pré-carregada
**Para que** eu possa navegar visualmente pela linha do tempo genealógica desde o primeiro acesso com paridade fiel ao protótipo do Figma.

### Contexto Adicional

Esta story é o **primeiro vertical slice executável** do projeto. Ela parte integralmente do artefato exportado em `examples/figma/arvoreCronoGenealogica.zip` (`copia_integral_frontend`), configura o runner `vitest` (aprovado pela Regra 6) e assegura conformidade editorial (`#F8FAFC` / `#E2E8F0`), build limpo e tipagem estrita.

**Rastreabilidade de Requirements:** `FR01`, `FR02`, `FR03`, `FR11`, `NFR01`, `NFR02`, `NFR04`, `NFR05`.

### Paridade com Figma
- **Existe correspondência visual direta?** Sim
- **Arquivos no ZIP:** `index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `src/components/Icons.tsx`, `src/components/TreePanels.tsx`, `src/services/treeRepository.ts`, `src/utils/colorMix.ts`, `src/utils/timelineLayout.ts`
- **Expectativa da story:** `paridade_exata` com ajustes pontuais de hexadecimais (`#F8FAFC` no fundo editorial e `#E2E8F0` nas linhas de grade verticais) conforme decisão aprovada do usuário
- **Modo de implementação:** `copia_integral_frontend`

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [x] **Criterio 1 (Cópia integral Figma):** O código de `examples/figma/arvoreCronoGenealogica.zip` é extraído integralmente para `frontend/` sem recriação manual da UI, preservando a arquitetura modular (`src/utils/colorMix.ts`, `src/utils/timelineLayout.ts`, `src/services/treeRepository.ts` e componentes visuais).
- [x] **Criterio 2 (Layout editorial e cabeçalho sticky):** O fundo claro utiliza `#F8FAFC`, as linhas de grade verticais usam `#E2E8F0`, datas usam `DD/MM/AAAA` com `font-variant-numeric: tabular-nums` e o cabeçalho superior fixo exibe título "Árvore Crono-Genealógica - Asherah", controles de zoom (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`), `+ Adicionar Pessoa`, `+ Registrar Casamento`, alternador de legenda de casais e `Importar/Exportar JSON`.
- [x] **Criterio 3 (Régua sticky e canvas bidirecional):** A régua cronológica fica fixa no topo durante a rolagem vertical, sincroniza exatamente com a rolagem horizontal, cobre do menor nascimento (`-5 anos`) até o ano mais recente/atual (`+5 anos`), exibe a linha vertical discreta "Hoje" e suporta drag-to-pan e expansão automática nos dois eixos.
- [x] **Criterio 4 (Anatomia das barras e texto em barras curtas):** Cada barra começa na data de nascimento e termina no óbito (borda direita sólida fechada) ou em "Hoje" (borda direita aberta/tracejada se viva); quando o texto não couber dentro da barra (ex.: Mateus nascido em 2018 ou zoom distante), nome e intervalo são posicionados imediatamente à direita da barra sem corte nem sobreposição.
- [x] **Criterio 5 (Massa inicial de 3 gerações):** No primeiro acesso (`LocalStorage` vazio), a árvore exibe as 15 pessoas e 5 casamentos pré-carregados (Antônio & Helena; Carlos, Beatriz, Clara; Mariana & Roberto; Eduardo; netos Lucas, Sofia, Mateus, Rafael e Isabela; e sogros João Lima & Rosa Teixeira cadastrados e recolhidos).
- [x] **Criterio 6 (Build e Vitest configurados):** `frontend/` instala dependências com `vitest` em `devDependencies`, passa em `tsc --noEmit` / `vite build` sem erros e executa `vitest run` com teste base de escala/régua passando.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Comportamento observável de frontend/domínio sem API HTTP ou backend customizado.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** US nao exige Spec separada pois os requisitos detalhados e critérios de paridade já estão estabilizados em `docs/requirements/arvore-crono-genealogica-asherah.md` e no ZIP do Figma.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** US nao exige Contract pois não expõe API HTTP, webhook ou integração externa nesta etapa (apenas persistência local).
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/**`, `docs/context.md`, `docs/project_manifest.md`
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Protótipo navegável de referência em `examples/figma/arvoreCronoGenealogica.zip`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `frontend/src/App.tsx`, `frontend/src/index.css`, `frontend/src/utils/timelineLayout.ts`, `frontend/src/services/treeRepository.ts`, `frontend/package.json`
- **APIs necessarias:** Nenhuma (local-first)
- **Database changes:** N/A (`LocalStorage` inicial)
- **Referencias do modelo de dados:** Interfaces `Person`, `Marriage`, `NuclearEvent` em `frontend/src/services/treeRepository.ts`
- **Erros observaveis esperados:** N/A nesta story

### Dependencias

- [ ] `vitest` em `devDependencies` (aprovado pelo usuário — Regra 6)

### Consideracoes de Performance

- Evitar recálculos desnecessários de layout em eventos de rolagem/drag; usar `ResizeObserver` e SVG leve para grade e conectores.

---

## Plano de Testes

### Testes Unitarios (Vitest)

- [ ] `makeLayout` calcula intervalo `[menorNascimento - 5, maiorAno + 5]`, posição `todayX` e ticks coerentes por nível de zoom (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`).
- [ ] `formatDate` converte `YYYY-MM-DD` para `DD/MM/AAAA`.
- [ ] Massa inicial (`seed`) contém exatamente as 15 pessoas e 5 casamentos esperados com datas e vínculos corretos.

### Testes de Integracao

- [ ] `vite build` e `tsc --noEmit` executam com código de saída 0.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Abrir no navegador desktop, testar todos os 4 controles de zoom, rolagem horizontal/vertical sincronizada da régua, drag-to-pan e legibilidade do rótulo de Mateus (barra curta).
- [ ] Verificar navegação por teclado (`focus-visible`) no cabeçalho e nas barras.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

Detalhado e concluído em [breakdown_US-001.md](../tasks/breakdown_US-001.md) (`TASK-001` a `TASK-004`).

---

## IA Insights

### Sugestoes de Implementacao

- Inspecionar os arquivos copiados do ZIP antes de qualquer edição para confirmar se `#F8FAFC` e `#E2E8F0` já estão aplicados ou requerem ajuste mínimo em `src/App.tsx`/`src/index.css`.

### Riscos Identificados

- Compatibilidade entre Vite 8 (`^8.1.7`) e versão do `vitest` instalada em `devDependencies` (escolher versão compatível do `vitest` ou configurar `vitest.config.ts` dedicado se necessário).

### Alternativas Consideradas

- `node --test` foi descartado por decisão do usuário em favor de `vitest` pela integração nativa com Vite/TypeScript.

---

## Definition of Done Checklist

- [x] Codigo implementado conforme criterios de aceitacao
- [x] Decisao sobre Spec governada foi registrada
- [x] Decisao sobre Contract governado foi registrada
- [x] Nivel ScrumAIDev foi registrado
- [x] Testes unitarios com cobertura adequada (`vitest run`)
- [x] Build passando (`vite build` / `tsc --noEmit`)
- [ ] Verificacao visual no navegador confirmando paridade Figma
- [x] Code review aprovado (auto-review técnico concluído)
- [ ] Aprovacao do Product Owner
