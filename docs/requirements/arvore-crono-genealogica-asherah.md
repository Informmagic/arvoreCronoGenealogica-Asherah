# Requirements — Árvore Crono-Genealógica - Asherah

**Status:** REQUIREMENTS_READY
**Discovery de origem:** `docs/discovery/arvore-crono-genealogica-asherah.md` (`PROBLEM_READY`)
**Classificacao de Processo:** NORMAL PROCESS

## Intent Summary
Entregar o aplicativo web desktop-first **Árvore Crono-Genealógica - Asherah** (`pt-BR`, datas `DD/MM/AAAA`) em `frontend/`, adotando integralmente o protótipo funcional do Figma Make (`copia_integral_frontend`), com conformidade verificada para todas as regras de visualização crono-genealógica, mistura subtrativa de cores RYB, distinção cromática em cruzamentos de linhagens, persistência desacoplada (`TreeRepository`) e suíte de testes unitários automatizados.

## Functional Requirements
- **FR01 — Cabeçalho superior fixo (sticky) e controles globais:** Exibir cabeçalho fixo com título do projeto ("Árvore Crono-Genealógica - Asherah"), controles de zoom temporal (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`), botões `+ Adicionar Pessoa`, `+ Registrar Casamento`, alternador de legenda de cores dos casais e botões `Importar JSON` / `Exportar JSON`.
- **FR02 — Régua cronológica fixa (sticky top) e canvas bidirecional:** Renderizar régua cronológica sincronizada exatamente à rolagem horizontal e sempre visível durante a rolagem vertical, cobrindo do menor ano de nascimento (`-5 anos`) até o ano atual/mais recente (`+5 anos`), com linha vertical discreta marcando "Hoje", rolagem fluida em ambos os eixos, arraste do canvas para navegar (drag-to-pan) e expansão automática conforme novas datas ou pessoas/ramos são inseridos.
- **FR03 — Barra proporcional de vida da pessoa:** Posicionar cada pessoa horizontalmente conforme a régua (esquerda = data de nascimento; direita = data de óbito com borda direita fechada/sólida, ou estendida dinamicamente até "Hoje" com borda direita aberta/tracejada se viva), exibindo nome e intervalo de datas (`DD/MM/AAAA`) em `tabular-nums`, movendo o rótulo para imediatamente à direita da barra sem sobreposição nem corte quando a barra for curta ou em zoom distante.
- **FR04 — Segmentação cromática cronológica nas barras:** Renderizar cada barra com transições curtas e nítidas em `linear-gradient` centradas na data de cada evento conjugal (solteiro na cor sólida individual → casado na cor misturada do casal → viúvo/separado na cor individual original desbotada com rótulo discreto "Viuvez"/"Separação" quando houver espaço → recasado misturando novamente a cor base original da pessoa com a cor base original do novo cônjuge).
- **FR05 — Marcos clicáveis nucleares dentro da barra:** Renderizar ícones/pins minimalistas clicáveis dentro da barra, com tooltip de data e descrição, restritos exclusivamente ao núcleo familiar imediato da pessoa (casamento próprio, separação/viuvez, nascimento de filho(a), falecimento de pai/mãe/cônjuge/filho(a) e óbito próprio).
- **FR06 — Painel lateral direito (drawer) de detalhes e ações rápidas:** Abrir ficha completa ao clicar em uma barra ou marco, exibindo linha do tempo vertical dos eventos nucleares, visualização/edição de dados da pessoa e ações rápidas (`Adicionar filho(a)`, `Registrar casamento`, `Registrar separação`, `Editar`, `Excluir`).
- **FR07 — Linhas conectoras SVG por união e herança visual:** Posicionar casais em linhas verticalmente adjacentes ligados por haste vertical exatamente na data do casamento, e conectar cada filho por linha SVG (ortogonal com cantos arredondados ou curva suave, atrás das barras) saindo da união específica dos pais até o início da barra do filho, na cor da união, acompanhada de borda esquerda espessa (`6px` a `8px`) na barra do filho na mesma cor.
- **FR08 — Ramo de sogros recolhível e modo foco/destaque:** Manter ascendentes laterais (pais de cônjuges/sogros) recolhidos por padrão sob botão discreto `+ Ver pais de [Nome]` (expandindo o canvas dinamicamente ao clicar) e oferecer modo foco/destaque (hover ou clique no ícone de foco) que destaca toda a linhagem vertical direta ascendente e descendente (pais, avós, bisavós… + cônjuge(s) da pessoa focada + filhos, netos, bisnetos…) e as linhas conectoras dessa linhagem, mantendo atenuados (`opacity: 0.22`) os demais ramos — inclusive **genros/noras (cônjuges dos filhos)** ao focar nos avós.
- **FR09 — Modais de cadastro em tempo real (CRUD):**
  - `+ Adicionar Pessoa`: Nome, Data de nascimento, Data de óbito (opcional), Cor individual inicial (com seletor visual e sugestão automática sem repetir cor de pais/irmãos), vínculo opcional com casamento dos pais e opção para vincular/cadastrar ascendentes.
  - `+ Registrar Casamento`: Pessoa A, Pessoa B (existente ou criar novo cônjuge), Data do casamento e pré-visualização ao vivo de `mixPigmentColors(corA, corB)` com ajuste manual opcional (`colorOverride`).
  - `Registrar Separação`: Seleção de casamento ativo e data da separação, atualizando automaticamente o status para `separado` e o segmento desbotado de ambos os cônjuges.
- **FR10 — Persistência local desacoplada e Importar/Exportar JSON:** Implementar interface assíncrona `TreeRepository` (`listAll`, `savePerson`, `saveMarriage`, `deletePerson`, `exportJson`, `importJson`) com `LocalStorageRepository`, permitindo exportar snapshot JSON e importar arquivo/payload JSON com validação de estrutura.
- **FR11 — Massa inicial de exemplo (3 gerações):** Pré-carregar no primeiro acesso (quando não houver dados salvos no `LocalStorage`) a família fictícia completa de 3 gerações (Antônio & Helena; Carlos com Beatriz [separação] e Clara [2º casamento]; sogros João Lima & Rosa Teixeira recolhidos sob `+ Ver pais de Beatriz`; Mariana & Roberto [viuvez]; Eduardo [solteiro falecido]; netos Lucas, Sofia, Mateus, Rafael e Isabela).

## Business / Domain Rules
- **BR01 — Mistura subtrativa RYB (`mixPigmentColors`):** A cor resultante de um casamento deve ser calculada por mistura subtrativa/RYB de pigmentos (nunca média RGB simples), garantindo: Azul + Amarelo → **Verde**, Vermelho + Amarelo → **Laranja**, Azul + Vermelho → **Roxo**.
- **BR02 — Desbotamento HSL pós-término de união (`fadeColor`):** Na viuvez ou separação, o cônjuge vivo (ou ambos, na separação) retorna à sua própria **cor individual original desbotada**, com saturação HSL em `25%–35%` e luminosidade HSL em `72%–78%`.
- **BR03 — Recasamento a partir da cor base original:** Em novo casamento após viuvez ou separação, a cor da nova união deve misturar a **cor individual original** da pessoa (nunca o tom desbotado nem a cor do casamento anterior) com a cor individual original do novo cônjuge.
- **BR04 — Contraste automático de legibilidade (`getReadableTextColor`):** Calcular luminância relativa do fundo da barra/segmento para alternar automaticamente entre texto escuro (`#0F172A`) sobre tons claros/amarelos/desbotados e texto branco (`#FFFFFF`) sobre tons médios/escuros.
- **BR05 — Borda esquerda herdada vs. pessoa-raiz:** Filhos vinculados a um casamento exibem borda esquerda espessa (`6px–8px`) exatamente na cor da união específica que os gerou (inclusive distinguindo filhos de 1º e 2º casamentos da mesma pessoa); pessoas-raiz sem pais cadastrados usam borda esquerda fina neutra (`2px`).
- **BR06 — Restrição estrita de marcos nucleares:** Dentro da barra de uma pessoa só podem aparecer eventos do seu núcleo familiar imediato (próprio casamento, própria separação/viuvez, nascimento de filho(a), falecimento de pai/mãe/cônjuge/filho(a) e óbito próprio) ocorridos dentro do seu intervalo de vida; nunca exibir eventos de avós, tios, irmãos, primos ou netos.
- **BR07 — Cor individual distinta para filhos:** Ao sugerir cor para novo filho (`suggestColor`), evitar repetição das cores individuais dos pais e dos irmãos da mesma união.
- **BR08 — Distinção cromática obrigatória em cruzamentos de linhagens:** Quando linhas conectoras SVG de linhagens/uniões diferentes se cruzarem geometricamente no canvas, elas **devem apresentar cores visivelmente distintas** (evitando colisão cromática que confunda o usuário — como duas uniões distintas resultando ambas em verde ou ambas em roxo). A diferenciação deve ser consistente entre o conector da união, a borda esquerda dos filhos dessa união e a legenda de casais, preservando o ajuste de hexadecimais apenas quando necessário.
- **BR09 — Integridade relacional e formato de datas:** Entidades `Person`, `Marriage` e `NuclearEvent` devem usar IDs UUID e chaves estrangeiras explícitas (`parentMarriageId`, `spouseAId`, `spouseBId`, `status: 'ativo' | 'separado' | 'viuvo'`). Datas são armazenadas em ISO (`YYYY-MM-DD`) e exibidas/inseridas na UI em `DD/MM/AAAA`. Ao excluir uma pessoa, seus casamentos vinculados devem ser removidos e os filhos dessas uniões desvinculados com segurança (sem referências órfãs).

## Non-Functional Requirements
- **NFR01 — Paridade visual Figma (`copia_integral_frontend`) com ajuste controlado de hexadecimais:** Preservar integralmente a estrutura, tipografia, ergonomia e layout do protótipo em `examples/figma/arvoreCronoGenealogica.zip`, ajustando hexadecimais apenas onde necessário para conformidade com o design editorial claro (`#F8FAFC` / linhas `#E2E8F0`), contraste WCAG e regra **BR08** de distinção de linhas cruzadas.
- **NFR02 — Arquitetura modular desacoplada:** Manter separação limpa em `frontend/src/` entre:
  - `src/utils/colorMix.ts` (mistura RYB, desbotamento HSL, contraste e distância/diferenciação cromática),
  - `src/utils/timelineLayout.ts` (cálculo X/Y, expansão/recolhimento de sogros, eventos nucleares, detecção de cruzamentos e linhagem),
  - `src/services/treeRepository.ts` (contrato assíncrono `TreeRepository` + `LocalStorageRepository`),
  - componentes visuais (`src/App.tsx`, `src/components/TreePanels.tsx`, `src/components/Icons.tsx`).
- **NFR03 — Cobertura por testes unitários:** Manter suíte automatizada de testes unitários cobrindo `colorMix.ts` (mistura RYB canônica, `fadeColor` na faixa HSL, `getReadableTextColor`, distinção cromática), `timelineLayout.ts` (escala/ticks, segmentação cronológica de casamento/viuvez/separação/recasamento, restrição estrita de marcos nucleares, expansão de sogros, detecção/diferenciação de linhas que se cruzam) e `treeRepository.ts` (CRUD, remoção sem órfãos, `exportJson`/`importJson` válido e inválido).
- **NFR04 — Qualidade de build e tipagem estrita:** Compilação TypeScript sem uso injustificado de `any` (`tsc --noEmit` / `vite build` limpo) e execução rápida em ambiente desktop moderno.
- **NFR05 — Acessibilidade básica e responsividade desktop-first:** Elementos interativos acessíveis por teclado e foco visível (`focus-visible`), suporte a `prefers-reduced-motion`, sem dependência de hover exclusivo para abrir detalhes ou ativar foco.

## User Scenarios
### Main flow
1. O usuário abre o app pela primeira vez e visualiza a família-exemplo de 3 gerações na régua cronológica com linha "Hoje", legenda de casais e controles de zoom.
2. O usuário altera o zoom (`Décadas`, `5 anos`, `1 ano`, `Ajustar tudo`) e arrasta o canvas horizontal/verticalmente mantendo cabeçalho e régua sincronizados.
3. O usuário clica em `+ Ver pais de Beatriz` e o canvas expande exibindo João Lima e Rosa Teixeira com conector e herança visual distintos de eventuais linhas cruzadas.
4. O usuário passa o mouse ou ativa o foco em Carlos Nogueira para destacar sua linhagem direta e atenuar o restante (`opacity: 0.22`).
5. O usuário clica na barra de Helena ou Carlos, inspeciona a linha do tempo nuclear no drawer lateral e usa ações rápidas para adicionar pessoa, registrar casamento (vendo a mistura RYB ao vivo) ou registrar separação.
6. O usuário exporta o JSON da árvore e consegue reimportá-lo preservando todas as pessoas, casamentos, cores e estados.

### Alternative / Error / Edge cases
- **Importação de JSON inválido ou corrompido:** Deve exibir mensagem de erro clara em `pt-BR` sem sobrescrever nem corromper os dados atualmente salvos no `LocalStorage`.
- **Datas inválidas ou cronologicamente inconsistentes:** Ex.: data de óbito anterior ao nascimento, separação anterior ao casamento, ou data em formato inválido — validar no formulário e no repositório com feedback claro ao usuário.
- **Barras curtas ou zoom distante (ex.: Mateus nascido em 2018):** Nome e período são posicionados à direita da barra sem corte nem colisão com o conteúdo interno; rótulos "Viuvez"/"Separação" só aparecem inline quando houver largura disponível, mantendo sempre o tooltip no pin.
- **Duas linhagens com cores misturadas próximas cujos conectores se cruzam:** Ex.: ao expandir sogros (`João+Rosa` verde vs `Antônio+Helena` verde) ou entre `Carlos+Clara` (roxo) e `Mariana+Roberto` (roxo) caso seus caminhos SVG se interceptem — a regra **BR08** garante cores distintas nos conectores que se cruzam.
- **Exclusão de pessoa com casamentos e filhos:** Exibir confirmação clara avisando que os casamentos associados serão removidos e os filhos desvinculados, preservando integridade referencial.
- **Filho de 2º casamento (Mateus Nogueira):** Deve conectar-se exclusivamente à haste/união de Carlos + Clara (roxo) e nunca à 1ª união (Carlos + Beatriz, laranja).

## Business / Domain Context
- Domínio genealógico-temporal centrado na visualização simultânea de **tempo de vida** e **relações conjugais/filiais**.
- A cor é portadora de significado de domínio (identidade individual, união como mistura física de pigmentos, término como memória desbotada da identidade original, filiação como herança visual da união). Por isso, ambiguidade cromática entre linhas que se cruzam compromete diretamente a compreensão do usuário.

## Technical Context & Constraints
- **Fonte primária de frontend:** `examples/figma/arvoreCronoGenealogica.zip` → será extraído integralmente para `frontend/` (Regra 12).
- **Stack existente no ZIP:** React 19, TypeScript 5.7, Vite 8.1, Tailwind CSS v4 (`@tailwindcss/vite`), `pnpm-lock.yaml`.
- **Persistência atual vs. futura:** `LocalStorageRepository` implementa `TreeRepository` (assíncrono), permitindo futura troca por `SupabaseTreeRepository` ou API PostgreSQL/Aiven sem reescrever a UI.
- **Governança Git:** Branch temática ativa `chore/01-init-scrumaidev` (e futuras branches `feat/...` por story/entrega), remote `origin` apontando para `https://github.com/Informmagic/arvoreCronoGenealogica-Asherah`, sem commits diretos em `main`.
- **Dependência aprovada (Regra 6):** `vitest` aprovado pelo usuário como `devDependency` em `frontend/package.json` para execução dos testes unitários (**NFR03**).

## Quality Attributes
- **Testabilidade:** Funções puras determinísticas em `colorMix.ts` e `timelineLayout.ts`, mais repositório injetável/testável em `treeRepository.ts`.
- **Manutenibilidade:** Separação clara entre cálculo geométrico/cromático, persistência e camada React/SVG; tipagem TypeScript estrita.
- **Legibilidade visual e confiabilidade:** Zero sobreposição ilegível em barras curtas, contraste garantido por luminância relativa e ausência de confusão visual em cruzamentos de linhas conectoras.

## Assumptions
- **A01** — A linha vertical "Hoje" usa a data local corrente (`localToday()`), refletindo o ano atual (2026) dinamicamente sem data fixa hardcoded.
- **A02** — Para **BR08**, quando duas uniões cujas linhas conectoras se cruzam tiverem cores com baixa separação perceptual (ex.: distância de cor abaixo de limiar mínimo), aplica-se deslocamento determinístico de matiz/tom à segunda união cruzada (mantendo a mesma cor na linha conectora, na borda esquerda dos filhos daquela união e na legenda de casais), a menos que o usuário tenha definido manualmente um `colorOverride` já distinto.
- **A03** — Os dados-semente pré-carregados só substituem o estado quando o `LocalStorage` estiver vazio (além de opcionalmente poder restaurar ou importar JSON).
- **A04** — Não haverá criação de `backend/` nem `database/` nesta primeira iniciativa.

## Out of Scope
- Backend customizado, autenticação de usuários, compartilhamento multi-usuário e banco em nuvem ativo (PostgreSQL / Supabase / Aiven).
- Redesign visual ou simplificação estética do protótipo Figma Make fora dos ajustes pontuais de hexadecimais e **BR08**.
- Exportação em imagem/PDF ou formato GEDCOM.
- Experiência otimizada especificamente para smartphones.

## Open Questions
- Nenhuma pergunta bloqueante aberta (`vitest` aprovado pelo usuário como `devDependency` de testes unitários).

## Key Decisions Proposed
1. **Diferenciação automática de cores em cruzamentos (BR08 + A02):** Detectar interseções geométricas entre segmentos de conectores SVG de uniões distintas em `timelineLayout.ts` e garantir distância cromática mínima entre uniões que se cruzam, refletindo a mesma cor diferenciada na borda esquerda dos filhos dessa união e na legenda de casais — garantindo consistência total sem confundir o usuário.
2. **Paridade Figma + ajuste pontual de paleta editorial (NFR01):** Manter integralmente a UI de `examples/figma/arvoreCronoGenealogica.zip`, ajustando hexadecimais apenas onde divergir do fundo claro `#F8FAFC` / linhas de grade `#E2E8F0` ou onde necessário para contraste e **BR08**.
3. **Runner de testes unitários (`vitest`):** Propor `vitest` como única `devDependency` adicional em `frontend/package.json` para rodar testes rápidos de `colorMix.ts`, `timelineLayout.ts` e `treeRepository.ts` integrados ao Vite.

## Review & Adjust

O usuario pode **aprovar, editar, adicionar, remover ou reclassificar** qualquer requisito/regra antes do gate.

- [x] Proposta completa apresentada ao usuario
- [x] Ajustes solicitados incorporados
- [x] IDs estabilizados depois da revisao
- [x] Nenhuma pergunta bloqueante aberta

### User adjustments
- **Testes unitários:** Aprovado uso de `vitest` como `devDependency` em `frontend/package.json` (Regra 6).
- **Modo foco (`FR08`):** Confirmado incluir avós e netos (toda a linhagem vertical direta ascendente e descendente) no modo foco, mantendo **genros/noras atenuados (`opacity: 0.22`)** ao focar nos avós, porém preservando destacadas as linhas conectoras até os netos.

## Gate G1 — REQUIREMENTS READY

**Status:** APPROVED

**Aprovado pelo usuario:** sim
