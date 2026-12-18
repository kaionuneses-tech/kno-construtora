# Repaginação editorial — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar às páginas públicas (home, catálogo, ficha) o visual "Editorial de luxo" aprovado,
mantendo a casa 3D das 8 etapas, o catálogo e o formulário ligados ao Supabase.

**Architecture:** O site é estático e não tem build. O `css/style.css` é reescrito do zero para as
páginas públicas, e o `admin.html` passa a usar uma cópia congelada do CSS atual (`css/admin.css`).
A home é reestruturada: hero claro, depois um capítulo escuro "A obra" com o palco 3D, que é
carregado sob demanda. Os JS de dados (`catalogo.js`, `imoveis.js`, `imovel.js`) não mudam, e o
CSS novo cobre as classes que eles geram.

**Tech Stack:** HTML, CSS e JS puro (ES5, igual ao código atual), Three.js r157 via CDN,
supabase-js v2 via CDN e Google Fonts. Ferramentas que não vão para o site: ffmpeg (compressão
de imagens), conector Canva (geração de imagens) e painel do navegador do Claude (verificação).

**Spec:** `docs/superpowers/specs/2026-12-18-repaginacao-editorial-design.md`

## Global Constraints

- Sem etapa de build e sem dependências novas no site. Só CDN: `three@0.157.0` e `@supabase/supabase-js@2`.
- Todo o trabalho fica no ramo `repaginacao`. O `main` só muda depois do "pode publicar" do Kaio.
- Frase principal exata: "Nós não entregamos obras. Entregamos conforto para toda a vida.", com "conforto para toda a vida." em destaque dourado.
- Dados que não mudam: telefone `(27) 99794-8029` (`tel:+5527997948029`), `financeiro@enterpriseconstrucoes.com.br`, o endereço atual, `CNPJ 24.060.363/0001-80` e os números `10+`, `240 mil m²`, `63`, `100%`.
- Toda imagem gerada por IA leva a legenda visível "Imagem ilustrativa". Nenhuma recebe nome de obra, metragem ou ano.
- Peso das imagens: a do hero com no máximo 300 KB, as demais com no máximo 200 KB. Fora da primeira tela, usar `loading="lazy"`.
- IDs e atributos que o JS usa e não podem sumir:
  - `#stage`, `#scene`, `#stageFallback`, `#journey`, `.caption[data-step]` (8), `#rail li[data-step]` (8), `#metaPct`, `#metaStage`, `#scrollBar`;
  - `.count[data-to]`;
  - `#destaques`, `#destaquesGrid`;
  - `#contactForm`, `#nome`, `#email`, `#fone`, `#tipo`, `#msg`, `#formNote`;
  - `#nav`, `#navToggle`, `#navLinks`, `#year`, `#preloader`, `#preBar`;
  - os IDs dos filtros de `imoveis.html` (`#filtros`, `#fBusca`, `#fTipo`, `#fEmp`, `#fQuartos`, `#fPreco`, `#fStatus`, `#fOrdem`, `#fLimpar`, `#resultadoInfo`, `#lista`) e o `#conteudo` de `imovel.html`.
- Classes que o JS gera e que o CSS novo precisa estilizar: `uni-grid uni-card uni-foto uni-body uni-tipo uni-local uni-preco uni-specs uni-status sem-foto vazio skeleton ficha ficha-desc ficha-sec ficha-side galeria-main galeria-thumbs gal-nav gal-prev gal-next gal-contador preco-box spec-grid contact-form field form-note btn btn-ghost btn-gold btn-block invalid on ok toast db-aviso`.
- Âncora `#projetos` preservada (agora é a seção "O que entregamos").
- `prefers-reduced-motion: reduce`: nenhum conteúdo depende de animação para aparecer.

## Review Focus

1. **Supabase fora do ar ou catálogo vazio:** a home continua inteira, os destaques ficam ocultos, o catálogo mostra a mensagem de vazio/indisponível e o formulário mostra o erro em `#formNote`. → teste na Task 6 e na Task 8.
2. **Three.js não carrega (CDN bloqueada ou sem WebGL):** aparece o `#stageFallback` dentro do capítulo, sem erro que trave o formulário ou os contadores. → teste na Task 5.
3. **Celular a 375 px:** a página não pode ter rolagem lateral (`scrollWidth === clientWidth`) em nenhuma das 3 páginas, inclusive com o e-mail longo. → `verificar.js`, em todas as tasks de página.
4. **Movimento reduzido:** todo `.reveal` fica visível sem precisar rolar. → `verificar.js`, Task 1.
5. **Salto direto para `#contato`** (link do menu) antes de o capítulo carregar o 3D: nenhum erro no console, e as etapas ficam coerentes ao voltar. → teste na Task 5.

---

### Task 1: Verificador das páginas + congelar o admin

**Files:**
- Create: `tests/verificar.js`
- Create: `css/admin.css` (cópia byte a byte do `css/style.css` atual)
- Modify: `admin.html:13` (`css/style.css` → `css/admin.css`)

**Interfaces:**
- Produces: `window.verificarPagina(opcoes) -> { ok: boolean, falhas: string[] }`, carregado no painel do navegador com
  `await fetch('/tests/verificar.js').then(r=>r.text()).then(eval)`.
  `opcoes = { pagina: "home"|"imoveis"|"imovel"|"admin" }`.

- [ ] **Step 1: Escrever `tests/verificar.js` com estas checagens (cada falha é uma string em `falhas`):**
  - todos os IDs da lista de Global Constraints existem na página correspondente (home: grupo do 3D, contadores, destaques, form e nav; imoveis: filtros; imovel: `#conteudo`);
  - `document.documentElement.scrollWidth === document.documentElement.clientWidth`;
  - toda `<img>` tem `alt` (pode ser vazio só se tiver `aria-hidden` no pai);
  - home: `document.querySelectorAll('.caption[data-step]').length === 8` e `#rail li[data-step]` também 8;
  - home: `#journey` **não** contém `.hero` (no layout atual contém, então o teste falha);
  - home: o texto da página contém "conforto para toda a vida." e **não** contém "Substitua as artes", "Residencial Aurora", "Casa Ventura" nem "Centro Logístico KN";
  - home: toda `img[src*="assets/ambientes/"]` tem um elemento próximo (`figure figcaption` ou `.ilustrativa`) com o texto "Imagem ilustrativa";
  - se `matchMedia('(prefers-reduced-motion: reduce)').matches`: todo `.reveal` tem `getComputedStyle(el).opacity === "1"`;
  - admin: `getComputedStyle(document.body).backgroundColor === "rgb(8, 13, 27)"`.
- [ ] **Step 2: Rodar na home atual (localhost:5173) e confirmar que falha.** Esperado: `ok:false`, com falhas sobre `#journey contém .hero`, "Substitua as artes" e os nomes inventados.
- [ ] **Step 3: Copiar `css/style.css` → `css/admin.css` e trocar o link no `admin.html`.**
- [ ] **Step 4: Rodar `verificarPagina({pagina:"admin"})` em `/admin.html`.** Esperado: `ok:true`.
- [ ] **Step 5: Commit** (`tests/verificar.js css/admin.css admin.html`): "Verificador de páginas e CSS próprio para o admin".

### Task 2: Imagens de ambientação

**Files:**
- Create: `assets/ambientes/fachada.jpg` (hero, 1600 px de largura, ≤300 KB), `sala.jpg`, `cozinha.jpg`, `area-externa.jpg`, `detalhe.jpg` (1200 px de largura, ≤200 KB cada)

**Interfaces:**
- Produces: os 5 caminhos acima, usados nas Tasks 4 e 7.

- [ ] **Step 1: Gerar cada imagem pelo Canva (`generate-image`).** Prefixo de estilo comum: "Fotografia de arquitetura residencial contemporânea de alto padrão, litoral do Espírito Santo, luz dourada de fim de tarde, materiais: concreto aparente claro, madeira, vidro, detalhes em metal dourado; sem pessoas, sem texto, sem logotipos; fotografia editorial, lente 35mm." Cenas:
  - fachada: casa térrea/assobradada vista da rua ao entardecer, janelas iluminadas;
  - sala: sala ampla, pé-direito duplo;
  - cozinha: cozinha integrada com ilha;
  - área externa: piscina e deck;
  - detalhe: close de brise dourado com sombra na parede.
- [ ] **Step 2: Baixar e comprimir com ffmpeg** (`-vf scale=1600:-2` ou `1200:-2`, `-q:v` ajustado até caber no limite). Conferir o tamanho com `ls -l`. Esperado: todas dentro do limite.
- [ ] **Step 3: Se uma imagem sair ruim ou não puder ser gerada,** não criar o arquivo e registrar o nome dela. A Task 4 usa o bloco provisório `.ilustrativa--vazia` no lugar, e o Kaio é avisado na prévia.
- [ ] **Step 4: Commit** (`assets/ambientes/`): "Imagens de ambientação geradas por IA".

### Task 3: Fundação visual do novo `style.css`

Invocar `frontend-design:frontend-design` antes de escrever o CSS.

**Files:**
- Modify (reescrever): `css/style.css`
- Modify: `<link>` das fontes em `index.html:12`, `imoveis.html:12` e `imovel.html:12`

**Interfaces:**
- Produces (variáveis CSS usadas por todas as tasks seguintes):
  - `--ivory` (fundo claro), `--paper` (fundo alternado), `--ink` (texto, navy), `--ink-soft`, `--navy-900` (capítulo escuro e rodapé), `--gold`, `--gold-deep` (dourado legível sobre marfim), `--line`;
  - `--font-display` (Cormorant Garamond) e `--font-body`;
  - `--wrap`, `--ease`.
- Produces (componentes): `.wrap`, `.eyebrow`, `.btn`, `.btn-gold`, `.btn-ghost`, `.btn-block`, `.reveal`/`.reveal.in` (+ `delay-1..3`), `.nav` (com `.nav.solid`, `.nav-logo`, `.nav-links`, `.nav-links.open`, `.nav-cta`, `.nav-toggle`), `.footer`, `.footer-grid`, `.footer-logo`, `.footer-bar`, `.toast` (+ `.erro`), `.field`, `.invalid`, `.form-note`/`.ok`, `.db-aviso`, `.skeleton`, `.scroll-progress`.

- [ ] **Step 1: Escrever tokens, base tipográfica e os componentes acima.** O bloco `@media (prefers-reduced-motion: reduce)` deixa `.reveal` com `opacity:1; transform:none`, e as regras `overflow-wrap:anywhere` continuam nos links de contato e do rodapé.
- [ ] **Step 2: Rodar `verificarPagina` em `/imoveis.html` a 1440 px e a 375 px.** Esperado: sem falha de IDs e sem rolagem lateral. As falhas de conteúdo da home ainda são esperadas.
- [ ] **Step 3: Commit:** "Base visual editorial (tokens, tipografia, nav, rodapé, botões)".

### Task 4: Home — estrutura nova (sem o 3D)

Invocar `scroll-craft` para o roteiro de rolagem e o hero em camadas, aplicando só o que cabe num site estático sem vídeo.

**Files:**
- Modify: `index.html` (o `<main>` inteiro, o menu e o rodapé)
- Modify: `css/style.css` (seções da home)

**Interfaces:**
- Consumes: os tokens e componentes da Task 3 e as imagens da Task 2.
- Produces: esta ordem de seções:
  - `section.hero` (fora do `#journey`);
  - `section.manifesto` (com `.count[data-to]`);
  - `#journey > section#obra.build.chapter` (captions, rail e meta, com os mesmos IDs, e `#stage` **dentro** do capítulo);
  - `section#destaques[hidden]`;
  - `section#servicos`;
  - `section#projetos.entregamos` (`figure > img + figcaption` "Imagem ilustrativa · <ambiente>");
  - `section#processo`;
  - `section#contato`;
  - `footer.footer`.

  Classe do bloco provisório: `.ilustrativa--vazia`.

- [ ] **Step 1: Reescrever o `<main>` na ordem acima.** Os textos de serviços, processo, legendas das 8 etapas, contato e rodapé são copiados do `index.html` atual. A seção "Projetos" sai, com os nomes inventados e o aviso "Substitua as artes".
- [ ] **Step 2: Estilizar as seções.** O hero e as seções claras usam fundo marfim. O capítulo `.chapter` usa fundo `--navy-900` com `position:relative`, e o `#stage` fica `position:sticky` dentro dele.
- [ ] **Step 3: Rodar `verificarPagina({pagina:"home"})` a 1440 px e a 375 px.** Esperado: `ok:true`.
- [ ] **Step 4: Commit:** "Home editorial: nova estrutura de seções".

### Task 5: Home — capítulo 3D sob demanda

**Files:**
- Modify: `js/main.js` (`measure`, `onScroll`, `bootScene`, `start`, `initPreloader`)
- Modify: `index.html` (remover os `<script>` de `three.min.js` e `scene.js` do fim)

**Interfaces:**
- Consumes: `KNOScene.init(canvas) -> { setProgress(p), setActive(b), resize() }` (`js/scene.js:4`), sem mudar.
- Produces: `loadScene() -> Promise<void>` em `main.js`. Ela injeta `https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.min.js` e depois `js/scene.js`, e chama `bootScene()`. Se falhar, chama `fallback()`.

- [ ] **Step 1: Escrever no `tests/verificar.js` a checagem do 3D na home:**
  - antes de rolar, `typeof window.THREE === "undefined"`;
  - depois de `document.querySelector('#obra').scrollIntoView()` e 3 s de espera, `window.THREE` existe ou `#stageFallback` está visível;
  - com `#obra` no topo, `#metaStage.textContent === "Terreno"`;
  - no fim de `#obra`, `"Entrega"`.
- [ ] **Step 2: Rodar.** Esperado: falha, porque hoje o THREE carrega no início.
- [ ] **Step 3: Implementar.**
  - **Progresso:** `p = clamp((y - journey.offsetTop) / (journey.offsetHeight - vh), 0, 1)`.
  - **Medidas:** `measure()` passa a guardar `journeyStart`, e `setActive` vale só enquanto o capítulo está na tela.
  - **Carregamento:** um IntersectionObserver com `rootMargin: "100% 0px"` em `#obra` chama `loadScene()` uma vez.
  - **Preloader:** termina no `load` da página, sem esperar o 3D.
  - **Barra e finale:** a `#scrollBar` continua medindo o documento inteiro, e `stage.classList.toggle("finale", p > 0.9)` continua.
- [ ] **Step 4: Rodar de novo, incluindo o Review Focus 2 e 5.**
  - Simular a falha da CDN trocando temporariamente a URL do three por uma inválida. Esperado: `#stageFallback` visível e o form funcionando.
  - Clicar em "Contato" no menu logo ao abrir a página. Esperado: console sem erros.
  - Esperado: `ok:true` nos dois tamanhos.
- [ ] **Step 5: Commit:** "Capítulo 3D carrega sob demanda e conta as 8 etapas dentro dele".

### Task 6: Luz de entardecer na cena

**Files:**
- Modify: `js/scene.js:114` (fog), `:139-160` (hemi, sun, rim, fill), `:873-874` (`skyFog`, `duskFog`)

- [ ] **Step 1: Ajustar só as cores e intensidades** para um entardecer dourado, harmonizando com `--navy-900` e `--gold`. A geometria, a timeline `T` e a câmera não mudam.
- [ ] **Step 2: Conferir visualmente as etapas 0, 3, 6 e 7** (screenshot a 1440 px). Esperado: casa legível em todas, céu sem faixa clara cortando o capítulo, e a fundação e a terra ainda distinguíveis.
- [ ] **Step 3: Rodar o Review Focus 1.** Trocar temporariamente o `KNO_SUPABASE_URL` por um host inválido e recarregar. Esperado: `#destaques` oculto e nenhuma seção quebrada. Desfazer a troca.
- [ ] **Step 4: Commit:** "Cena 3D com luz de entardecer".

### Task 7: Catálogo e ficha no estilo novo

**Files:**
- Modify: `imoveis.html` e `imovel.html` (cabeçalho da página, menu, rodapé e logo; sem mexer nos IDs)
- Modify: `css/style.css` (as classes geradas pelo JS listadas em Global Constraints, mais `.page`, `.page-head`, `.filtros`, `.voltar`, `.resultado-info`)

- [ ] **Step 1: Estilizar.** Cards com foto grande, título em serifada e preço em `--gold-deep`. A ficha ganha galeria larga e a coluna `.ficha-side` fixa (`sticky`) no desktop.
- [ ] **Step 2: Rodar `verificarPagina`** em `/imoveis.html` e em `/imovel.html?id=<id de um imóvel real>`, a 1440 px e a 375 px. Esperado: `ok:true` e os 2 imóveis do banco aparecendo. Os filtros "Tipo" e "Limpar" continuam funcionando.
- [ ] **Step 3: Rodar o Review Focus 1 no catálogo,** com o mesmo host inválido. Esperado: mensagem `.vazio` / `.db-aviso` legível no fundo claro.
- [ ] **Step 4: Commit:** "Catálogo e ficha do imóvel no estilo editorial".

### Task 8: Verificação final e prévia para o Kaio

- [ ] **Step 1: Rodar `verificarPagina` nas 4 páginas** a 1440 px, a 375 px e com `prefers-reduced-motion` emulado. Esperado: todas com `ok:true`.
- [ ] **Step 2: Ler o console nas 3 páginas públicas.** Esperado: nenhum erro.
- [ ] **Step 3: Enviar um contato de teste pelo formulário?** Não. Só confirmar que a validação mostra "Preencha nome e e-mail…" quando o form é enviado vazio, para não criar um lead falso.
- [ ] **Step 4: Tirar screenshots** do hero, do capítulo (etapas 0 e 7), da galeria e do contato, no desktop e no celular, e abrir a prévia no painel do navegador para o Kaio.
- [ ] **Step 5: Só com o "pode publicar" do Kaio:** `git switch main && git merge --ff-only repaginacao && git push origin main`. Depois, confirmar no ar com `curl` em `https://enterpriseconstrucoes.com.br/?v=<timestamp>` e procurar "conforto para toda a vida.".
