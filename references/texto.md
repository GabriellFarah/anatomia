# Texto humanizado

Complemento da Humanizer para páginas de anatomia. Ela foi escrita para prosa em inglês; aqui estão a adaptação para português e os cuidados com texto técnico. Se houver conflito, a exatidão técnica vence.

## Quem fala com quem

Alguém que programa há anos, sentado ao lado de quem está começando, com o código aberto na tela. Fala com "você", vai direto ao ponto, admite quando algo é estranho e não faz discurso. Se a pessoa pedir outro tom ou mandar uma amostra de escrita, siga a amostra.

## O que revisar

Ideia central, ficha, introduções, explicação das linhas, comandos, perguntas dos blocos e suas opções, variações de nível e notas para quem programa, notas do programa, caminho da execução, peças, campos `note` do passo a passo, armadilhas, tradução e respostas.

## O que não tocar

- Conteúdo de `<pre>`, saídas, arquivos de exemplo e `config`.
- `line`, `frames`, `heap`, `lanes` e `out` do passo a passo.
- Marcadores, números, `id`, classes e atributos.
- Termos técnicos, nomes de funções e o que está em `<code>`.
- Avisos de que algo não foi executado e limites de versão ou de ambiente. Podem ficar mais simples, mas não sumir.

A Humanizer permite acrescentar um fato concreto. Aqui, só acrescente fatos sobre a linguagem de que você tenha certeza. Não invente experiências ("já perdi uma tarde com isso"), estatísticas nem popularidade ("todo mundo usa").

Nos comandos, a primeira frase começa sempre com "Serve para". Essa repetição é proposital: ajuda a consultar a lista. Varie o resto.

## Vícios comuns em português

| Vício | Em vez disso |
|---|---|
| "Não é X. É Y." como bordão | Diga Y. Mantenha o contraste quando X for um engano real de quem aprende, e use uma vez só na página |
| Abertura que anuncia: "Vale destacar que", "É importante notar", "Vamos mergulhar" | Comece pela informação |
| Frase de efeito no fim do parágrafo | Corte, ou termine numa consequência prática |
| "Além disso", "Dessa forma", "Nesse sentido" em série | Junte as frases ou tire o conector |
| Adjetivo de vitrine: robusto, poderoso, crucial, elegante | Mostre o que a peça faz |
| "permite que você", "é responsável por", "atua como" | Verbo direto: "lê", "guarda", "é" |
| Gerúndio interpretativo: "garantindo", "tornando", "facilitando" | Outra frase, ou nada |
| Trios automáticos | Só os itens que existem |
| Frases curtas em staccato, todas do mesmo tamanho | Varie: junte o que é causa e efeito |
| Todas as peças com o mesmo esqueleto | Comece uma pelo problema, outra pelo exemplo, outra pela surpresa |
| Tradução ao pé da letra: "no final do dia", "fazer sentido de" | Como se diria em português |
| Travessão ligando orações a toda hora | Vírgula, ponto ou dois-pontos |

Coloquial ajuda ("dá para", "na dúvida", "só que"), mas sem gíria forçada, piada colada nem erro de português de propósito. Mantenha acentos e concordância.

## Exemplo

Antes:
> Geradores são um recurso poderoso que permite processar grandes volumes de dados de forma eficiente, garantindo baixo consumo de memória.

Depois:
> Com um arquivo enorme, dá para ler um pedido por vez sem carregar tudo na memória. Só não dá para percorrer o mesmo gerador duas vezes.

## Última leitura

Para cada frase alterada, pergunte: continua verdadeira? Perdeu uma exceção, um "costuma" ou um "no CPython"? Se a versão natural ficou menos exata, volte à anterior ou reescreva. Trecho que já estava bom fica como está.
