# User Story: [US-002] Motor de mistura subtrativa RYB, segmentação conjugal e contraste automático

**Epic:** EPIC-001 — Base Crono-Genealógica, Motor Cromático e Visualização
**GitHub Epic Issue:** [#1](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/1)
**GitHub US Issue:** [#4](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/4)
**Prioridade:** Alta
**Story Points:** 5
**Sprint:** Sprint 01
**Status:** To Do
**Behavior Change Esperado:** YES

---

## Historia

**Como** usuário visualizando a árvore crono-genealógica
**Eu quero** que cada casamento misture as cores individuais por pigmento (RYB), que viuvez e separação façam transição para a cor individual original desbotada e que recasamentos remisturem a partir da cor base original com contraste automático de texto
**Para que** eu consiga distinguir visualmente toda a trajetória conjugal de cada pessoa de forma intuitiva e sempre legível.

### Contexto Adicional

A cor é a principal linguagem visual do domínio: representa identidade individual, união como mistura física de tintas, término como memória desbotada da cor original e nova união como nova mistura a partir da identidade original.

**Rastreabilidade de Requirements:** `FR04`, `BR01`, `BR02`, `BR03`, `BR04`, `BR07`, `NFR03`.

### Paridade com Figma
- **Existe correspondência visual direta?** Sim
- **Arquivos no ZIP:** `src/utils/colorMix.ts`, `src/utils/timelineLayout.ts`, `src/App.tsx`
- **Expectativa da story:** `paridade_exata` com validação/ajuste rigoroso das regras RYB, desbotamento HSL e contraste
- **Modo de implementação:** `copia_integral_frontend` (evolução comportamental e testes sobre a base copiada em `US-001`)

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Mistura subtrativa RYB — BR01):** `mixPigmentColors(hexA, hexB)` produz resultado no quadrante **Verde** para Azul (`#2563EB`) + Amarelo (`#EAB308`), **Laranja** para Vermelho (`#DC2626`) + Amarelo (`#FACC15`) e **Roxo** para Azul (`#2563EB` ou `#0284C7`) + Vermelho (`#DC2626`), sem degradar para cinza como média RGB.
- [ ] **Criterio 2 (Desbotamento HSL — BR02):** `fadeColor(hex)` preserva o matiz da cor individual original com saturação HSL entre `25%` e `35%` e luminosidade HSL entre `72%` e `78%`.
- [ ] **Criterio 3 (Segmentação cronológica e recasamento — FR04, BR03):**
  - Solteiro: barra sólida na cor individual até óbito ou "Hoje" (ex.: Eduardo).
  - Casamento: ambos os cônjuges exibem a mesma cor misturada a partir da data do casamento com transição curta e nítida em `linear-gradient`.
  - Viuvez/separação: transição curta de volta para `fadeColor(corOriginal)` com rótulo discreto "Viuvez" ou "Separação" quando houver largura suficiente e tooltip sempre disponível (ex.: Helena em 05/08/2014; Mariana em 11/02/2020; Carlos e Beatriz em 12/03/2012).
  - Recasamento: Carlos em 10/08/2016 sai do vermelho desbotado e mistura seu **Vermelho original `#DC2626`** com o **Azul original `#2563EB`** de Clara → Roxo.
- [ ] **Criterio 4 (Contraste automático — BR04):** `getReadableTextColor(bgHex)` calcula luminância relativa e retorna `#0F172A` sobre tons claros/amarelos/desbotados e `#FFFFFF` sobre tons médios/escuros.
- [ ] **Criterio 5 (Sugestão de cor de filho — BR07):** `suggestColor` nunca repete a cor individual dos pais nem a dos irmãos da mesma união.
- [ ] **Criterio 6 (Cobertura Vitest — NFR03):** Testes unitários em `frontend/src/utils/colorMix.test.ts` e `frontend/src/utils/timelineLayout.test.ts` validam todos os critérios acima com 100% de aprovação.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Regras puras de domínio e renderização sem boundary de API.
- **US exige Spec governada?** Nao
- **Justificativa da Spec:** Regras `BR01–BR04` e `BR07` já estão especificadas com faixas numéricas e pares canônicos em `docs/requirements/arvore-crono-genealogica-asherah.md`.
- **Spec prevista:** N/A
- **US exige Contract governado?** Nao
- **Justificativa do Contract:** Sem boundary HTTP/externo.
- **Contract previsto:** N/A
- **Padrao de erro aplicavel:** N/A
- **BDD previsto:** N/A
- **Gates opcionais aplicaveis:** N/A
- **Touch List preliminar:** `frontend/src/utils/colorMix.ts`, `frontend/src/utils/colorMix.test.ts`, `frontend/src/utils/timelineLayout.ts`, `frontend/src/utils/timelineLayout.test.ts`, `frontend/src/App.tsx`
- **Task Issues previstas:** N/A

---

## Mockups/Wireframes

Base visual em `examples/figma/arvoreCronoGenealogica.zip`.

---

## Notas Tecnicas

### Arquitetura

- **Componentes afetados:** `frontend/src/utils/colorMix.ts`, `frontend/src/utils/timelineLayout.ts`, `frontend/src/App.tsx`
- **APIs necessarias:** Nenhuma
- **Database changes:** N/A
- **Referencias do modelo de dados:** `Person.color`, `Marriage.colorOverride`, `Marriage.status`
- **Erros observaveis esperados:** N/A

### Dependencias

- [ ] `US-001` concluída

### Consideracoes de Performance

- Funções puras `O(1)` por cor/segmento, sem impacto mensurável de renderização.

---

## Plano de Testes

### Testes Unitarios (Vitest)

- [ ] `mixPigmentColors('#2563EB', '#EAB308')` retorna matiz no intervalo verde (ex.: `85°–165°`).
- [ ] `mixPigmentColors('#DC2626', '#FACC15')` retorna matiz no intervalo laranja (ex.: `15°–50°`).
- [ ] `mixPigmentColors('#2563EB', '#DC2626')` e `mixPigmentColors('#0284C7', '#DC2626')` retornam matiz no intervalo roxo (ex.: `250°–320°`).
- [ ] `fadeColor` retorna HSL com `25% <= S <= 35%` e `72% <= L <= 78%` preservando o matiz original.
- [ ] `getReadableTextColor` retorna `#0F172A` para `#FACC15`, `#EAB308` e cores desbotadas, e `#FFFFFF` para `#2563EB`, `#DC2626` e roxos escuros.
- [ ] `personHistory` gera segmentos corretos para Eduardo (solteiro), Helena (casamento → viuvez), Beatriz (casamento → separação) e Carlos (solteiro → 1º casamento laranja → separação vermelho desbotado → 2º casamento roxo a partir do vermelho original).
- [ ] `suggestColor` evita cores dos pais e irmãos da mesma união.

### Testes de Integracao

- [ ] `vitest run` e `vite build` passando.

### Testes de Contract

- [ ] N/A

### Testes Manuais

- [ ] Conferir visualmente no navegador as barras de Antônio, Helena, Carlos, Beatriz, Clara, Mariana, Roberto e Eduardo, verificando nitidez dos gradientes e contraste dos nomes sobre todos os segmentos.

### BDD / Cenarios de Comportamento

- [ ] N/A

---

## Tasks (Breakdown)

*A detalhar no `/scrumaidev-sprint-planning` e em `docs/tasks/breakdown_US-002.md`.*

---

## IA Insights

### Sugestoes de Implementacao

- Verificar se o texto exibido dentro da barra usa contraste baseado no segmento onde o nome efetivamente está renderizado (ex.: primeiro segmento da barra) e se a legenda de casais também aplica `getReadableTextColor` quando houver texto sobre swatch.

### Riscos Identificados

- Casos em que uma pessoa tem 1º casamento muito cedo na vida (texto atravessando fronteira de gradiente): garantir legibilidade consistente.

### Alternativas Consideradas

- Mistura Kubelka-Munk completa vs. roda RYB em HSL já presente no ZIP — manter a roda RYB enxuta e determinística do ZIP validada pelos pares canônicos.

---

## Definition of Done Checklist

- [ ] Codigo implementado conforme criterios de aceitacao
- [ ] Decisao sobre Spec governada foi registrada
- [ ] Decisao sobre Contract governado foi registrada
- [ ] Nivel ScrumAIDev foi registrado
- [ ] Testes unitarios com cobertura adequada (`vitest run`)
- [ ] Build passando (`vite build`)
- [ ] Code review aprovado
- [ ] Aprovacao do Product Owner
