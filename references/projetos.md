# Projeto visual e cenas

Cada anatomia gira em torno de um projeto que dá para ver. A pessoa olha a tela, acha a linha que produziu aquilo e entende a peça. Isso só funciona se a imagem vier do mesmo código que está na página.

## Escolha do projeto

Se a pessoa pediu um tema ("Python com um jogo"), use o dela. Senão:

1. Veja na coleção os exemplos que ela já tem desta linguagem (`colecao.mjs listar`).
2. Escolha o **tipo** menos usado até agora. No empate, o que não foi o último.
3. Dentro do tipo, escolha um exemplo que ela ainda não viu.

Linguagens web alternam entre **jogo** e **site**. As demais alternam entre **aplicações** típicas da linguagem, ou entre jogo e aplicação quando a tabela trouxer os dois. O exemplo precisa mostrar a ideia central da linguagem: variedade não justifica um projeto em que ela mal aparece.

| Linguagem | Jogos | Sites | Aplicações |
|---|---|---|---|
| JavaScript / TypeScript | Nave, jogo da memória, cobrinha, quebra-blocos | Loja com carrinho, lista de tarefas, galeria com filtro, cadastro que confere os dados | |
| HTML / CSS | Tabuleiro desenhado só com CSS | Cartão de produto, página de restaurante, portfólio, tabela de planos | |
| PHP / Ruby | | Loja montada no servidor, blog, agenda de eventos, mural de recados | |
| Python | | | Gráfico de vendas, organizador de arquivos, analisador de textos, previsão simples |
| SQL | | | Loja, biblioteca, escola, campeonato esportivo |
| R / Julia | | | Pesquisa de opinião, clima de uma cidade, simulação de epidemia |
| Java / C# | | | Caixa de loja, conta bancária, controle de estoque, reserva de hotel |
| Kotlin / Swift | | | Tela de pedidos, agenda, controle de gastos, treino do dia |
| C / C++ / Rust | Cobrinha, labirinto | | Simulação de partículas, editor de imagem simples, mapa da memória |
| Go | | | Painel de tarefas simultâneas, monitor de sites, fila de pedidos |
| Bash | | | Organizar uma pasta, backup com rotação, resumo de um log |

A tabela é ponto de partida: quando ela acabar, invente outro do mesmo tipo.

Para outras linguagens, escolha algo que ela faça bem e cujo estado caiba num desenho. A peça mais importante da linguagem precisa aparecer na tela, não só o resultado final.

Use arte própria e simples (formas, pixels, barras). Não copie personagens, marcas nem telas de produtos existentes.

## Se o projeto for um site

- Monte uma página que a pessoa possa usar de verdade em "Na Prática": clicar, filtrar, pôr no carrinho, preencher. Em cada cena, `preparar` deixa o site em um estado (carrinho vazio, com itens, com erro).
- O código explicado linha a linha é o da linguagem pedida. Em JavaScript, separe `loja.js` (explicado) de `loja.html` e `estilo.css`. Em HTML/CSS, explique o próprio HTML ou CSS. No primeiro uso, diga de onde vem cada `id` ou classe que o código procura.
- `capturar.mjs` embute `<script src="arquivo.js"></script>` e `<link rel="stylesheet" href="arquivo.css">`, escritos exatamente assim. Desenhe os produtos em SVG dentro do HTML ou com CSS: imagens soltas e endereços externos não carregam.
- O site roda isolado. `localStorage`, `alert`, `prompt` e cookies falham nele: guarde o estado em variáveis e mostre avisos na própria página. Se tiver `<form>`, use `sandbox="allow-scripts allow-forms"` e `event.preventDefault()`; sem isso, o envio nem chega ao seu código.
- Use nomes, marcas, preços e pessoas inventados, e nunca peça dados reais. Um formulário de cadastro deixa claro que é demonstração e não envia nada.
- Bons valores para "Mexa nos valores": desconto, frete grátis a partir de, produtos por linha, tamanho mínimo da senha.
- No CSS, um script em Node monta uma página por cena a partir do próprio arquivo explicado, deixando regras de fora ou acrescentando outras. Assim a foto de "antes" e a de "depois" saem do mesmo código. O estado `:hover` não se fotografa: troque-o por uma classe só na cena. Em `conferir`, leia cores e medidas com `getComputedStyle`.
- No PHP e no Ruby, o servidor grava um HTML por pedido, e as cenas fotografam esses arquivos.

## Organização

Crie `projeto-<linguagem>/` ao lado da página:

- **Código principal**, que aparece na página. Separe o desenho em outro arquivo: ele costuma ser longo e ensina pouco.
- **Código das armadilhas**, com a versão defeituosa e a corrigida.
- **`cenas.json`**, com a lista de imagens.

O programa tem de ser repetível: sem sorteio, hora atual ou rede. Se precisar de tempo, receba-o por parâmetro.

## De onde vem cada imagem

1. **Roda no navegador (JS, TS compilado, HTML, CSS).** A cena abre a página do projeto e executa `preparar` para chegar ao momento desejado.
2. **Qualquer outra linguagem.** O programa grava um arquivo por momento, usando só a biblioteca padrão: SVG ou HTML para desenho, `.txt` para terminal. Todas sabem escrever texto em arquivo, então nenhuma biblioteca gráfica é necessária. Rode o programa antes da captura e aponte `arquivo` para o que ele gravou. O SQL não grava arquivos: um script em Node com `node:sqlite` (Node 22.5 ou mais novo) executa as consultas do próprio projeto e desenha o resultado em HTML, com uma imagem da tabela depois de cada cláusula. Grave só dentro da pasta do projeto.
3. **Linguagem não instalada.** Avise e deixe a pessoa escolher: instalar (só com autorização explícita) ou seguir com ilustrações. Na ilustração, você escreve à mão o SVG do resultado esperado, marca a cena com `"ilustracao": true` e a figura com `data-selo`. Diga na abertura que o código não foi executado.

## cenas.json

```json
{
  "pagina": "jogo.html", "largura": 480, "altura": 360,
  "cenas": [
    {"id": "acerto",
     "preparar": "atirar(); while (!pontos) atualizar(1/60); desenhar();",
     "conferir": {"pontos": 10},
     "pinos": {"6": "[100, 17]", "5": "[inimigos[0].x + 40, inimigos[0].y]"}},
    {"id": "vendas-agrupadas", "arquivo": "cenas/02-agrupadas.svg", "largura": 640, "altura": 400,
     "pinos": {"4": "#barra-julho"}}
  ]
}
```

- `preparar`: JavaScript executado na página antes da foto. Pode usar `await`.
- `conferir`: expressão e valor esperado. Use para todo número que o texto afirma.
- `pinos`: número da nota e ponto da tela, em pixels, ou `#id` de um elemento, que põe o pino no canto superior direito dele. Dê `id` aos elementos importantes do SVG. Calcule a posição a partir do estado, em vez de chutar.
- `scripts`: arquivos extras a carregar, como o das armadilhas.
- `recorte`: `[x, y, largura, altura]`, para aproximar um detalhe pequeno. Mantenha a proporção da tela.

Captura:

```
node scripts/capturar.mjs projeto-<linguagem>/cenas.json anatomia-<linguagem>.html
```

O script embute as imagens, posiciona os pinos, embute o projeto jogável e falha se um `<pre data-de="arquivo">` tiver código que não está no arquivo do projeto. Precisa de Node 22 ou mais novo e de Edge, Chrome ou Chromium. Rode de novo sempre que mudar o projeto.

## Depois de capturar, olhe

Abra a página e confira cada imagem contra a legenda e a nota. O script garante que a foto é do código, mas não que ela mostra o que o texto diz: um objeto pode estar escondido atrás de outro, e duas fotos "antes e depois" podem sair iguais a olho nu. Se a diferença for pequena, use `recorte` ou escolha outro momento.

Cores dentro do projeto não seguem os cinco sistemas, e os pinos sim. Um projeto com fundo próprio funciona nos dois temas.
