# Componentes do modelo

Em todo código dentro do HTML, escreva `&lt;`, `&gt;` e `&amp;`. O modelo numera as linhas e colore palavras-chave, textos e comentários sozinho. Mantenha a ordem dos atributos mostrada aqui, pois o verificador depende dela.

## Config

```html
<script type="application/json" id="config">
{"keywords":["const","if"],"comment":["//"],"labels":{"prev":"Anterior","next":"Próximo","step":"Passo","of":"de","memory":"Memória","heap":"Objetos","output":"Saída","empty":"vazio","line":"Linha","theme":"Tema","light":"Claro","dark":"Escuro","pdf":"Baixar PDF","making":"Gerando PDF…","pdfFail":"Não deu para gerar o PDF. Use a impressão do navegador.","news":"Comandos novos neste bloco","understand":"Entenda:","inGame":"Ver no jogo","close":"Fechar","reset":"Voltar ao original","was":"era","run":"Rodar e conferir","restart":"Recomeçar","yours":"O jogo com o seu código"}}
</script>
```

Liste as palavras-chave da linguagem e os marcadores de comentário de linha. Traduza os `labels` se a página não for em português, incluindo os das missões que não estão no exemplo (a lista completa, com o texto padrão, está em `L = {` no script do modelo), e ajuste `inGame` se o projeto não for um jogo ("Ver no gráfico"). O `<title>` também aparece na barra do topo.

## As duas páginas

Todo o conteúdo fica dentro destas duas `div`, com estes `id`. O modelo cria os botões da barra a partir de `data-titulo` e mostra no índice só as seções da página aberta. Os `id` precisam ser únicos no arquivo inteiro.

```html
<div class="pagina" id="estrutura" data-titulo="Estrutura do Código">...</div>
<div class="pagina" id="pratica" data-titulo="Na Prática">...</div>
```

Para apontar de uma página para a outra, use um link comum: `<a class="atalho" href="#b-nave">Ver estas linhas uma a uma</a>`.

## Bloco de código explicado

Só em "Estrutura do Código". Informe os números das linhas do arquivo; `capturar.mjs` copia o código para a página e acusa qualquer linha não vazia sem explicação, repetida ou fora de ordem.

```html
<article class="bloco" id="b-nave">
<div class="sobre"><div><h3>Criar a nave</h3><p>Para que serve o conjunto.</p><a class="atalho" href="#p-objeto">Ver no jogo</a></div>
<figure class="cena"><div class="palco"><img data-cena="nave" src="" alt="Só a nave na tela"></div></figure></div>
<ol class="linhas" data-fonte="jogo.js">
<li data-linhas="3"><p>Cria a nave com posição e tamanho.</p></li>
<li data-linhas="24-26"><p>Fecham os laços e a função.</p></li>
</ol>
<div class="comandos">...comandos que aparecem aqui pela primeira vez...</div>
<div class="checa" id="c-nave">...pergunta do bloco...</div>
</article>
```

## Pergunta do bloco

Uma por bloco, no fim dele. Ao acertar, o bloco fica marcado como estudado.

```html
<div class="checa" id="c-nave"><h4>A nave começa com <code>vidas: 3</code>. Se a linha 4 sumir, o que aparece no placar?</h4>
<ul class="escolhas">
<li>Três vidas<p>O 3 só existe nessa linha.</p></li>
<li data-certa>A palavra undefined<p>O placar tenta mostrar algo que a nave não tem mais.</p></li>
</ul></div>
```

- Pergunte o que aconteceria se algo mudasse, ou por que uma linha existe. Repetir uma frase do bloco só testa a memória.
- A partir do segundo bloco, aproveite para cobrar também um comando de um bloco anterior. É a única revisão que a página faz deles.
- De duas a quatro opções curtas, uma certa, em posições variadas. As erradas são enganos reais de quem está começando, e o `p` diz por que cada uma falha sem entregar a certa.
- Execute o que for preciso para ter certeza da resposta. Se a opção for código, escreva-a em `<code>`.

## Níveis de leitura

O modelo põe a escolha na abertura quando a página usa as marcas abaixo. Escreva primeiro a versão do iniciante, completa, e depois as variações.

```html
<li data-linhas="17"><p data-nivel="iniciante">Explicação completa.</p><p data-nivel="programo outra">Versão direta.</p></li>
<article class="comando" id="cmd-5" data-cmd=";" data-casa=";" data-s="fluxo" data-basico>...</article>
<aside class="alem" data-nivel="programo outra"><p>O que só interessa a quem já programa.</p></aside>
```

- `data-nivel` vale para qualquer elemento e aceita `iniciante`, `programo` e `outra`. Sem ele, o trecho aparece para todos. Use-o só onde o texto do iniciante cansa quem programa; a maior parte da página é igual.
- `data-basico` marca o comando que quase toda linguagem tem (comentário, comparação, número e texto). Quem programa vê só o nome dele, clicável; os outros comandos viram uma lista enxuta, com o exemplo a um clique. Não marque o que parece comum, mas se comporta de outro jeito aqui.
- `aside.alem`: um por bloco, no máximo, antes da pergunta. Desempenho, segurança, diferença entre versões ou a forma que os profissionais usam. Se couber um exemplo, execute-o. O nível avançado precisa ganhar algo, e não só perder texto.
- Perguntas e missões são as mesmas em todos os níveis, para o progresso continuar valendo. Nada que elas cobram pode estar só numa nota ou num nível.
- `"level":"programo"` no `config` muda o nível inicial de quem ainda não escolheu.

## Versão rápida

`"rapida":"/anatomia Go"` no `config` põe o selo na abertura, com o comando da versão completa. O que entra e o que sai está em `SKILL.md`.

## Progresso

O modelo guarda no navegador quais perguntas e missões a pessoa acertou e mostra isso na abertura, no índice, nos títulos e na seção das missões, sem marcação extra. Cada `checa` e cada `missao` precisa de um `id` único. Ao corrigir uma anatomia já guardada, mantenha os `id`; troque o de uma pergunta só se ela passou a perguntar outra coisa. O PDF sai sem o progresso e com as respostas certas marcadas.

## Comando

```html
<article class="comando" id="cmd-1" data-cmd="if" data-s="fluxo" data-jogo="quadro"><h5>if</h5><p class="serve">Serve para executar algo só quando uma condição for verdadeira.</p>
<pre data-run="js" data-out="cmd-1-s"><code>if (3 > 2) console.log("sim");</code></pre><pre class="saida" id="cmd-1-s">sim</pre>
<p>Detalhe ou engano comum, se houver.</p></article>
```

- `data-cmd`: nome mostrado na lista de consulta. `data-jogo` (opcional): `id` do ponto em "Na Prática".
- `data-casa` (opcional, logo depois de `data-cmd`): palavras e símbolos do código que abrem este comando, separados por espaço. Sem ele, vale o próprio nome. Exemplo: `data-cmd="+= e -=" data-casa="+= -="`. Vazio para o que apareceria em toda linha, como `{ }` e `.`.
- Comando de duas palavras (`GROUP BY`): use `&nbsp;` dentro de `data-casa` e de `data-cmds`, para que conte como um só, e ponha `"GROUP BY"` inteiro em `keywords`, antes das palavras soltas.
- Toda palavra-chave do `config` usada no código explicado precisa de um comando. O verificador também avisa sobre símbolos e métodos sem explicação.
- A lista completa é `<dl class="consulta"></dl>`, vazia, numa seção no fim da página.
- Numa peça de "Na Prática", `data-cmds="for let"` no `article`, depois de `data-s`, cria os atalhos "Entenda: for let".

## Abertura

```html
<header class="abertura apresenta">
  <div><h1>JavaScript</h1>
  <p class="ideia">Para que serve e o que faz neste projeto, sem termo técnico.</p>
  <div class="botoes"><a class="botao" href="#jogo">Jogar agora</a><a class="botao segundo" href="#preparo">Entender o código</a></div></div>
  <figure class="cena"><div class="palco"><img data-cena="capa" src="" alt="..."></div><figcaption>...</figcaption></figure>
</header>
```

A segunda página abre com `<header class="abertura">`, só com `h1` e `.ideia`.

## Ficha técnica

Última seção de "Estrutura do Código".

```html
<section id="ficha"><h2>Ficha técnica</h2><p>Pode pular se for a sua primeira linguagem.</p>
<dl class="ficha"><div><dt>Tipagem</dt><dd>Dinâmica<p>O que isso muda, em uma frase simples.</p></dd></div></dl></section>
```

## Seção

Todo `section[id]` com `h2` entra no índice automaticamente.

```html
<section id="pecas"><h2>As peças</h2><p>Introdução curta.</p></section>
```

## Legenda dos sistemas

Coloque uma vez, antes do programa dissecado.

```html
<ul class="legenda"><li data-s="dados">Dados</li><li data-s="fluxo">Fluxo</li><li data-s="acao">Ação</li><li data-s="tempo">Tempo</li><li data-s="mundo">Mundo</li></ul>
```

## Programa dissecado

Cada `b[data-p]` no código precisa de um `li` com o mesmo número e o mesmo sistema. Marque a menor parte que carrega o conceito, não a linha inteira, e não quebre um marcador entre linhas.

```html
<div class="dissecado">
  <pre data-run="js" data-out="saida-1"><code><b data-p="1" data-s="dados">const</b> total = 10;
console.log(total);</code></pre>
  <ol class="notas">
    <li data-p="1" data-s="dados"><h3>const prende o nome</h3><p>Explicação.</p></li>
  </ol>
</div>
<pre class="saida" id="saida-1">10</pre>
```

## Imagens do projeto

A captura preenche `src`, `srcdoc` e a posição dos pinos; deixe-os vazios. Todo `img` precisa de `alt` que descreva o que mudou na cena. Escreva `figure`, `div` e `img` colados, como abaixo.

```html
<figure class="cena"><div class="palco"><img data-cena="acerto" src="" alt="Tiro atingindo um inimigo">
<i class="pino" data-p="5" data-s="acao"></i></div><figcaption>Depois do tiro</figcaption></figure>
```

- **Pino**: liga um ponto da imagem à nota de mesmo número e sistema. Só funciona dentro de `.dissecado`. Nem toda nota tem pino; não invente um lugar para o que não aparece na tela.
- **Programa com imagem**: dentro de `.dissecado`, ponha a figura e o `pre` num `<div class="lado">`, antes das notas.
- **Sequência ou antes e depois**: duas ou três figuras num `<div class="quadros">`, com legenda curta. Nas armadilhas, use `class="cena defeito"` e `class="cena certo"`.
- **Ilustração**: `<figure class="cena" data-selo="Ilustração do resultado esperado">`.
- **Código do projeto**: `<pre data-de="jogo.js"><code>` faz a captura conferir se o trecho existe no arquivo.

Projeto interativo, só para o que roda no navegador. O PDF mostra a figura `so-pdf` no lugar:

```html
<div class="projeto"><iframe data-projeto="jogo.html" srcdoc="" sandbox="allow-scripts" title="Jogo de nave"></iframe>
<figure class="cena so-pdf"><div class="palco"><img data-cena="capa" src="" alt="..."></div></figure>
<p>Como usar.</p></div>
```

O projeto só começa depois de um clique e não pode depender de rede nem de armazenamento do navegador.

Se o projeto for um site, use `<div class="projeto site">`: a moldura fica mais alta e a pessoa rola dentro dela. Troque também o texto de ajuda, que neste exemplo fala de setas e tiros.

## Mexa nos valores

Só para projeto interativo. Cada controle troca um número dentro de uma função do projeto, sem reiniciar, e mostra o trecho do código com o número novo.

```html
<div class="jogavel">
<div class="projeto">...</div>
<div class="mexer" data-mexe="jogo.html"><h3>Mexa nos valores</h3>
<p>Cada controle troca um número no código com a partida rodando.</p>
<div class="valor" data-funcao="atualizar" data-trecho="240 * segundos" data-linha="nave.x += 240 * segundos" data-valor="240" data-min="60" data-max="900" data-passo="20"><label>Velocidade da nave</label><p>O que observar.</p></div>
</div>
</div>
```

- `data-trecho` é trocado em todos os lugares em que aparece na função `data-funcao`. Ponha nele o suficiente para não pegar outro número por engano. `data-linha` (opcional) é o que a pessoa vê, se o trecho sozinho disser pouco.
- A função precisa ser global e declarada com `function nome(` no início da linha. `let` e `const` fora de funções não dá para trocar.
- `capturar.mjs` acrescenta ao projeto o código que recebe os valores. Se o projeto tiver uma função global `aoMexer(funcoes)`, ela é chamada com os nomes das funções alteradas: use para refazer o que só é criado uma vez e para redesenhar a tela parada.
- Escolha números cujo efeito se veja na hora, com limites que não quebrem o projeto. Teste o mínimo e o máximo de cada um.
- O PDF não mostra os controles.

## Missões

### Código editável (projeto que roda no navegador)

```html
<section id="missoes"><h2>Missões</h2><p>Como funciona.</p>
<article class="missao" id="m-pontos" data-projeto="jogo.html" data-fonte="jogo.js" data-funcao="atualizar" data-linhas="48-53"><h3>Faça cada inimigo valer 20 pontos</h3>
<p>Como está hoje e o que deve mudar.</p>
<pre data-inicio=""><code></code></pre>
<ul class="testes">
<li data-preparar="pontos = 0; acertarUm()" data-valor="pontos" data-espera="20">Com um inimigo atingido, o placar marca 20.</li>
</ul>
<details class="dica"><summary>Quero uma dica</summary><p>...</p></details>
<details class="solucao"><summary>Ver uma solução</summary><pre><code>trecho inteiro, já resolvido</code></pre><p>Por que funciona.</p></details>
<a class="atalho" href="#b-acertos">Rever a explicação destas linhas</a></article>
</section>
```

- `data-linhas` fica inteiro dentro de uma função global declarada com `function nome(` no início da linha. `capturar.mjs` copia o código para o `pre`.
- Escolha um trecho curto, de 3 a 10 linhas, que a pessoa já viu explicado. A missão usa só comandos da página; se a solução precisar de um novo, explique-o nela.
- Cada `li` é uma conferência: `data-preparar` monta o estado do zero (o anterior não é apagado), `data-valor` é a expressão e `data-espera` é JSON (`20`, `true`, `"texto"`). Use um número quando der: se a pessoa errar, a página mostra quanto deu.
- Confira o comportamento, e não o texto do código, para aceitar qualquer solução certa. Ponha uma segunda conferência que pegue o engano mais provável, como trocar `+=` por `=`.
- A página já traduz erros comuns, vigia laços sem fim e deixa a pessoa usar o projeto com o código dela. O projeto roda em cópia isolada e não altera o original.

### Escolha (outras linguagens)

```html
<article class="missao escolha" id="m-total"><h3>Qual versão mostra só as vendas de julho?</h3><p>...</p>
<ul class="opcoes">
<li><pre><code>...</code></pre><p>O que esta versão faz de verdade.</p></li>
<li data-certa><pre><code>...</code></pre><p>...</p></li>
</ul></article>
```

De duas a quatro opções e uma certa. Se a linguagem roda aqui, escreva cada opção com `data-run` e `data-out`, seguida do `<pre class="saida">` e do `p`: o verificador executa todas, e o resultado só aparece depois da escolha. Execute todas antes e explique o resultado real de cada uma; uma `figure.cena` com a captura pode entrar depois do `p`. As erradas devem ser enganos plausíveis.

## Código e saída

`data-run` indica a linguagem (`js`, `py`, `rb`, `php`, `sh`, `go`, `rs`, `java`, `sql`) e `data-out`, o id da saída a comparar. Sem runtime, omita `data-run`. Em `sql`, cada bloco roda num banco SQLite vazio, com o Node, e a saída é a tabela que `scripts/sql.mjs` imprime (use-o para gerar as saídas). Um arquivo chamado `base.sql` roda antes de cada bloco, sem imprimir: ponha nele as tabelas do projeto. Arquivos de que o código precise:

```html
<script type="text/plain" data-file="pedidos.json">[{"id":1}]</script>
```

## Caminho da execução

```html
<ol class="caminho"><li><strong>Código-fonte</strong><span>O texto que você escreve.</span></li></ol>
```

## Peça

```html
<article class="peca" data-s="dados">
  <div><h3>Nome da peça</h3><p>O que é e por que existe.</p></div>
  <div><pre data-run="js" data-out="s2"><code>console.log(1);</code></pre><pre class="saida" id="s2">1</pre></div>
</article>
```

## Passo a passo

```html
<div class="passos">
  <pre data-run="js"><code>const a = [1];
const b = a;</code></pre>
  <script type="application/json">
  [{"line":1,"note":"Cria a lista.","frames":[{"name":"global","vars":{"a":"@1"}}],"heap":{"1":"[1]"},"out":[]}]
  </script>
</div>
```

- `line`: linha em execução. `note`: o que aconteceu e por quê.
- `frames`: pilha de chamadas. Um valor `"@1"` é uma referência ao objeto `1` do `heap`; duas variáveis com `@1` recebem a mesma cor, o que torna o compartilhamento visível.
- `lanes` (opcional): `[{"name":"Microtasks","items":["salvar()"]}]`, para filas, canais, donos ou tabelas intermediárias.
- `cena` (opcional): `id` da imagem daquele momento. Coloque as imagens usadas em `<div class="acervo" hidden><img data-cena="..." src="" alt="..."></div>`, depois do `script`. A imagem mostra o que está na tela naquela linha, não o que a memória já sabe.
- `out` (opcional): saída acumulada até ali. O último passo deve ter a saída completa, que o verificador compara com a execução.

Cada passo é uma fotografia completa, não uma diferença. De 5 a 10 passos bastam.

## Armadilha

```html
<article class="armadilha">
  <h3>Título que nomeia o engano</h3>
  <pre data-run="js" data-out="a1"><code>...</code></pre><pre class="saida" id="a1">...</pre>
  <dl><div><dt>Você espera</dt><dd>...</dd></div><div><dt>Acontece</dt><dd>...</dd></div></dl>
  <p>Por quê, e como evitar.</p>
</article>
```

## Comparação com outra linguagem

```html
<section id="traducao" data-nivel="outra"><h2>Se você vem do JavaScript</h2><p>...</p>
<pre data-run="js" data-out="t1"><code>...</code></pre><pre class="saida" id="t1">...</pre>
<div class="rolagem"><table><thead><tr><th>Para</th><th>Java</th><th>Kotlin</th></tr></thead><tbody>...</tbody></table></div>
</section>
```

Sem esta seção, o nível "Venho de outra linguagem" não aparece. Execute também os trechos da tabela antes de escrever.

## Pergunta

Para o verificador conferir a resposta, ponha a saída real dentro dela.

```html
<details class="pergunta"><summary>O que isto imprime? <pre data-run="js" data-out="q1"><code>...</code></pre></summary>
<pre class="saida" id="q1">...</pre><p>Motivo.</p></details>
```

## O que estudar depois

Última seção de "Na Prática". O modelo mostra o comando com um botão de copiar.

```html
<section id="depois"><h2>O que estudar depois</h2><p>Copie o comando e cole no Claude.</p>
<ol class="depois">
<li data-comando="/anatomia índices do SQL"><h3>Índices</h3><p>O que ficou em aberto nesta página e o que a próxima responde.</p></li>
</ol></section>
```

O comando precisa funcionar como pedido sozinho, sem depender desta conversa. O `p` cita algo concreto que a pessoa viu ("o `UPDATE` sem `WHERE` estragou todos os preços"), em vez de só elogiar o assunto.
