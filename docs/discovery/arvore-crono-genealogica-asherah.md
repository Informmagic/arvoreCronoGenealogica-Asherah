# Discovery — Árvore Crono-Genealógica - Asherah

**Status:** PROBLEM_READY
**Classificacao de Processo:** NORMAL PROCESS
**Origem:** hibrido (especificacao detalhada do usuario + prototipo funcional Figma Make em `examples/figma/arvoreCronoGenealogica.zip`)

## Intent
Criar e disponibilizar o aplicativo web interativo **Árvore Crono-Genealógica - Asherah** (em português do Brasil, datas `DD/MM/AAAA`), unindo uma árvore genealógica horizontal a uma linha do tempo proporcional em escala cronológica (estilo gráfico de Gantt genealógico), adotando o protótipo funcional exportado do Figma Make (`copia_integral_frontend`) como base primária de interface e garantindo fidelidade integral às regras de mistura subtrativa de cores, eventos nucleares, conectores, ramos recolhíveis e persistência desacoplada pronta para nuvem.

## Problem
Árvores genealógicas tradicionais mostram vínculos familiares sem dimensão temporal proporcional, dificultando enxergar contemporaneidade entre gerações, duração de uniões, viuvez, separações, recasamentos e herança visual de linhagens ao longo do tempo — enquanto ferramentas de linha do tempo comuns não representam parentesco, uniões conjugais nem o controle visual de cruzamentos (como sogros/ascendentes laterais).

## Users / Stakeholders relevantes
- **Pesquisador / mantenedor familiar (usuário principal):** cadastra pessoas, casamentos, separações e ascendentes, navega visualmente pelas gerações e exporta/importa snapshots JSON.
- **Membros da família (leitores/exploradores):** visualizam a cronologia familiar, usam zoom temporal, foco de linhagem e expansão de ramos de sogros sem poluição visual.
- **Mantenedor técnico (evolução futura):** precisa de uma camada de repositório (`TreeRepository`) já desacoplada e com modelo relacional (UUIDs e FKs explícitas) para migração futura de `LocalStorage` para banco em nuvem (PostgreSQL / Supabase / Aiven).

## Current Situation
- O repositório `arvoreCronoGenealogica` acabou de ser inicializado com a estrutura do framework **ScrumAIDev** (Nível 0, sem backlog nem sprint ativa).
- Existe um protótipo funcional completo exportado do **Figma Make** armazenado em `examples/figma/arvoreCronoGenealogica.zip` (React 19, TypeScript, Vite 8, Tailwind CSS v4), já estruturado em `src/App.tsx`, `src/components/TreePanels.tsx`, `src/components/Icons.tsx`, `src/services/treeRepository.ts`, `src/utils/colorMix.ts` e `src/utils/timelineLayout.ts`.
- Ainda não houve extração/integração desse código para `frontend/`, validação automatizada de build/regras de negócio nem auditoria item a item contra os 7 blocos da especificação do usuário.

## Desired Outcome
- Aplicativo web desktop-first em `frontend/`, fiel ao protótipo do Figma (`copia_integral_frontend`), ajustando hexadecimais pontuais quando necessário para conformidade com a especificação e garantindo legibilidade visual sem ambiguidade entre linhagens, executável localmente com build limpo e testes unitários das regras críticas de domínio.
- Todas as regras obrigatórias verificadas de ponta a ponta:
  - Mistura subtrativa RYB (`mixPigmentColors`), desbotamento HSL em viuvez/separação, recasamento usando cor base original e contraste automático (`getReadableTextColor`).
  - Barras proporcionais à régua cronológica sticky, borda esquerda espessa herdada do casamento dos pais, restrição estrita de marcos nucleares dentro da barra e rótulo externo quando a barra for curta.
  - Conectores SVG coloridos por união específica — **com garantia de que linhas conectoras de linhagens diferentes que se cruzem apresentem cores visivelmente distintas** para evitar confusão visual —, ramo de sogros recolhido por padrão (`+ Ver pais de [Nome]`), modo foco/destaque (`opacity: 0.22`) e painel lateral direito (drawer).
  - Modais de cadastro em tempo real, Importar/Exportar JSON, persistência via `TreeRepository` (`LocalStorageRepository`) e família-exemplo de 3 gerações pré-carregada demonstrando todos os cenários.

## Success Criteria
- O frontend copiado integralmente de `examples/figma/arvoreCronoGenealogica.zip` para `frontend/` instala dependências, compila (`build`), passa na suíte de testes unitários e roda localmente sem erros.
- Paridade visual preservada em relação ao artefato Figma (`copia_integral_frontend`), com ajustes de hexadecimais apenas onde necessário para aderência à especificação e distinção visual.
- Mistura RYB produz resultados esperados nos pares canônicos (Azul+Amarelo → Verde, Vermelho+Amarelo → Laranja, Azul+Vermelho → Roxo), com contraste legível (`#0F172A` ou `#FFFFFF`) e desbotamento HSL dentro da faixa esperada (`S ~25–35%`, `L ~72–78%`).
- Linhas conectoras de linhagens diferentes que se cruzam no canvas nunca compartilham cor idêntica ou visualmente indistinguível, preservando leitura inequívoca de qual união gera cada filho.
- Todos os fluxos de CRUD (adicionar/editar/excluir pessoa, registrar casamento com preview ao vivo, registrar separação, vincular ascendentes, importar/exportar JSON) persistem em `LocalStorageRepository` e atualizam o canvas dinamicamente.
- Os dados pré-carregados das 3 gerações (Antônio & Helena, Carlos/Beatriz/Clara, Mariana & Roberto, Eduardo, netos e sogros João Lima & Rosa Teixeira recolhidos) demonstram todas as regras sem cruzamentos ambíguos nem sobreposição de texto.

## Scope

### IN
- Adoção integral do frontend exportado do Figma Make (`examples/figma/arvoreCronoGenealogica.zip`) em `frontend/`, mantendo paridade visual máxima (`copia_integral_frontend`).
- Auditoria e eventual ajuste de conformidade contra os 7 blocos da especificação:
  1. Layout editorial desktop-first, cabeçalho sticky, régua cronológica sticky com linha "Hoje", zoom temporal (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`) e canvas bidirecional com drag-to-pan.
  2. Motor de cores em `src/utils/colorMix.ts` (`mixPigmentColors` RYB, `fadeColor` HSL e `getReadableTextColor`) + gradientes segmentados nas barras (solteiro, casamento, viuvez, separação, recasamento).
  3. Anatomia da barra, borda esquerda espessa (`6px–8px`) na cor do casamento dos pais, restrição estrita de marcos nucleares internos, fallback de texto à direita em barras curtas e drawer lateral completo.
  4. Conectores SVG na cor da união específica (com salvaguarda para que linhas de linhagens diferentes que se cruzem tenham cores distintas), sogros recolhidos por padrão (`+ Ver pais de [Nome]`) e modo de foco/destaque da linhagem direta.
  5. Modais de cadastro (`+ Adicionar Pessoa`, `+ Registrar Casamento` com preview ao vivo, `Registrar Separação`), Importar/Exportar JSON e contrato assíncrono `TreeRepository` com `LocalStorageRepository`.
  6. Massa de dados inicial completa de 3 gerações (15 pessoas e 5 casamentos, incluindo sogros recolhidos de Beatriz).
- Suíte de **testes unitários** cobrindo regras puras críticas (`colorMix.ts`, `timelineLayout.ts`, `treeRepository.ts`, eventos nucleares e distinção de cores em cruzamentos de linhagens) + build TypeScript/Vite limpo.
- Inicialização do repositório Git local configurado para `https://github.com/Informmagic/arvoreCronoGenealogica-Asherah`, seguindo fluxo de branches temáticas da Regra 2.

### OUT
- Backend customizado (`backend/`), API REST/GraphQL ou servidor de autenticação nesta primeira iniciativa.
- Persistência real em banco em nuvem (PostgreSQL / Supabase / Aiven) e sincronização multi-dispositivo nesta fase (apenas contrato `TreeRepository` pronto para essa migração).
- Redesign visual ou simplificação estética do layout já entregue no ZIP do Figma Make (proibido sem anuência explícita).
- Otimização dedicada para telas mobile (design é explicitamente desktop-first).

### LATER
- Implementação de `SupabaseTreeRepository` ou `PostgresApiTreeRepository` usando a interface `TreeRepository` já definida, com migrations em `database/`.
- Autenticação, controle de acesso por família e compartilhamento colaborativo/somente leitura.
- Exportação visual da árvore em PNG/SVG/PDF e suporte a formato GEDCOM.
- Suporte avançado a eventos não-nucleares opcionais via filtro, ou modo de impressão/pôster.

## Constraints / Feasibility
- **Paridade Figma + ajuste pontual de hexadecimais (Regra 12 ScrumAIDev + decisão do usuário):** `copia_integral_frontend` a partir de `examples/figma/arvoreCronoGenealogica.zip`, com permissão explícita para ajustar hexadecimais quando necessário e prioridade para garantir que linhas de linhagens diferentes que se cruzem possuam cores distintas.
- **Stack do artefato Figma:** React 19, TypeScript 5.7, Vite 8.1, Tailwind CSS v4 (com `pnpm-lock.yaml` presente no ZIP). Adição de dependência de teste (ex.: `vitest`) será proposta formalmente antes da instalação (Regra 6).
- **Localização e formato:** Português do Brasil (`pt-BR`) e datas exibidas/digitadas estritamente em `DD/MM/AAAA` com `tabular-nums`.
- **Arquitetura limpa obrigatória:** separação mantida entre `src/utils/colorMix.ts`, `src/utils/timelineLayout.ts`, `src/services/treeRepository.ts` e componentes visuais.
- **Ambiente Git:** repositório Git local inicializado na branch temática `chore/01-init-scrumaidev`, com `origin` apontando para `https://github.com/Informmagic/arvoreCronoGenealogica-Asherah` (sem commit direto em `main`).

## Assumptions
- `[ASSUMPTION]` A linha de "Hoje" deve refletir a data atual real do sistema (2026 no ambiente atual, usando `localToday()`), e não uma data fixa hardcoded, garantindo longevidade da aplicação.
- `[ASSUMPTION]` A distinção de cores em cruzamentos de linhagens deve preservar a semântica da mistura RYB sempre que possível (ajustando matiz/luminosidade ou diferenciando a cor de uma das linhagens cruzadas quando duas uniões distintas convergirem para cores muito próximas).
- `[ASSUMPTION]` A persistência inicial usará exclusivamente `LocalStorageRepository` + Importar/Exportar JSON, sem criar pastas `backend/` ou `database/` nesta primeira entrega.
- `[ASSUMPTION]` A ferramenta de pacotes no frontend poderá usar `pnpm` (conforme `pnpm-lock.yaml` do ZIP) ou `npm` caso `pnpm` não esteja disponível no ambiente local.

## Risks
- **Risco de colisão cromática em cruzamentos de linhagens:** nos próprios dados-semente, há pares de uniões que produzem famílias de cor parecidas pela mistura RYB (ex.: Antônio+Helena e João+Rosa ambos resultando em Verde; Carlos+Clara e Mariana+Roberto ambos resultando em Roxo). Caso suas linhas conectoras se cruzem no canvas, será necessário mecanismo objetivo de diferenciação cromática (e cobertura por teste unitário).
- **Risco de divergência sutil entre o ZIP Figma Make e os 7 blocos do prompt:** o protótipo já implementa quase toda a especificação, mas pode haver detalhes pontuais a validar (ex.: hexadecimais `#F8FAFC`/`#E2E8F0`, largura exata de `6px–8px` da borda esquerda, cobertura completa de marcos nucleares, fluxo de vincular ascendentes via modal).
- **Risco de compatibilidade de tooling local:** `package.json` do ZIP usa Vite 8 (`^8.1.7`) e React 19, exigindo versão compatível de Node.js e compatibilidade do runner de testes unitários escolhido.

## Open Questions
- Nenhuma pergunta bloqueante aberta (todas as 3 decisões da rodada inicial foram respondidas pelo usuário).

## Review & Adjust

- [x] Usuario revisou a proposta inicial e respondeu às decisões abertas
- [x] Alteracoes solicitadas foram incorporadas
- [x] Aprovação explícita final do usuário para fechar `Gate G0 — PROBLEM READY`
- [x] Nao existem perguntas bloqueantes abertas

### User adjustments
- **Decisão 1 (Cores e cruzamentos):** Permitido ajustar hexadecimais quando necessário; prioridade absoluta para que linhas conectoras de diferentes linhagens que se cruzem tenham cores distintas, evitando confusão visual.
- **Decisão 2 (Git):** Inicializar Git local e preparar commits para `https://github.com/Informmagic/arvoreCronoGenealogica-Asherah`.
- **Decisão 3 (Testes):** Incluir testes unitários no escopo da entrega.

## Gate G0 — PROBLEM READY

**Status:** APPROVED

**Aprovado pelo usuario:** sim
