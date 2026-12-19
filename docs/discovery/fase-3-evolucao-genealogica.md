# Discovery — Fase 3+: Evolução Genealógica Completa, Memória Visual, Interoperabilidade e Produção

**Status:** PROBLEM_READY  
**Classificacao de Processo:** HEAVY PROCESS  
**Origem:** usuario (ideação guiada por referências de mercado sobre base Sprint 01 + Sprint 02)  
**Data:** 2026-12-18

---

## Intent

Transformar a **Árvore Crono-Genealógica – Asherah** — hoje um aplicativo funcional em nuvem com linha do tempo proporcional, mistura subtrativa RYB e isolamento multiusuário no `Asherah-DB` (Sprints 01 e 02) — em uma **plataforma genealógica completa de nível de referência** (inspirada em FamilySearch, Ancestry, MyHeritage, Geni, Gramps, MacFamilyTree e padrão GEDCOM), reunindo identidade genealógica rica, inteligência cronológica automática, memória fotográfica segura, interoperabilidade (GEDCOM + exportação visual), gestão multi-árvores, compartilhamento somente-leitura e publicação em produção HTTPS.

---

## Problem

Embora o MVP local e a camada segura de nuvem já estejam operacionais (`43 pts` entregues nas Sprints 01–02), pesquisadores familiares enfrentam lacunas concretas ao montar árvores reais com múltiplas gerações:

1. **Modelagem de identidade incompleta:** existe apenas um campo `name`, impedindo distinguir **nome de solteira(o)/nascimento**, **nome de casada(o)** (inclusive em recasamentos) e **apelido/nome conhecido**, bem como registrar locais, profissão, biografia e fontes de certidões.
2. **Rigidez de datas para antepassados antigos:** o sistema exige datas exatas `DD/MM/AAAA`, dificultando ou bloqueando o registro de ancestrais dos séculos XIX/XX quando só se conhece o ano ou uma aproximação (`~1895`, `antes de 1940`).
3. **Baixa inteligência cronológica derivada:** o usuário precisa calcular mentalmente a idade dos pais no nascimento de cada filho, a idade da pessoa em cada marco, a duração de casamentos/viuvez, o grau de parentesco entre membros distantes e quantos anos duas pessoas conviveram.
4. **Ausência de memória visual (fotos/documentos):** a árvore exibe apenas iniciais (`AN`, `HA`), sem fotos de perfil nem galeria de retratos antigos e certidões digitalizadas.
5. **Falta de validação genealógica e contexto histórico:** erros comuns de digitação (filho nascido antes dos pais, óbito antes do nascimento de um filho) passam sem alerta, e a régua cronológica não situa visualmente a família nos grandes marcos históricos.
6. **Ilha de dados e dificuldade de compartilhamento:** não é possível importar/exportar no padrão universal **GEDCOM (`.ged`)**, exportar a linha do tempo visual em alta resolução (**PNG/SVG/PDF**) para impressão/família, alternar entre múltiplas árvores (apesar de `public.trees` já existir no banco) nem compartilhar uma árvore em modo somente-leitura com parentes.
7. **Prontidão de produção pendente:** o bundle JS único está em `505,5 kB` (acima do alerta de `500 kB` do Vite) e o app ainda roda apenas em `localhost`.

---

## Users / Stakeholders relevantes

- **Curador / Pesquisador Familiar (usuário autenticado):** cadastra dados históricos, anexa fotos/fontes, verifica inconsistências, gerencia múltiplas árvores (ex.: ramo paterno e materno) e gera exportações/links para a família.
- **Parentes Convidados (leitores somente-leitura):** exploram a árvore, fotos e curiosidades cronológicas por link compartilhado sem risco de alterar dados ou sem necessidade de dominar o editor.
- **Usuários Migrantes de Outras Plataformas (FamilySearch, Ancestry, MyHeritage, Gramps, Geni):** possuem árvores prontas em formato `.ged` (GEDCOM) e precisam importá-las na Asherah sem redigitação manual.
- **Product Owner / Operação (`Informmagic`):** prioriza as ondas de entrega, aprova dependências externas, zela pelos limites do plano gratuito (Supabase `Asherah-DB` + Storage + hospedagem estática HTTPS) e pela conformidade de privacidade/LGPD para pessoas vivas.

---

## Current Situation

- **Sprints 01 e 02 concluídas e integradas em `main` (`c6471db`):**
  - Frontend React 19 + TypeScript 5.7 + Vite 8 + Tailwind CSS v4 + Vitest (`39/39` testes verdes) + GitHub Actions CI.
  - Visual consolidado: cabeçalho compacto de 2 linhas, altura de linha `ROW = 39px`, mistura RYB (`mixPigmentColors`), diferenciação de cruzamentos (`BR08`), modo foco geracional (`FR08`) e marcos estritamente nucleares (`BR06`).
  - Banco `Asherah-DB` (Supabase PostgreSQL 17, `sa-east-1`): tabelas `public.trees`, `public.people`, `public.marriages`, FK composta `(tree_id, user_id)`, 12 políticas RLS estritas, RPC transacional `replace_user_tree` (`SECURITY INVOKER`) e `0` alertas em `get_advisors(security)`.

---

## Desired Outcome

Entregar todas as **12 frentes aprovadas** de maneira incremental, testada e segura, evoluindo a Asherah para uma plataforma genealógica completa em produção HTTPS, mantendo:
- **Zero regressão** na estética editorial, no motor de cores RYB, no cabeçalho compacto e na densidade `ROW = 39px`;
- **Retrocompatibilidade total** com árvores já salvas no `Asherah-DB` e arquivos JSON da Sprint 01/02;
- **Segurança comprovada** (RLS estrito em novas tabelas e no `storage.objects`, zero vazamento de dados privados em links compartilhados).

---

## Success Criteria

1. **Identidade & Precisão:** usuário consegue cadastrar nome de solteira(o), nome de casada(o), apelido, datas parciais/aproximadas, locais, profissão, biografia e fontes, com persistência completa no `Asherah-DB` e no JSON.
2. **Inteligência Cronológica & Qualidade:** a ficha de detalhes exibe automaticamente idades nos marcos (inclusive idade de pai e mãe no nascimento de cada filho) e durações; o verificador aponta inconsistências sem bloquear o trabalho; a calculadora responde parentesco e tempo de convivência entre quaisquer duas pessoas.
3. **Memória Visual Segura:** upload de avatar e galeria de fotos/documentos com compressão client-side, bucket privado no Supabase Storage, políticas RLS em `storage.objects` e `0` alertas no `get_advisors(security)`.
4. **Descoberta & Interoperabilidade:** busca com salto/foco no canvas, filtros, estatísticas da família, marcos históricos opcionais na régua, import/export GEDCOM (`.ged`) funcional com testes automatizados e exportação visual (PNG/SVG/PDF) fiel às cores RYB.
5. **Multi-Árvores, Compartilhamento & Produção:** troca/criação/renomeação de múltiplas árvores sobre `public.trees`, compartilhamento somente-leitura revogável com proteção para pessoas vivas, build Vite sem aviso de chunk `> 500 kB` (code-splitting) e app publicado em URL HTTPS operacional.
6. **Qualidade Contínua:** suíte Vitest cobrindo todas as novas regras puras, CI verde no GitHub Actions em todos os PRs e validação visual de cada onda antes do merge.

---

## Scope

### IN (Todas as 12 frentes aprovadas — organizadas em 4 Ondas Incrementais / Sprints 03 a 06)

- **Onda 1 (sugestão: Sprint 03 — Identidade Genealógica, Inteligência Cronológica & Code-Splitting):**
  1. **Item 1:** Nome de nascimento (solteira/o), nome de casada(o) (suportando múltiplos casamentos) e apelido/nome de exibição; além de **filiação por genitor único** (*filho natural* / mãe ou pai solo), **tipos de união** (`casamento`, `união estável`, `relação não conjugal / biológica sem mistura na barra`) e **filiação registral/socioafetiva/adotiva** opcional.
  2. **Item 2:** Datas parciais e aproximadas (`exact`, `year_only`, `approx`, `before`, `after`) com posicionamento proporcional e sinalização discreta na barra.
  3. **Item 3:** Locais (nascimento, casamento, óbito), profissão, notas biográficas e referências de fontes documentais.
  4. **Item 4:** Inteligência cronológica na ficha de detalhes (idade da pessoa em cada evento, idade do pai e da mãe no nascimento do filho, duração de casamentos/viuvez/intervalos).
  5. **Item 7:** Verificador de Consistência Genealógica (alertas não bloqueantes de anomalias cronológicas).
  6. **Item 12 (parte 1):** Code-splitting em `frontend/vite.config.ts` (`manualChunks` + chunks `< 500 kB`).

- **Onda 2 (sugestão: Sprint 04 — Memória Visual Segura, Busca, Parentesco & Contexto Histórico):**
  7. **Item 8:** Foto de perfil (avatar) + Galeria de Memórias (retratos/certidões com data e legenda) via **Supabase Storage** privado + RLS em `storage.objects` + compressão client-side.
  8. **Item 5:** Calculadora de Parentesco (caminho genealógico em pt-BR) + "Tempo de Convivência" entre duas pessoas.
  9. **Item 6:** Faixa opcional de Marcos Históricos (Brasil/Mundo) na régua cronológica.
  10. **Item 9:** Busca rápida com salto e foco no canvas, filtros (vivos/falecidos, geração, ramo) e painel de estatísticas da família.

- **Onda 3 (sugestão: Sprint 05 — Interoperabilidade GEDCOM & Exportação Visual):**
  11. **Item 10:** Importação e Exportação **GEDCOM (`.ged` 5.5.1 / 7.0)** + Exportação visual em alta resolução (**PNG / SVG / PDF** para impressão e compartilhamento).

- **Onda 4 (sugestão: Sprint 06 — Multi-Árvores, Compartilhamento Somente-Leitura & Produção HTTPS):**
  12. **Item 11:** Gestão de **múltiplas árvores** sobre `public.trees` (criar, renomear, duplicar/excluir, alternar) + **Link de compartilhamento somente-leitura** revogável com proteção de privacidade para pessoas vivas.
  13. **Item 12 (parte 2):** **Deploy contínuo HTTPS** em produção no **GitHub Pages** (via GitHub Actions usando `VITE_BASE_PATH` e `?share=<token>`, já preparado para futura migração limpa para **Cloudflare Pages**) + configuração de Redirect URLs no Supabase Auth.

### OUT (Fora deste roadmap de 4 ondas)
- Edição colaborativa simultânea em tempo real (múltiplos editores simultâneos / CRDT).
- Integração direta via API proprietária paga com Ancestry, MyHeritage ou FamilySearch (interoperabilidade será via padrão aberto GEDCOM `.ged`).
- IA generativa para restauração/colorização de fotos ou reconhecimento facial automático.
- Aplicativos nativos mobile (iOS/Android) — mantém foco web desktop-first responsivo.

### LATER (Evoluções futuras pós-Fase 3)
- Convite colaborativo com papéis (`editor` / `viewer`) por e-mail na mesma árvore.
- Anexos de áudio/vídeo (história oral gravada).
- Modo offline-first completo com PWA e sincronização de conflitos.

---

## Constraints / Feasibility

- **Orçamento / Free Tier (`Asherah-DB`):** Supabase Free Tier oferece `500 MB` de banco e `1 GB` de Storage. Para viabilidade sem custo imediato, imagens devem ser redimensionadas e comprimidas no navegador (ex.: WebP/JPEG, avatar `<= 150 KB`, foto de galeria `<= 500 KB`, resolução máx. `1200px`) com limite configurável de anexos.
- **Segurança & LGPD (Privacidade de Mídia e Pessoas Vivas):**
  - Bucket de Storage deve ser **privado** (`public = false`), com RLS em `storage.objects` validando `(storage.foldername(name))[1] = (select auth.uid())::text` e acesso via URLs assinadas temporárias.
  - Compartilhamento somente-leitura **jamais** deve abrir `SELECT` público nas tabelas `trees`/`people`/`marriages`; deve operar via token opaco revogável (`tree_shares`) consumido por RPC `SECURITY DEFINER` rigorosamente restrita (ou Edge Function) que retorna apenas o snapshot permitido daquela árvore específica.
- **Retrocompatibilidade:** todas as novas colunas em `people`/`marriages` devem ser anuláveis ou ter default seguro; arquivos JSON da Sprint 01/02 devem continuar importáveis sem perda de dados; fallback `LocalStorageRepository` sem `.env` continua funcional (com mídia local em Data URL reduzida ou desabilitada graciosamente).
- **Integridade Visual:** o cabeçalho de 2 linhas e a altura `ROW = 39px` devem ser preservados; novas ferramentas entram via menus compactos, barra de busca discreta, popovers ou abas no drawer lateral.
- **Governança de Dependências (Regra 6):** bibliotecas novas (ex.: exportação PDF/PNG se necessário) exigem proposta e aprovação prévia; lógica de datas parciais, idades, consistência, parentesco e GEDCOM será priorizada em TypeScript puro (zero dependências desnecessárias).
- **Maturidade ScrumAIDev:** manter **Nível 2 (Contract-First)** atualizando `docs/contracts/supabase_tree_repository.yaml` (e contratos novos para Storage/Share) antes de cada onda que alterar schema ou boundaries.

---

## Assumptions

- `[ASSUMPTION]` **A1 (Nomes múltiplos em casamentos):** uma pessoa pode registrar `birthName` (nome de nascimento/solteira), `marriedName` (nome atual adotado após casamento) e `nickname` (apelido), mantendo o campo `name` sincronizado como nome de exibição principal para retrocompatibilidade.
- `[ASSUMPTION]` **A2 (Datas parciais na régua):** para posicionamento matemático na régua cronológica, uma data `year_only` ou `approx` usa `01/07/AAAA` (meio do ano) como âncora visual interna, exibindo sempre o texto humano correto (`1912`, `~1895`, `antes de 1940`) na UI e sem inventar dia/mês falso nos cálculos de idade (exibindo `~28 anos` quando alguma das datas for aproximada).
- `[ASSUMPTION]` **A3 (Marcos Históricos):** o conjunto inicial de marcos históricos (ex.: 15–25 eventos marcantes do Brasil e do mundo de 1850 a 2026) será curado estaticamente no frontend em `pt-BR`, com possibilidade futura de marcos personalizados.
- `[ASSUMPTION]` **A4 (GEDCOM escopo prático):** o importador/exportador GEDCOM cobrirá tags padrão essenciais (`INDI`, `FAM`, `NAME`, `GIVN`, `SURN`, `_MARNM`, `NICK`, `BIRT`, `DEAT`, `MARR`, `DIV`, `DATE` com `ABT`/`BEF`/`AFT`, `PLAC`, `OCCU`, `NOTE`, `SOUR`, `FAMC`, `FAMS`, `HUSB`, `WIFE`, `CHIL`), preservando compatibilidade com arquivos exportados pelo FamilySearch, MyHeritage, Ancestry e Gramps.
- `[ASSUMPTION]` **A5 (Exportação visual):** exportação **SVG** será vetorial nativa (nítida em qualquer zoom/impressão), **PNG** será rasterizada em alta resolução (2x/3x) via Canvas e **PDF** poderá usar impressão vetorial estruturada ou biblioteca leve aprovada na Sprint 05.
- `[ASSUMPTION]` **A6 (Limites de mídia):** cada pessoa poderá ter 1 avatar + até 10 imagens na galeria (máx. 500 KB após compressão no navegador, formatos JPEG/PNG/WebP), protegendo a cota gratuita de 1 GB do `Asherah-DB`.

---

## Risks

| Risco | Impacto | Mitigação |
|---|---|---|
| **Escopo gigante em uma única sprint** (12 frentes juntas) | Alto (atraso, regressões, PR impossível de revisar) | Fatiamento obrigatório em **4 Ondas/Sprints (03–06)** com valor utilizável e validação ao vivo ao final de cada onda. |
| **Exposição acidental de dados/fotos de pessoas vivas** via link compartilhado ou bucket público | Crítico (LGPD / privacidade familiar) | Bucket 100% privado com RLS em `storage.objects`; link compartilhado via token revogável + opção explícita de mascaramento de pessoas vivas + auditoria `get_advisors` em cada migration. |
| **Estouro da cota de 1 GB do Supabase Storage** com fotos de celular sem compressão | Médio | Compressão/redimensionamento obrigatório no cliente antes do upload + validação de MIME/tamanho no bucket e no client. |
| **Variações de dialetos GEDCOM** (datas em inglês/português, encodings UTF-8/ANSEL, sobrenomes entre barras `/Silva/`) | Médio | Parser defensivo com tabela de mapeamento de meses/modificadores (`ABT/BEF/AFT`), relatório de avisos na importação e bateria de fixtures de teste no Vitest. |
| **Poluição visual do canvas compacto** com muitos controles novos (busca, filtros, histórico, árvores, alertas) | Médio | Manter o cabeçalho de 2 linhas enxuto; agrupar ferramentas secundárias em menus/popovers ou abas do drawer lateral. |
| **Caminhos genealógicos complexos** (casamento entre primos, meios-irmãos, múltiplos casamentos) na calculadora de parentesco | Baixo/Médio | Algoritmo BFS sobre o grafo de ancestralidade retornando o caminho mais curto e listando vínculos múltiplos quando existirem, coberto por testes unitários. |

---

## Open Questions

- ~~`[BLOCKING: sim]` **Q1 — Privacidade no Compartilhamento Somente-Leitura (Item 11):**~~ **RESOLVIDA → Opção A:** Link secreto revogável (parentes abrem sem precisar criar conta), com toggle opcional *"Ocultar detalhes e fotos de pessoas vivas"* ao gerar o link.
- ~~`[BLOCKING: sim]` **Q2 — Exibição de Nome de Solteira(o) vs. Casada(o) na Barra (Item 1):**~~ **RESOLVIDA → Opção A:** Exibir na barra o **nome atual/casada(o)** (ou o escolhido como preferido na ficha), exibindo *"nascida [Nome de Solteira]"* no tooltip/ficha e registrando a mudança no marco de casamento.
- ~~`[BLOCKING: sim]` **Q3 — Fatiamento em 4 Ondas & Provedor de Deploy HTTPS (Item 12):**~~ **RESOLVIDA:** Fatiamento nas **4 ondas (Sprints 03 → 06)** confirmado; provedor inicial definido como **GitHub Pages** (com `VITE_BASE_PATH` e `?share=<token>` preparados para futura migração limpa para **Cloudflare Pages**).

---

## Review & Adjust

- [x] Q1 e Q2 respondidas pelo usuário (Opção A em ambas)
- [x] Q3 definida (GitHub Pages preparado para Cloudflare Pages + confirmação das 4 ondas)
- [x] Aprovação explícita final para marcar `PROBLEM_READY`

### User adjustments
- **Q1:** Opção A aprovada (link secreto revogável sem login + toggle opcional de ocultação de dados/fotos de pessoas vivas).
- **Q2:** Opção A aprovada (nome atual/casada(o) ou preferido na barra + *"nascida [Nome de Solteira]"* no tooltip/ficha + marco de mudança no casamento).
- **Q3:** Fatiamento nas 4 ondas (Sprints 03 → 06) confirmado; deploy inicial via **GitHub Pages** (preparado com `VITE_BASE_PATH` para futura migração limpa para **Cloudflare Pages**).
- **Adendo Genealógico Real (2026-12-19):** Incorporado à Onda 1 suporte a: (1) filiação por genitor único (*filho natural* / paternidade não declarada), (2) tipos de união (`casamento`, `união estável` e `relação não conjugal / biológica` sem alterar a cor da barra dos genitores, com linha tracejada RYB para o filho) e (3) vínculo opcional de filiação registral/socioafetiva/adotiva.

---

## Gate G0 — PROBLEM READY

**Status:** APPROVED  

**Aprovado pelo usuario:** sim
