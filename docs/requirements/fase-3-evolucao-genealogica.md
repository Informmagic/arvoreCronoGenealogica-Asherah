# Requirements — Fase 3+: Evolução Genealógica Completa, Memória Visual, Interoperabilidade e Produção

**Status:** REQUIREMENTS_READY  
**Discovery de origem:** `docs/discovery/fase-3-evolucao-genealogica.md` (`PROBLEM_READY`)  
**Classificacao de Processo:** HEAVY PROCESS  
**Data:** 2026-12-19

---

## Intent Summary

Consolidar os requisitos funcionais, regras de negócio, requisitos não funcionais, cenários e restrições técnicas para entregar incrementalmente em **4 ondas (Sprints 03 → 06)** as **12 frentes aprovadas** da **Árvore Crono-Genealógica – Asherah**: identidade genealógica rica (nomes de solteira/casada/apelido, datas parciais/aproximadas, locais, profissão, notas e fontes), inteligência cronológica automática (idades nos marcos, idade dos pais ao nascimento do filho, durações, verificador de consistência, calculadora de parentesco e tempo de convivência), memória visual segura em Supabase Storage privado, busca/filtros/estatísticas, marcos históricos na régua, interoperabilidade GEDCOM (`.ged`) + exportação visual (PNG/SVG/PDF), multi-árvores + link compartilhável somente-leitura com proteção LGPD e deploy contínuo HTTPS no GitHub Pages (preparado para futura migração limpa para Cloudflare Pages).

---

## Functional Requirements

### Onda 1 (Sprint 03 — Identidade Genealógica, Inteligência Cronológica & Build)
- **FR20 — Nomes genealógicos múltiplos (solteira/o, casada/o e apelido):** Permitir cadastrar na pessoa `birthName` (nome de nascimento/solteira), `marriedName` (nome adotado após casamento) e `nickname` (apelido), além da preferência de exibição na barra (`displayNamePreference`: `'current' | 'birth' | 'nickname'`, padrão `'current'`), e registrar opcionalmente mudança de sobrenome associada a cada casamento.
- **FR21 — Datas parciais e aproximadas:** Suportar precisão de data (`exact`, `year_only`, `approx`, `before`, `after`) em nascimento, óbito, casamento e separação, aceitando entrada completa `DD/MM/AAAA` ou apenas o ano `AAAA` com qualificador (`~1895`, `1912`, `antes de 1940`, `após 1920`) e indicação visual discreta na ponta correspondente da barra da linha do tempo.
- **FR22 — Locais, profissão, notas biográficas e fontes documentais:** Adicionar campos opcionais estruturados na pessoa (`birthPlace`, `deathPlace`, `occupation`, `notes`, `sources[]`) e no casamento (`marriagePlace`, `notes`, `sources[]`), editáveis nos modais/ficha e persistidos no `Asherah-DB` (migration `003`) e no JSON.
- **FR23 — Inteligência cronológica automática na ficha de detalhes (drawer):** Exibir automaticamente na linha do tempo vertical da ficha:
  - idade da pessoa em cada evento nuclear (*"Casou-se aos 26 anos"*, *"Faleceu aos 82 anos"*);
  - **idade do pai e da mãe no dia do nascimento de cada filho** (*"No nascimento de Carlos, Antônio tinha 28 anos e Helena tinha 23 anos"*), visível na ficha do filho e no marco de nascimento do filho na ficha dos pais;
  - duração de casamentos, tempo de viuvez/separação e diferença de idade entre cônjuges e irmãos.
- **FR24 — Verificador de Consistência Genealógica (não bloqueante):** Analisar a árvore em tempo real e exibir um indicador discreto com lista clicável de alertas cronológicos (filho nascido antes ou `< 12` anos após pai/mãe; mãe `> 55` anos no nascimento; filho nascido após óbito da mãe ou `> 10` meses após óbito do pai; casamento `< 14` anos ou após óbito de um cônjuge; pessoa em vida `> 115` anos; separação `<=` casamento), navegando direto para a ficha da pessoa ao clicar no alerta.
- **FR25 — Code-splitting no build Vite:** Configurar `build.rollupOptions.output.manualChunks` em `frontend/vite.config.ts` separando `vendor-react`, `vendor-supabase` e código da aplicação (mais carregamento sob demanda de painéis pesados quando aplicável) para manter todos os chunks abaixo de `500 kB`.
- **FR33 — Filiação por Genitor Único, Tipos de União e Filiação Registral/Socioafetiva/Adotiva:**
  - **Genitor único (`singleParentId`):** permitir vincular uma pessoa diretamente a **apenas 1 genitor** (ex.: mãe solo / *"filho(a) natural"* sem pai declarado na certidão), sem exigir casamento ou genitor fictício; a linha conectora SVG parte direto da barra desse genitor na cor individual dele e a borda esquerda espessa do filho herda essa cor com marcação discreta.
  - **Tipo de união (`unionType`):** classificar cada vínculo em `marriages` como `'casamento'` (padrão), `'uniao_estavel'` ou `'relacionamento_nao_conjugal'` (relação extraconjugal, relacionamento pontual ou pai biológico conhecido sem casamento). No tipo `'relacionamento_nao_conjugal'`, a data é opcional, as barras dos genitores **não** misturam cores nem perdem a cor de eventual casamento oficial em curso, e o filho conecta-se por **linha SVG tracejada** na cor misturada RYB dos dois genitores biológicos.
  - **Filiação biológica vs. registral/socioafetiva/adotiva (`filiationType` + `raisedByMarriageId` / `raisedByPersonId` opcionais):** permitir registrar na ficha se a filiação principal é `'biologica'` (padrão), `'adotiva'`, `'socioafetiva'` ou `'registral'`, bem como indicar opcionalmente um casamento/pessoa que criou ou registrou o filho (ex.: marido oficial que criou o filho de relação extraconjugal).

### Onda 2 (Sprint 04 — Memória Visual Segura, Busca, Parentesco & Contexto Histórico)
- **FR26 — Foto de perfil (avatar) e Galeria de Memórias (Supabase Storage privado):** Permitir enviar, visualizar em modal ampliado, editar data/legenda e excluir: (a) 1 foto de perfil circular por pessoa (exibida no lugar das iniciais na coluna esquerda e no topo da ficha) e (b) galeria de retratos/documentos por pessoa ou casamento, armazenados em bucket privado `tree-media` no `Asherah-DB` e indexados em `public.media_items` com RLS.
- **FR27 — Calculadora de Parentesco e "Tempo de Convivência":** Disponibilizar painel/modal para selecionar duas pessoas da árvore e exibir: (a) grau de parentesco em `pt-BR` (ex.: *avô paterno*, *tia-avó*, *primo de 2º grau*, *sogro*, *meio-irmão*), (b) caminho genealógico passo a passo clicável e (c) período e duração exata/aproximada de convivência simultânea (*"Lucas conviveu 26 anos e 7 meses com Antônio, de 1987 a 2014"*).
- **FR28 — Faixa opcional de Marcos Históricos na régua cronológica:** Adicionar alternador discreto na toolbar do canvas para exibir/ocultar faixa superior fina na régua com ~20 marcos históricos curados do Brasil e do mundo (1850–2026) com tooltip descritivo.
- **FR29 — Busca rápida com salto/foco, filtros e painel de estatísticas da família:** Adicionar campo de busca instantânea (por nome atual, nome de solteira/o, apelido ou local) que rola o canvas até a barra e ativa o modo foco; filtros rápidos (vivos/falecidos, geração, com alertas); e modal de estatísticas familiares (distribuição por geração, longevidade média, idade média ao casar e ao 1º filho, pessoa mais longeva).

### Onda 3 (Sprint 05 — Interoperabilidade GEDCOM & Exportação Visual)
- **FR30 — Importação e Exportação GEDCOM (`.ged` 5.5.1 / 7.0):** Exportar a árvore em `.ged` UTF-8 preservando nomes (`GIVN`/`SURN`/`_MARNM`/`NICK`), datas e qualificadores (`ABT`/`BEF`/`AFT`), locais (`PLAC`), profissão (`OCCU`), notas (`NOTE`), fontes (`SOUR`) e famílias (`FAM`/`MARR`/`DIV`), e importar `.ged` de plataformas externas (FamilySearch, MyHeritage, Ancestry, Gramps) com tela de pré-visualização (contagem de pessoas, casamentos e avisos) antes de confirmar a carga atômica via `replace_user_tree`.
- **FR31 — Exportação visual em alta resolução (PNG, SVG e PDF):** Exportar a visualização crono-genealógica (régua, barras com mistura RYB, bordas espessas herdadas, conectores coloridos e legenda de casais, respeitando opção de incluir ou manter recolhidos os ramos de sogros) em **SVG vetorial**, **PNG alta resolução (2x)** e **PDF para impressão**.

### Onda 4 (Sprint 06 — Multi-Árvores, Compartilhamento Somente-Leitura & Produção HTTPS)
- **FR32 — Gestão de múltiplas árvores, Compartilhamento Somente-Leitura e Deploy HTTPS:**
  - **Multi-árvores:** seletor discreto no cabeçalho para criar, alternar, renomear e excluir árvores em `public.trees` da mesma conta.
  - **Compartilhamento somente-leitura (Q1 = Opção A):** gerar e revogar link secreto (`?share=<token>`) acessível sem login para parentes em modo somente-leitura (com zoom, foco, ficha, parentesco e contexto histórico, sem ações de edição/exclusão), oferecendo toggle explícito *"Ocultar detalhes e fotos de pessoas vivas"* ao criar/configurar o link.
  - **Deploy contínuo HTTPS (Q3 = GitHub Pages preparado para Cloudflare Pages):** suportar `VITE_BASE_PATH` em `frontend/vite.config.ts`, criar workflow `.github/workflows/deploy-pages.yml` disparado em `push` para `main` (reutilizando `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` via GitHub Actions Variables/Secrets), configurar Redirect URLs no Supabase Auth e documentar migração direta para Cloudflare Pages.

---

## Business / Domain Rules

- **BR16 — Regra de exibição e histórico de nomes (Q2 = Opção A):** O campo `name` permanece sincronizado como nome de exibição principal; por padrão (`displayNamePreference = 'current'`), quando houver `marriedName` e `birthName`, a barra exibe `marriedName`, o tooltip e a ficha mostram *"nascida(o) [birthName]"* e o marco do casamento registra a mudança de sobrenome. A busca (FR29) localiza a pessoa por qualquer um dos nomes (`name`, `birthName`, `marriedName`, `nickname`).
- **BR17 — Precisão de datas parciais/aproximadas:** Datas `year_only`, `approx`, `before` ou `after` usam âncora interna `01/07/AAAA` apenas para posição X na régua, sem inventar dia/mês exato nos textos exibidos; qualquer idade ou duração calculada envolvendo data não exata exibe prefixo `~` (ex.: `~28 anos`).
- **BR18 — Consistência genealógica não bloqueante:** Regras estruturais do banco (`death >= birth`, `separation_date > marriage_date`, `spouse_a_id <> spouse_b_id`) continuam bloqueantes (`BR11`); demais anomalias genealógicas (`FR24`) geram alertas informativos sem impedir o salvamento de registros históricos.
- **BR19 — Preservação das invariantes da Asherah (`BR01–BR08`):** Nenhuma funcionalidade nova pode violar a mistura subtrativa RYB, a diferenciação de linhas cruzadas (`BR08`) nem a restrição estrita de exibir **apenas marcos nucleares dentro da barra** (`BR06`); alertas de consistência, galeria, parentesco e estatísticas residem no drawer ou em painéis dedicados.
- **BR20 — Segurança e isolamento de mídia (`tree-media` + `media_items`):** Bucket `tree-media` obrigatoriamente **privado** (`public = false`); caminho padronizado `${auth.uid()}/${tree_id}/${media_id}.${ext}`; políticas RLS explícitas em `storage.objects` (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) para `TO authenticated` exigindo `(storage.foldername(name))[1] = (select auth.uid())::text`; metadados em `public.media_items` protegidos por FK composta `(tree_id, user_id)` e RLS idêntico a `BR10`; exibição exclusivamente via URLs assinadas temporárias (`createSignedUrl`).
- **BR21 — Segurança e LGPD no link compartilhado somente-leitura (Q1 = Opção A):**
  - Nunca habilitar `SELECT` anônimo/público em `trees`, `people`, `marriages` ou `media_items`.
  - Tokens em `public.tree_shares` possuem alta entropia (mínimo 32 bytes em hex/base64url), flag `hide_living_details boolean NOT NULL DEFAULT true` e suporte a revogação imediata (`revoked_at`).
  - A leitura por parentes ocorre exclusivamente via RPC dedicada `public.get_shared_tree(p_token text)` (`SECURITY DEFINER`, `SET search_path = ''`, `GRANT EXECUTE TO anon, authenticated`), que retorna **apenas** a árvore correspondente ao token ativo, remove `user_id`/e-mail do dono e, quando `hide_living_details = true`, aplica o mascaramento **no servidor PostgreSQL** (ocultando datas exatas, locais, profissão, notas, fontes e fotos de pessoas sem `death`, exibindo rótulo discreto `"Pessoa em vida"` ou apenas primeiro nome/iniciais + ano aproximado).
- **BR22 — Retrocompatibilidade de Schema, RPC e JSON:** Novas colunas em `people` e `marriages` são anuláveis ou possuem default seguro; `replace_user_tree` aceita payloads tanto no formato v1 (Sprint 01/02) quanto v2 (enriquecido); arquivos JSON exportados nas Sprints 01–02 continuam importáveis sem perda.
- **BR23 — Integridade de múltiplas árvores:** Todo usuário autenticado mantém ao menos 1 árvore ativa; excluir a árvore padrão (`is_default = true`) promove outra árvore restante para padrão (ou cria uma árvore padrão vazia); todas as operações CRUD/import/export respeitam o `tree_id` ativo.
- **BR24 — Regras de Filiação Real, Não Mistura em Relação Não Conjugal e Consistência:**
  - Uma pessoa pode ter `parent_marriage_id` **ou** `single_parent_id` (mutuamente exclusivos via `CHECK (NOT (parent_marriage_id IS NOT NULL AND single_parent_id IS NOT NULL))`), e `single_parent_id <> id`.
  - Em `marriages`, `union_type IN ('casamento', 'uniao_estavel', 'relacionamento_nao_conjugal')`; `marriage_date` é obrigatória para `'casamento'` e `'uniao_estavel'`, e **anulável** para `'relacionamento_nao_conjugal'` (onde `status` não dispara transição de viuvez/separação na barra dos genitores).
  - Apenas `'casamento'` e `'uniao_estavel'` aplicam mistura RYB sobre a barra dos cônjuges e haste vertical conjugal; `'relacionamento_nao_conjugal'` nunca sobrescreve a cor da barra dos genitores e desenha conector tracejado na cor misturada RYB para o filho.
  - O Verificador de Consistência (`FR24`) só aplica o alerta de *"casamento antes dos 14 anos"* para `'casamento'`/`'uniao_estavel'`, nunca para `'relacionamento_nao_conjugal'`, e calcula corretamente a idade de mãe/pai solo em `single_parent_id`.

---

## Non-Functional Requirements

- **NFR13 — Governança Contract-First Nível 2 contínua:** Atualizar `docs/contracts/supabase_tree_repository.yaml` antes de cada onda que alterar schema ou boundaries (Onda 1: campos v2 de `people`/`marriages` + `replace_user_tree`; Onda 2: `media_items` + `tree-media` Storage; Onda 4: multi-árvores + `tree_shares`/`get_shared_tree`), mantendo todos os códigos de erro alinhados a `docs/contracts/error_standard.yaml` sem vazar SQL ou stack traces.
- **NFR14 — Proteção da cota de 1 GB do Supabase Storage:** Compressão e redimensionamento obrigatórios no navegador antes do upload (`avatar <= 150 KB`, máx. `512px`; foto de galeria `<= 500 KB`, máx. `1200px`; formatos `image/jpeg`, `image/png`, `image/webp`; limite padrão de 10 fotos na galeria por pessoa), com validação redundante (`file_size_limit` e `allowed_mime_types`) configurada no bucket `tree-media`.
- **NFR15 — Performance e tamanho de chunks (`FR25`):** Após a Onda 1, o comando `npm --prefix frontend run build` deve concluir com **zero avisos** de chunk `> 500 kB` (sem aumentar artificialmente `chunkSizeWarningLimit`).
- **NFR16 — Auditoria de segurança Supabase por onda:** Ao final de toda onda com migration no `Asherah-DB` (Ondas 1, 2 e 4), executar `supabase_mcp.get_advisors` (`security` e `performance`) e prova SQL transacional (`BEGIN ... ROLLBACK`) validando isolamento `User A` vs `User B` (e acesso de token válido/revogado/inválido na Onda 4), garantindo **0 alertas críticos/de segurança**.
- **NFR17 — Ergonomia e densidade do canvas preservadas:** Manter o cabeçalho compacto de 2 faixas e altura de linha `ROW = 39px` aprovados na Sprint 01; novos controles entram em menus compactos, popovers ou abas do drawer sem reduzir a área útil da árvore; fluidez garantida para árvores de até 200 pessoas.
- **NFR18 — Cobertura unitária Vitest por onda:** Cada onda deve incluir testes Vitest dedicados para toda lógica pura nova (datas parciais, idades/durações, consistência, compressão/validação de mídia, parentesco/convivência, parser/serializer GEDCOM, exportação SVG e regras de mascaramento) com 100% de passagem no GitHub Actions CI.
- **NFR19 — Portabilidade de deploy HTTPS:** Frontend configurável via `VITE_BASE_PATH` (padrão `'/'`; `'/arvoreCronoGenealogica-Asherah/'` no GitHub Pages) e navegação de compartilhamento via query string (`?share=<token>`), viabilizando migração para Cloudflare Pages em menos de 10 minutos sem refatoração de código.
- **NFR20 — Controle de dependências externas (Regra 6):** Implementar datas parciais, idades, consistência, parentesco, GEDCOM e exportação SVG/PNG em TypeScript/Canvas nativo sem novas dependências; caso uma biblioteca leve seja necessária para PDF na Onda 3, propô-la e piná-la (`--save-exact`) somente após aprovação explícita do usuário.

---

## User Scenarios

### Main flow
1. **Onda 1 (Enriquecimento & Inteligência):** O usuário edita *Helena Andrade*, preenche nome de nascimento `"Helena Andrade"`, nome de casada `"Helena Andrade Nogueira"`, local de nascimento `"Campinas, SP"`, profissão `"Professora"` e uma fonte de certidão. Na ficha de *Carlos Nogueira*, vê automaticamente: *"Nasceu em 10/04/1960 — Antônio tinha 28 anos e Helena tinha 23 anos"*, além de *"Casou-se com Beatriz aos 25 anos (durou 26 anos até a separação)"*. Um antepassado antigo é cadastrado apenas com ano aproximado `~1895`, aparecendo com ponta suave na régua. O verificador indica `0` inconsistências.
2. **Onda 2 (Memória Visual, Busca & Parentesco):** O usuário envia uma foto de retrato de Antônio (comprimida automaticamente no navegador) que substitui as iniciais `AN` na barra esquerda, e anexa a certidão de casamento na galeria. Usa a busca para pular até `"Sofia"`, ativa a faixa de Marcos Históricos na régua e abre a Calculadora de Parentesco comparando *Lucas* e *Antônio*: vê *"Neto paterno"* e *"Conviveram 26 anos e 7 meses (1987–2014)"*.
3. **Onda 3 (GEDCOM & Exportação Visual):** O usuário importa um `.ged` exportado do FamilySearch (revisando o resumo prévio de pessoas/casamentos/avisos antes de confirmar) e exporta a árvore colorida em **SVG/PNG/PDF** de alta resolução para imprimir e compartilhar no grupo da família.
4. **Onda 4 (Multi-Árvores, Compartilhamento & Produção):** O usuário acessa a Asherah na URL HTTPS do GitHub Pages, cria uma segunda árvore (*"Família Materna"*), gera um link somente-leitura para a *"Família Nogueira"* marcando *"Ocultar detalhes e fotos de pessoas vivas"* e envia para um parente, que explora a árvore no celular/desktop sem precisar criar conta.

### Alternative / Error / Edge cases
- **Data parcial em cálculo de idade:** Pai nascido em `~1932` e filho em `10/04/1960` → ficha exibe `"~28 anos"` (nunca afirma idade exata falsa).
- **Anomalia genealógica digitada por engano:** Usuário cadastra nascimento de filho 2 anos antes do nascimento da mãe → sistema salva (ou alerta conforme regra) e destaca no Verificador de Consistência com botão para abrir e corrigir a ficha.
- **Upload de imagem inválida ou gigante (ex.: 15 MB ou `.exe`/`.svg` malicioso):** Validação rejeita MIME não permitido imediatamente; imagens JPEG/PNG/WebP grandes são redimensionadas/comprimidas no cliente antes do upload e rejeitadas com mensagem clara em `pt-BR` se excederem o limite pós-compressão ou cota de 10 fotos.
- **Modo local sem Supabase (`.env` ausente):** Todas as features de Onda 1, busca, parentesco, marcos históricos, GEDCOM e exportação visual funcionam 100% em `LocalStorageRepository`; upload em nuvem e link compartilhável exibem aviso claro informando que exigem modo nuvem autenticado.
- **Arquivo GEDCOM com tags desconhecidas ou datas em inglês (`ABT 12 MAR 1905`):** Parser converte meses/modificadores padrão, ignora tags proprietárias sem falhar e lista avisos legíveis na prévia de importação.
- **Token de compartilhamento inválido ou revogado:** Acesso via `?share=<token>` retorna mensagem limpa (`"Este link de compartilhamento não é válido ou foi revogado."`) sem vazar informações sobre a existência da árvore.
- **Parentesco com casamento entre primos ou múltiplos caminhos:** Algoritmo BFS retorna o vínculo mais curto e indica quando há mais de um caminho genealógico sem entrar em loop infinito.
- **Exclusão da única ou padrão árvore:** Sistema impede deixar o usuário sem árvore ativa, promovendo automaticamente outra árvore ou recriando uma padrão vazia.

---

## Business / Domain Context

- O valor central da Asherah é unir **rigor genealógico de mercado** (nomes históricos, datas parciais, fontes, GEDCOM, consistência) com **clareza visual cronológica única** (Gantt proporcional + mistura RYB).
- Fotos familiares e dados de pessoas vivas elevam o patamar de privacidade sob a **LGPD**, tornando obrigatório que tanto o Storage quanto o compartilhamento somente-leitura apliquem controle de acesso e mascaramento **no lado do servidor PostgreSQL/Supabase**, nunca apenas escondendo campos no React.

---

## Technical Context & Constraints

- **Stack atual preservada:** `React 19 + TypeScript 5.7 + Vite 8 + Tailwind CSS v4 + Vitest + @supabase/supabase-js (2.120.1)` + `Asherah-DB` (Supabase PostgreSQL 17, `sa-east-1`) + GitHub Actions.
- **Migrations planejadas (`database/migrations/`):**
  - `003_genealogical_enrichment.sql` (Onda 1): novas colunas opcionais em `people` e `marriages` + atualização backward-compatible de `replace_user_tree`.
  - `004_media_storage_rls.sql` (Onda 2): bucket privado `tree-media`, políticas RLS em `storage.objects`, tabela `public.media_items` com FK composta `(tree_id, user_id)` e índices.
  - `005_tree_shares_readonly.sql` (Onda 4): tabela `public.tree_shares` com RLS do dono + RPC `public.get_shared_tree(p_token text)` com mascaramento server-side para pessoas vivas.
- **Deploy HTTPS:** GitHub Pages via GitHub Actions (`.github/workflows/deploy-pages.yml`), exigindo repositório `PUBLIC` (ou GitHub Pro) apenas quando ativado na Onda 4; portável para Cloudflare Pages via `VITE_BASE_PATH`.

---

## Quality Attributes

- **Segurança:** Defesa em profundidade (RLS `TO authenticated` em tabelas e `storage.objects`, URLs assinadas, RPC `get_shared_tree` com `SET search_path = ''` e mascaramento server-side LGPD, `0` alertas em `get_advisors`).
- **Retrocompatibilidade & Confiabilidade:** Zero quebra de árvores existentes no `Asherah-DB` ou JSONs v1; importações GEDCOM/JSON sempre atômicas via `replace_user_tree`.
- **Manutenibilidade & Testabilidade:** Regras genealógicas puras isoladas em módulos TypeScript dedicados (`src/utils/partialDate.ts`, `chronologyStats.ts`, `consistencyChecker.ts`, `kinship.ts`, `gedcom.ts`, `exportVisual.ts`) com cobertura Vitest completa.
- **Desempenho:** Code-splitting no Vite (`chunks < 500 kB`), compressão client-side de imagens e índices PostgreSQL em todas as novas FKs/colunas RLS.

---

## Assumptions

- **A09** — O repositório `Informmagic/arvoreCronoGenealogica-Asherah` já foi alterado pelo Product Owner para `PUBLIC` (em 2026-12-19), liberando o uso gratuito do GitHub Pages já preparado para a Onda 4 (e mantido portável para Cloudflare Pages via `VITE_BASE_PATH`).
- **A10** — O conjunto inicial de Marcos Históricos (FR28) será uma lista curada estática de ~20 eventos Brasil/Mundo (1850–2026) em `pt-BR`.
- **A11** — No modo de compartilhamento com `hide_living_details = true` (BR21), pessoas sem data de óbito mantêm seu espaço estrutural na árvore para não quebrar a linhagem dos filhos, mas exibem rótulo protegido (`"Pessoa em vida"`), ocultando data exata de nascimento, locais, notas, fontes e fotos (com opção de desmarcar o toggle caso o dono queira compartilhar tudo com parentes próximos).
- **A12** — Na Onda 2, fotos/galeria em modo local (sem `.env` Supabase) ficam indisponíveis com aviso claro, mantendo o `LocalStorage` leve e livre de estouro de cota (`5 MB`).
- **A13** — A importação GEDCOM (FR30) atribui cores individuais distintas automaticamente (usando a paleta existente da Asherah + `BR08`) para pessoas importadas que não possuam cor definida no arquivo `.ged`.
- **A14** — Cada onda corresponderá a uma sprint dedicada (Sprints 03, 04, 05 e 06), com validação ao vivo pelo usuário antes do merge em `main`.

---

## Out of Scope

- Edição colaborativa simultânea em tempo real (CRDT / múltiplos editores).
- Integração direta via API paga com Ancestry, MyHeritage ou FamilySearch.
- Reconhecimento facial ou restauração/colorização de fotos com IA.
- Aplicativo mobile nativo iOS/Android e anexos de áudio/vídeo.

---

## Open Questions

- Nenhuma pergunta bloqueante aberta (Q1, Q2 e Q3 resolvidas no Discovery `PROBLEM_READY`).

---

## Key Decisions Proposed

1. **Mascaramento de pessoas vivas no servidor PostgreSQL (`BR21` + `A11`):** No link compartilhado somente-leitura, a ocultação de detalhes/fotos de pessoas vivas ocorre dentro da RPC `get_shared_tree` no banco — nunca apenas escondendo no CSS/React — impedindo vazamento via DevTools/Network.
2. **Compressão obrigatória de imagens no cliente + bucket `tree-media` 100% privado (`BR20` + `NFR14`):** Protege simultaneamente a privacidade das fotos familiares (RLS + URLs assinadas) e a cota gratuita de `1 GB` do `Asherah-DB`.
3. **Parser/Serializer GEDCOM e motores genealógicos em TypeScript puro (`NFR20`):** Evita dependências abandonadas ou vulneráveis, facilita testes Vitest e mantém o bundle leve (alinhado ao code-splitting `FR25`).
4. **Roteamento de compartilhamento via `?share=<token>` + `VITE_BASE_PATH` (`NFR19`):** Garante funcionamento perfeito no GitHub Pages (subcaminho) e migração imediata para Cloudflare Pages no futuro sem alterar o código da aplicação.

---

## Review & Adjust

O usuario pode **aprovar, editar, adicionar, remover ou reclassificar** qualquer requisito/regra antes do gate.

- [x] Proposta completa apresentada ao usuario
- [x] Ajustes solicitados incorporados
- [x] IDs estabilizados depois da revisao
- [x] Nenhuma pergunta bloqueante aberta

### User adjustments
- `A09` atualizada (repositório alterado para `PUBLIC` em 2026-12-19).
- Proposta completa de requisitos (`FR20–FR32`, `BR16–BR23`, `NFR13–NFR20`, `A09–A14`) lida e aprovada integralmente pelo Product Owner.
- Adendo aprovado pelo Product Owner (2026-12-19): adicionados **`FR33`** e **`BR24`** na Onda 1 (Sprint 03) para contemplar casos reais de filiação por genitor único (*filho natural*), relações não conjugais/extraconjugais sem mistura na barra e filiação registral/socioafetiva/adotiva opcional.

---

## Gate G1 — REQUIREMENTS READY

**Status:** APPROVED  

**Aprovado pelo usuario:** sim
