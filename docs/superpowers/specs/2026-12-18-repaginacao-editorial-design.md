# Repaginação editorial do site da Enterprise Construções

Data: 2026-12-18 · Situação: aguardando aprovação do Kaio (revisado após a checagem do revisor)

## Por que

O site atual (versão salva na tag `v1-antes-da-repaginacao`) funciona e o Kaio gosta dele,
mas acha o visual **simples demais**. Ele quer ver uma versão nova, mais sofisticada,
para comparar com a atual. A versão nova é uma **proposta**: só vai ao ar se ele aprovar
a prévia. Se não gostar, a atual continua como está.

## Metas

- Visual de construtora de alto padrão, na direção **"Editorial de luxo"**, escolhida pelo
  Kaio entre três esboços: fundo marfim, tipografia serifada elegante, muito espaço em branco,
  imagens grandes e detalhes em dourado. A identidade continua a mesma: navy, dourado e a logo
  oficial (`assets/logo.png`).
- **Manter a animação 3D da casa sendo construída**: as mesmas 8 etapas e a mesma casa.
  Ela passa a ser uma seção escura, como um capítulo à parte dentro da página clara.
- Aplicar a repaginação ao **site público inteiro**: `index.html`, `imoveis.html` e `imovel.html`,
  todos no mesmo estilo.
- Gerar imagens com IA para dar riqueza visual, já que não existem fotos reais de obras.
- Mostrar uma prévia ao Kaio **antes** de publicar.

## Não-metas

- Trocar a casa por um prédio. O Kaio escolheu manter a casa (opção A).
- Mudar o banco (Supabase), as tabelas, as regras de segurança ou o fluxo de contatos.
- Repaginar o painel administrativo (`admin.html`). Ele é de uso interno.
- Mudar os textos institucionais além do necessário para o novo layout. A frase principal
  continua "Nós não entregamos obras. Entregamos conforto para toda a vida.", o telefone,
  o e-mail, o endereço, o CNPJ e os números (10+ anos, 240 mil m², 63 obras, 100% no prazo)
  também continuam.

## Anti-metas: seria um fracasso se...

- **Imagens de IA aparecerem como se fossem obras reais da Enterprise.** Toda imagem gerada é
  ambientação e leva a legenda discreta "Imagem ilustrativa". Nenhuma imagem de IA recebe nome
  de empreendimento, metragem ou ano.
- **O formulário de contato, o catálogo ou a ficha do imóvel pararem de funcionar.**
- **O site ficar quebrado ou lento no celular.** Celular é prioridade: foi lá que o Kaio
  encontrou o último problema.
- **O site atual ser alterado antes da aprovação.**

## Restrições

- Site estático, **sem etapa de build**: HTML, CSS e JavaScript puro. Bibliotecas e fontes vêm
  só de CDN, como hoje: Three.js r157, supabase-js v2 e Google Fonts. Hospedagem no GitHub Pages
  com o domínio `enterpriseconstrucoes.com.br`.
- Na máquina tem Node (usado só para ferramentas de verificação, nunca no site). O servidor local
  é `servidor-local.ps1`, na porta 5173.
- **Contratos com o JavaScript que não podem quebrar.** O HTML novo precisa manter os IDs, classes
  e atributos que `js/main.js`, `js/ui.js`, `js/scene.js`, `js/catalogo.js`, `js/imoveis.js` e
  `js/imovel.js` procuram, entre eles:
  - `#stage`, `#scene`, `#stageFallback`, `#journey`, `#captions` e `.caption[data-step]`;
  - `#rail li[data-step]`, `#metaPct`, `#metaStage` e `#scrollBar`;
  - os contadores `data-to` / `data-suffix`;
  - `#destaques`;
  - `#contactForm`, `#nome`, `#email`, `#fone` e `#formNote`.

  Quem implementar deve rodar um grep em cada arquivo JS antes de renomear qualquer coisa.
  Se mudar um nome, muda também no JS.
- O `admin.html` usa hoje o mesmo `css/style.css`. Para ele continuar idêntico, o CSS atual é
  copiado para `css/admin.css`, e o `admin.html` passa a carregá-lo. O `style.css` novo fica só
  para as páginas públicas.
- Respeitar `prefers-reduced-motion`: com movimento reduzido, a página continua completa,
  sem animações de rolagem.
- A imagem principal deve ter no máximo cerca de 300 KB, e as demais, cerca de 200 KB
  (JPG ou WebP, com `loading="lazy"` abaixo da primeira tela).

## Abordagens consideradas

1. **Repaginar o site público inteiro num ramo separado (escolhida pelo Kaio).** Novo
   `style.css` e HTML reestruturado em `index.html`, `imoveis.html` e `imovel.html`. Ficam
   intactos `scene.js` (exceto a luz), a lógica dos JS e o Supabase. Visual coerente em todas
   as páginas, e o risco fica controlado porque a parte que funciona é preservada.
2. **Repaginar só a home.** Seria mais rápido, mas criaria um salto feio de estilo ao clicar
   em "Ver imóveis". Descartada.
3. **Reconstruir do zero com o motor do scroll-craft e portar a casa.** Daria mais "experiência",
   mas joga fora a integração com o banco, que já funciona. O risco é bem maior, sem ganho
   visível a mais. Descartada.

## Decisões do Kaio

- Direção visual: **A · Editorial de luxo**.
- Animação: **a mesma casa e as mesmas 8 etapas**. Muda só a encenação.
- Escopo: **site inteiro** (as páginas públicas).
- Imagens: **geradas por IA**, porque não há fotos reais.
- Processo: a versão atual foi salva antes de tudo (tag `v1-antes-da-repaginacao`, também no
  GitHub), e uma **prévia** é mostrada antes de publicar.

## Decisões minhas (o Kaio pode corrigir)

- **Onde o 3D aparece.** Hoje o palco 3D fica fixo atrás do hero e da construção. Na versão nova,
  o **hero é claro e editorial**, com uma imagem grande, e o palco 3D só aparece no capítulo
  escuro "A obra". Assim a primeira tela fica com cara de revista, e o celular não carrega o 3D
  logo de cara. O `main.js` precisa ligar o palco 3D apenas durante esse capítulo, aproveitando
  a lógica de `setActive` que já existe.
- **Progresso da animação.** As 8 etapas correm só durante o capítulo "A obra": quem entra
  no capítulo vê o terreno vazio, e a casa fica pronta no fim dele. Para isso, o `#journey` passa
  a envolver só o `#obra`, sem o hero, e o `main.js` mede a rolagem a partir do topo do capítulo.
  Se a nova altura mudar o ritmo, os tempos de `STEPS` podem ser ajustados.
- **Carregar o 3D só quando for usado.** Hoje o Three.js e o `scene.js` carregam junto com a
  página. Na versão nova, eles são baixados quando o capítulo "A obra" se aproxima da tela
  (IntersectionObserver), e o `KNOScene.init` roda nesse momento. Isso vale para desktop e
  celular. O fallback sem WebGL continua.
- **Se a imagem de IA não ficar boa ou não sair.** A prévia não fica travada: os lugares das
  imagens recebem blocos provisórios (gradiente navy/dourado com a legenda "Imagem ilustrativa"),
  e eu aviso o Kaio. A prévia nunca vai ao ar com blocos provisórios sem ele concordar.
- **Âncoras.** O `#projetos` continua existindo como âncora da nova seção "O que entregamos",
  para não quebrar os links atuais do botão, do rodapé e das outras páginas.
- **Luz da cena.** Ajustar só as cores e intensidades de luz e névoa em `scene.js` para um tom de
  entardecer dourado, combinando com a paleta. A geometria, as etapas e a câmera continuam iguais,
  salvo algum ajuste fino de enquadramento.
- **Seção Projetos.** Hoje ela mostra três obras com nomes inventados ("Residencial Aurora",
  "Casa Ventura", "Centro Logístico KN") e desenhos provisórios. Ela passa a ser uma galeria de
  **ambientes** ("O que entregamos": fachada, sala, cozinha, área externa), feita com imagens de IA
  e legenda "Imagem ilustrativa", sem nomes de obra. Isso remove os nomes inventados e o aviso
  interno "Substitua as artes abaixo...". Quando houver fotos reais, ela volta a ser um portfólio.
- **Ferramenta de imagens.** O Kaio autorizou gerar pelo Canva: os designs criados ficam na
  conta dele, e ele apaga depois que as imagens estiverem salvas em `assets/ambientes/` e no site.
  Gerar pelo conector do Canva, que já está ligado na conta do Kaio,
  porque o gerador do scroll-craft (kie.ai) exige uma chave paga que não existe aqui. Se a
  qualidade não servir, aí conversamos sobre a chave.
- **Tipografia.** Títulos em serifada elegante (Cormorant Garamond, como no esboço) e texto
  corrido numa sem-serifa limpa. O par exato fica com quem implementar, seguindo o
  frontend-design.

## Estrutura da home nova (de cima para baixo)

1. **Menu:** logo, links (A obra, Serviços, Imóveis, Contato) e o botão "Solicitar orçamento".
   Fica transparente sobre o marfim e ganha fundo ao rolar.
2. **Hero marfim:** pequeno rótulo "Construções · Serra / ES", a frase principal em serifada
   grande com "conforto para toda a vida." em dourado, o subtítulo atual, os dois botões atuais
   e uma imagem grande de IA (fachada ao entardecer) com a legenda "Imagem ilustrativa".
3. **Manifesto + números:** uma frase curta em serifada e os 4 números com contador.
4. **Capítulo escuro "A obra":** a casa 3D com as 8 etapas. As legendas e o trilho são
   redesenhados no estilo editorial (numerais serifados, filetes dourados). O progresso
   (`#metaPct` / `#metaStage`) continua.
5. **Destaques do catálogo** (dados do Supabase, como hoje), em cards editoriais.
6. **Serviços:** os 6 serviços atuais como lista numerada editorial.
7. **O que entregamos:** a galeria de ambientes de IA (ver as decisões acima).
8. **Processo:** os 4 passos atuais numa linha do tempo.
9. **Contato:** formulário com os mesmos campos e IDs, e o bloco com telefone, e-mail e endereço.
10. **Rodapé** navy com logo, links, contatos e CNPJ.

O `imoveis.html` e o `imovel.html` usam a mesma linguagem: cabeçalho editorial, filtros e cards
restilizados, e a ficha com galeria grande. A lógica dos JS continua.

## Como a prévia e a publicação funcionam

- Todo o trabalho acontece no ramo `repaginacao`. O `main` (o site no ar) não é tocado.
- A prévia roda no servidor local (`localhost:5173`), no painel do navegador do Claude.
  O Kaio também pode ver no próprio navegador ou no celular, se estiver na mesma rede.
- Antes da prévia, é preciso verificar:
  - desktop (1440 px), celular (375 px) e movimento reduzido;
  - que a página não tem rolagem lateral (`scrollWidth == clientWidth`);
  - que o console não tem erros;
  - que o catálogo carrega do Supabase;
  - que a animação percorre as 8 etapas.
- Só depois do "pode publicar" do Kaio o ramo é mesclado no `main` e enviado.
  Depois disso, conferir o site no ar.

## O que fica com quem implementar

- O par tipográfico exato, os espaçamentos, os detalhes de animação e transições, desde que
  sejam contidos e editoriais, nunca chamativos.
- O texto do manifesto (uma frase) e as legendas da galeria de ambientes, no tom atual do site.
- Os prompts das imagens de IA: arquitetura residencial contemporânea, de alto padrão, num clima
  de litoral do Espírito Santo, com luz de entardecer, sem pessoas em destaque, sem texto e sem
  marcas.
