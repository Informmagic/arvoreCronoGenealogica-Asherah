# User Story: [US-019] Busca Rápida com Salto/Foco, Filtros, Estatísticas da Família e Marcos Históricos

**Epic:** EPIC-005 — Memória Visual Segura (Supabase Storage), Busca, Parentesco & Contexto Histórico (Onda 2)  
**GitHub Epic Issue:** [#23](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/23)  
**GitHub US Issue:** [#27](https://github.com/Informmagic/arvoreCronoGenealogica-Asherah/issues/27)  
**Prioridade:** Alta  
**Story Points:** 5  
**Sprint:** Sprint 04  
**Status:** To Do  
**Behavior Change Esperado:** YES  

---

## Historia

**Como** pesquisador familiar navegando por uma árvore com dezenas de pessoas e várias gerações  
**Eu quero** buscar rapidamente qualquer pessoa por nome/solteira/apelido/local com salto automático e foco no canvas, aplicar filtros, consultar estatísticas da família e ativar opcionalmente marcos históricos na régua cronológica  
**Para que** eu encontre informações instantaneamente e enxergue a trajetória da família situada na história do Brasil e do mundo  

### Contexto Adicional

Fecha a **Onda 2 (Sprint 04)** integrando descoberta, análise agregada e contexto histórico sem inflar a altura do cabeçalho compacto nem `ROW = 39px` (`NFR17`).

**Requisitos rastreados:** `FR28`, `FR29`, `BR16`, `BR19`, `NFR17`, `NFR18`.

### Pontos de Esclarecimento

Nenhum ponto pendente.

---

## Criterios de Aceitacao

- [ ] **Criterio 1 (Busca rápida com salto e foco — `BR16`):** Campo compacto de busca na toolbar encontra pessoas por nome atual, nome de nascimento/solteira(o), nome de casada(o), apelido ou local de nascimento/óbito (ignorando acentos/maiúsculas); ao selecionar um resultado, o canvas rola suavemente até a barra da pessoa e ativa o modo foco.
- [ ] **Criterio 2 (Filtros rápidos não destrutivos):** Filtros compactos permitem destacar/filtrar pessoas (`Todos`, `Em vida`, `Falecidos`, `Com alertas`) sem perder o contexto estrutural nem corromper o layout.
- [ ] **Criterio 3 (Painel de Estatísticas da Família):** `familyStats.ts` + `FamilyStatsModal.tsx` exibem total de pessoas (vivos vs. falecidos), distribuição por geração, longevidade média, pessoa mais longeva, idade média ao casar e idade média dos pais no 1º filho.
- [ ] **Criterio 4 (Faixa opcional de Marcos Históricos na régua — `FR28` / `A10`):** Toggle discreto **`História`** na toolbar exibe uma faixa fina integrada na régua superior com ~20 eventos marcantes do Brasil e do mundo (1850–2026 — incluindo Lei do Ventre Livre 1871, Abolição 1888, Proclamação da República 1889, 2ª Guerra 1945, Brasília 1960, Constituição 1988, Plano Real 1994, Pandemia 2020) com tooltip explicativo, sem sobrepor as barras da família.
- [ ] **Criterio 5 (Cobertura Vitest):** `familyStats.test.ts` e testes de busca/filtro cobrem acentuação, busca por nome de solteira/apelido/local, estatísticas da Família Nogueira e filtragem dos marcos históricos no intervalo visível.

---

## Governanca e Rastreabilidade

- **Nivel ScrumAIDev:** 1
- **Justificativa do nivel:** Módulos puros de busca/estatísticas/contexto histórico e controles compactos na UI, sem alteração de banco ou API.
- **US exige Spec governada?** Nao
- **US exige Contract governado?** Nao
- **Touch List preliminar:** `frontend/src/utils/familyStats.ts`, `frontend/src/utils/familyStats.test.ts`, `frontend/src/utils/historicalEvents.ts`, `frontend/src/components/FamilyStatsModal.tsx`, `frontend/src/App.tsx`.
